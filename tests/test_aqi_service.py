import pytest
from backend.services.aqi_service import AQIService
from backend.config import MONITORED_CITIES

class TestAQIService:
    """Unit tests for real-time and fallback atmospheric telemetry."""

    def test_monitored_cities_exist(self):
        assert "Delhi" in MONITORED_CITIES
        assert "Lahore" in MONITORED_CITIES
        assert "Beijing" in MONITORED_CITIES
        assert "Salt Lake City" in MONITORED_CITIES
        for city, meta in MONITORED_CITIES.items():
            assert "lat" in meta
            assert "lon" in meta
            assert "country" in meta

    def test_pm25_to_aqi_conversion(self):
        # EPA standard break points
        assert AQIService._pm25_to_aqi(10.0) <= 50  # Good
        assert 50 < AQIService._pm25_to_aqi(25.0) <= 100  # Moderate
        assert 100 < AQIService._pm25_to_aqi(45.0) <= 150  # Sensitive
        assert 150 < AQIService._pm25_to_aqi(100.0) <= 200  # Unhealthy
        assert 200 < AQIService._pm25_to_aqi(200.0) <= 300  # Very Unhealthy
        assert AQIService._pm25_to_aqi(350.0) > 300  # Hazardous

    def test_inversion_risk_detection(self):
        # 07:00 AM with low wind should be severe inversion
        risk_morning = AQIService._inversion_risk("07:00", wind_speed=3.0)
        assert "Severe Inversion" in risk_morning

        # 01:00 PM (13:00) should be Solar Mixing Window
        risk_midday = AQIService._inversion_risk("13:00", wind_speed=5.0)
        assert "Solar Mixing" in risk_midday

        # 08:00 PM (20:00) with low wind should be ground inversion
        risk_evening = AQIService._inversion_risk("20:00", wind_speed=2.5)
        assert "Severe Inversion" in risk_evening

    @pytest.mark.asyncio
    async def test_fallback_mock_data(self):
        data = AQIService._mock_fallback("Delhi")
        assert data["city"] == "Delhi"
        assert "us_aqi" in data
        assert "pollutants" in data
        assert "pm2_5" in data["pollutants"]
        assert "hourly_timeline" in data
        assert len(data["hourly_timeline"]) == 24
        assert len(data["safe_windows"]) > 0

    @pytest.mark.asyncio
    async def test_get_air_quality_async(self):
        data = await AQIService.get_air_quality("Delhi")
        assert data is not None
        assert data["city"] == "Delhi"
        assert data["us_aqi"] > 0
        assert "badge_color" in data
