import pytest
from fastapi.testclient import TestClient
from backend.main import app

client = TestClient(app)

class TestFastAPIEndpoints:
    """Integration tests for all FastAPI REST endpoints with security and validation checks."""

    def test_root_health_and_security_headers(self):
        response = client.get("/")
        assert response.status_code == 200
        # Verify enterprise security headers
        assert response.headers.get("X-Content-Type-Options") == "nosniff"
        assert response.headers.get("X-Frame-Options") == "DENY"
        assert response.headers.get("X-XSS-Protection") == "1; mode=block"
        assert "Strict-Transport-Security" in response.headers
        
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

    def test_get_live_aqi_caching(self):
        # First call: cache MISS
        res1 = client.get("/api/aqi/live?city=Delhi")
        assert res1.status_code == 200
        assert res1.headers.get("Cache-Control") == "public, max-age=60"
        
        # Second call immediately after: cache HIT
        res2 = client.get("/api/aqi/live?city=Delhi")
        assert res2.status_code == 200
        assert res2.headers.get("X-Cache") == "HIT"
        assert res2.json()["city"] == "Delhi"

    def test_structured_routine_endpoint(self):
        response = client.post("/api/routine/structured?city=Delhi", json={"focus_group": "Asthma"})
        assert response.status_code == 200
        data = response.json()
        assert data["city"] == "Delhi"
        assert "timeline" in data
        assert len(data["timeline"]) > 0

    def test_impact_commute_valid(self):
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

    def test_impact_commute_invalid_negative_distance(self):
        # Security & input boundary test: negative distance must return 422
        payload = {
            "distance_km": -5.0,
            "current_mode": "petrol_car_solo",
            "proposed_mode": "metro_subway"
        }
        response = client.post("/api/impact/commute", json=payload)
        assert response.status_code == 422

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

    def test_impact_corsi_rosenthal_valid(self):
        payload = {
            "room_sqft": 300.0,
            "ceiling_height_ft": 9.0
        }
        response = client.post("/api/impact/corsi-rosenthal", json=payload)
        assert response.status_code == 200
        data = response.json()
        assert data["room_sqft"] == 300.0
        assert data["diy_box"]["cadr_cfm"] == 450.0

    def test_impact_corsi_rosenthal_invalid_sqft(self):
        # Bounds check: room under 10 sqft must return 422
        payload = {"room_sqft": 2.0}
        response = client.post("/api/impact/corsi-rosenthal", json=payload)
        assert response.status_code == 422

    def test_vision_audit_valid_png(self):
        dummy_file = ("test.png", b"fake valid image data", "image/png")
        response = client.post(
            "/api/vision/audit",
            files={"file": dummy_file},
            data={"prompt": "Inspect window draft"}
        )
        assert response.status_code == 200
        data = response.json()
        assert data["success"] is True
        assert "analysis" in data

    def test_vision_audit_security_rejected_mime_type(self):
        # Security test: executable or script file must be rejected with 400
        malicious_file = ("exploit.exe", b"malicious binary content", "application/x-msdownload")
        response = client.post(
            "/api/vision/audit",
            files={"file": malicious_file},
            data={"prompt": "Test injection"}
        )
        assert response.status_code == 400
        assert "Invalid file type" in response.json()["detail"]
