import pytest
from fastapi.testclient import TestClient
from backend.main import app

client = TestClient(app)

class TestFastAPIEndpoints:
    """Integration tests for all FastAPI REST endpoints."""

    def test_root_health(self):
        response = client.get("/")
        assert response.status_code == 200
        data = response.json()
        assert data["app"] == "AeroShield AI"
        assert data["status"] == "online"
        assert "Delhi" in data["monitored_cities"]

    def test_get_cities(self):
        response = client.get("/api/cities")
        assert response.status_code == 200
        data = response.json()
        assert "cities" in data
        assert len(data["cities"]) >= 5

    def test_get_live_aqi(self):
        response = client.get("/api/aqi/live?city=Delhi")
        assert response.status_code == 200
        data = response.json()
        assert data["city"] == "Delhi"
        assert data["us_aqi"] > 0
        assert "pollutants" in data
        assert "hourly_timeline" in data

    def test_structured_routine_endpoint(self):
        response = client.post("/api/routine/structured?city=Delhi", json={"focus_group": "Asthma"})
        assert response.status_code == 200
        data = response.json()
        assert data["city"] == "Delhi"
        assert "timeline" in data
        assert len(data["timeline"]) > 0

    def test_impact_commute_endpoint(self):
        payload = {
            "distance_km": 14.0,
            "current_mode": "petrol_car_solo",
            "proposed_mode": "metro_subway"
        }
        response = client.post("/api/impact/commute", json=payload)
        assert response.status_code == 200
        data = response.json()
        assert data["distance_km"] == 14.0
        assert data["trip_co2_saved_kg"] > 0

    def test_impact_inhalation_endpoint(self):
        payload = {
            "outdoor_pm25": 200.0,
            "indoor_pm25": 20.0,
            "duration_hours": 8.0,
            "activity_level": "light_walking"
        }
        response = client.post("/api/impact/inhalation", json=payload)
        assert response.status_code == 200
        data = response.json()
        assert data["pm25_dose_averted_micrograms"] > 0
        assert data["cigarettes_equivalent_avoided"] > 0

    def test_impact_corsi_rosenthal_endpoint(self):
        payload = {
            "room_sqft": 300.0,
            "ceiling_height_ft": 9.0
        }
        response = client.post("/api/impact/corsi-rosenthal", json=payload)
        assert response.status_code == 200
        data = response.json()
        assert data["room_sqft"] == 300.0
        assert data["diy_box"]["cadr_cfm"] == 450.0

    def test_vision_audit_endpoint(self):
        dummy_file = ("test.png", b"fake image bytes", "image/png")
        response = client.post(
            "/api/vision/audit",
            files={"file": dummy_file},
            data={"prompt": "Inspect window draft"}
        )
        assert response.status_code == 200
        data = response.json()
        assert data["success"] is True
        assert "analysis" in data
