import pytest
from backend.services.impact_calculator import ImpactCalculator

class TestImpactCalculator:
    """Unit tests for the scientific impact models and physics equations."""

    def test_commute_impact_petrol_to_metro(self):
        result = ImpactCalculator.calculate_commute_impact(
            distance_km=15.0,
            current_mode="petrol_car_solo",
            proposed_mode="metro_subway"
        )
        assert result["distance_km"] == 15.0
        assert result["trip_co2_saved_kg"] > 0
        assert result["annual_co2_saved_kg"] > 0
        assert result["trees_equivalent_annual"] > 0
        assert "narrative" in result
        assert "petrol car solo" in result["narrative"]

    def test_commute_impact_zero_distance(self):
        result = ImpactCalculator.calculate_commute_impact(
            distance_km=0.0,
            current_mode="petrol_car_solo",
            proposed_mode="metro_subway"
        )
        assert result["trip_co2_saved_kg"] == 0.0

    def test_inhalation_avoided_calculation(self):
        # 8 hours in filtered room (25 ug/m3) vs outdoor smog (250 ug/m3)
        result = ImpactCalculator.calculate_inhalation_avoided(
            outdoor_pm25=250.0,
            indoor_pm25=25.0,
            duration_hours=8.0,
            activity_level="light_walking"
        )
        assert result["pm25_dose_averted_micrograms"] > 0
        assert result["cigarettes_equivalent_avoided"] > 0
        assert result["protection_efficiency_pct"] == 90.0
        assert "spared your lungs" in result["health_explanation"]

    def test_inhalation_avoided_indoor_higher_than_outdoor(self):
        # Edge case: indoor worse or equal to outdoor
        result = ImpactCalculator.calculate_inhalation_avoided(
            outdoor_pm25=50.0,
            indoor_pm25=50.0,
            duration_hours=5.0
        )
        assert result["pm25_dose_averted_micrograms"] == 0.0
        assert result["cigarettes_equivalent_avoided"] == 0.0

    def test_corsi_rosenthal_box_sizing(self):
        result = ImpactCalculator.calculate_corsi_rosenthal_box(
            room_sqft=250.0,
            ceiling_height_ft=9.0
        )
        assert result["room_sqft"] == 250.0
        assert result["room_volume_cuft"] == 2250.0
        # 450 CFM * 60 / 2250 cuft = 12 ACH
        assert result["diy_box"]["air_changes_per_hour"] == 12.0
        assert result["diy_box"]["cadr_cfm"] == 450.0
        assert result["savings_usd"] == 215.0
        assert result["performance_multiplier"] == 2.5
