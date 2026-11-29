import pytest
import json
from backend.services.genai_agent import (
    GenAIAssistant,
    get_live_air_quality,
    calculate_health_and_emission_impact,
    get_community_smog_advisories,
    DailyRoutinePlan,
    RoutineItem
)

class TestGenAIAgent:
    """Tests for GenAI tools, Pydantic schemas, and agent orchestration."""

    def test_pydantic_schema_validation(self):
        item = RoutineItem(
            time_window="07:00 AM - 08:30 AM",
            activity="Morning Commute",
            pollution_risk="Severe Inversion",
            recommended_action="Use Metro Subway, avoid walking",
            direct_impact="Averts 140 ug PM2.5, saves 1.8 kg CO2"
        )
        assert item.time_window == "07:00 AM - 08:30 AM"

        plan = DailyRoutinePlan(
            city="Delhi",
            target_date="2026-11-29",
            overall_advisory="Severe winter ground inversion active.",
            vulnerable_group_precautions=["Asthma: Keep inhaler nearby", "Infants: Keep indoors"],
            timeline=[item],
            total_estimated_benefit="Averts 1,200 ug PM2.5 daily."
        )
        assert plan.city == "Delhi"
        assert len(plan.timeline) == 1

    def test_tool_get_live_air_quality(self):
        raw_json = get_live_air_quality("Delhi")
        data = json.loads(raw_json)
        assert "us_aqi" in data
        assert "pollutants" in data

    def test_tool_calculate_impact_commute(self):
        raw_json = calculate_health_and_emission_impact(action_type="commute", value=12.0)
        data = json.loads(raw_json)
        assert "trip_co2_saved_kg" in data
        assert data["distance_km"] == 12.0

    def test_tool_calculate_impact_cr_box(self):
        raw_json = calculate_health_and_emission_impact(action_type="cr_box", value=300.0)
        data = json.loads(raw_json)
        assert "diy_box" in data
        assert data["diy_box"]["cadr_cfm"] == 450.0

    def test_tool_get_community_advisories(self):
        raw_json = get_community_smog_advisories("Delhi")
        data = json.loads(raw_json)
        assert "grap_stage" in data
        assert "vehicle_curbs" in data

    @pytest.mark.asyncio
    async def test_generate_structured_routine(self):
        agent = GenAIAssistant()
        plan = await agent.generate_structured_routine("Delhi", {"focus_group": "Asthma"})
        assert isinstance(plan, DailyRoutinePlan)
        assert plan.city == "Delhi"
        assert len(plan.timeline) >= 4
        assert len(plan.vulnerable_group_precautions) > 0

    @pytest.mark.asyncio
    async def test_audit_image_fallback(self):
        agent = GenAIAssistant()
        dummy_image = b"GIF89a\x01\x00\x01\x00\x80\x00\x00\xff\xff\xff\x00\x00\x00!\xf9\x04\x01\x00\x00\x00\x00,\x00\x00\x00\x00\x01\x00\x01\x00\x00\x02\x02D\x01\x00;"
        res = await agent.audit_room_or_filter_image(dummy_image, prompt="Inspect window seals")
        assert res["success"] is True
        assert "analysis" in res

    @pytest.mark.asyncio
    async def test_stream_chat_streaming_generator(self):
        agent = GenAIAssistant()
        chunks = []
        async for chunk in agent.stream_chat(
            messages=[{"role": "user", "content": "What is the safest commute option in Delhi?"}],
            city="Delhi",
            user_profile={"family_size": 3, "vulnerabilities": ["Asthma"]}
        ):
            chunks.append(chunk)
        assert len(chunks) >= 3
        assert any("event: tool_call" in c for c in chunks)
        assert any("event: message" in c for c in chunks)
