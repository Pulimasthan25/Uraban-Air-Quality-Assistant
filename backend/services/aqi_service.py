import asyncio
import httpx
from datetime import datetime
from typing import Dict, Any, List
from backend.config import MONITORED_CITIES

class AQIService:
    """Service to fetch real-time air quality, pollutants, and thermal inversion data."""

    @staticmethod
    async def get_air_quality(city: str = "Delhi") -> Dict[str, Any]:
        city_info = MONITORED_CITIES.get(city) or MONITORED_CITIES.get("Delhi")
        lat = city_info["lat"]
        lon = city_info["lon"]

        url = (
            f"https://air-quality-api.open-meteo.com/v1/air-quality"
            f"?latitude={lat}&longitude={lon}"
            f"&current=pm10,pm2_5,carbon_monoxide,nitrogen_dioxide,sulphur_dioxide,ozone,european_aqi,us_aqi"
            f"&hourly=pm10,pm2_5,nitrogen_dioxide,us_aqi"
            f"&forecast_days=2"
        )
        weather_url = (
            f"https://api.open-meteo.com/v1/forecast"
            f"?latitude={lat}&longitude={lon}"
            f"&current=temperature_2m,relative_humidity_2m,surface_pressure,wind_speed_10m"
            f"&hourly=temperature_2m,surface_pressure,wind_speed_10m"
            f"&forecast_days=2"
        )

        try:
            async with httpx.AsyncClient(timeout=2.0) as client:
                aq_res, w_res = await asyncio.gather(
                    client.get(url),
                    client.get(weather_url),
                    return_exceptions=True
                )

                if isinstance(aq_res, httpx.Response) and aq_res.status_code == 200:
                    aq_data = aq_res.json()
                    current_aq = aq_data.get("current", {})
                    hourly_aq = aq_data.get("hourly", {})

                    weather_data = {}
                    if isinstance(w_res, httpx.Response) and w_res.status_code == 200:
                        weather_data = w_res.json()

                    curr_w = weather_data.get("current", {})

                    # Extract current values
                    pm25 = current_aq.get("pm2_5") or 185.0
                    pm10 = current_aq.get("pm10") or 290.0
                    no2 = current_aq.get("nitrogen_dioxide") or 65.0
                    co = current_aq.get("carbon_monoxide") or 1400.0
                    so2 = current_aq.get("sulphur_dioxide") or 22.0
                    us_aqi = current_aq.get("us_aqi") or AQIService._pm25_to_aqi(pm25)
                    temp = curr_w.get("temperature_2m", 16.5)
                    humidity = curr_w.get("relative_humidity_2m", 78)
                    wind_speed = curr_w.get("wind_speed_10m", 3.2)

                    # Build 24-hour diurnal profile
                    hourly_times = hourly_aq.get("time", [])[:24]
                    hourly_pm25 = hourly_aq.get("pm2_5", [])[:24]
                    hourly_aqi = hourly_aq.get("us_aqi", [])[:24]

                    timeline = []
                    for i, t in enumerate(hourly_times):
                        val = hourly_pm25[i] if i < len(hourly_pm25) else pm25
                        aqi_val = hourly_aqi[i] if i < len(hourly_aqi) else us_aqi
                        hour_str = t.split("T")[-1] if "T" in t else str(i)
                        timeline.append({
                            "time": hour_str,
                            "pm25": val,
                            "aqi": aqi_val,
                            "inversion_risk": AQIService._inversion_risk(hour_str, wind_speed)
                        })

                    return AQIService._build_result(
                        city=city,
                        pm25=pm25,
                        pm10=pm10,
                        no2=no2,
                        so2=so2,
                        co=co,
                        us_aqi=us_aqi,
                        temp=temp,
                        humidity=humidity,
                        wind_speed=wind_speed,
                        timeline=timeline,
                        live=True
                    )
        except Exception:
            pass

        # Robust realistic winter fallback
        return AQIService._mock_fallback(city)

    @staticmethod
    def _inversion_risk(hour_str: str, wind_speed: float) -> str:
        """Winter ground inversions peak early morning (05:00-09:00) and late evening (19:00-23:00) with low wind."""
        try:
            hour = int(hour_str.split(":")[0])
            if (5 <= hour <= 9 or 19 <= hour <= 23) and wind_speed < 8.0:
                return "Severe Inversion (Trapped Smog)"
            elif 12 <= hour <= 16:
                return "Solar Mixing Window (Lowest Smog)"
            else:
                return "Moderate Trap"
        except Exception:
            return "Moderate Trap"

    @staticmethod
    def _pm25_to_aqi(pm: float) -> int:
        if pm <= 12.0:
            return int((50 / 12.0) * pm)
        elif pm <= 35.4:
            return int(50 + ((100 - 50) / (35.4 - 12.0)) * (pm - 12.0))
        elif pm <= 55.4:
            return int(101 + ((150 - 101) / (55.4 - 35.4)) * (pm - 35.4))
        elif pm <= 150.4:
            return int(151 + ((200 - 151) / (150.4 - 55.4)) * (pm - 55.4))
        elif pm <= 250.4:
            return int(201 + ((300 - 201) / (250.4 - 150.4)) * (pm - 150.4))
        else:
            return min(500, int(301 + ((500 - 301) / (500.4 - 250.4)) * (pm - 250.4)))

    @staticmethod
    def _build_result(city, pm25, pm10, no2, so2, co, us_aqi, temp, humidity, wind_speed, timeline, live):
        level = "Good"
        color = "#10B981"
        summary = "Air quality is satisfactory."
        if us_aqi > 300:
            level = "Hazardous (Severe Smog)"
            color = "#7E0023"
            summary = "Emergency health warnings. Thermal inversion trapping toxic particulates. Keep all windows sealed."
        elif us_aqi > 200:
            level = "Very Unhealthy"
            color = "#8F3F97"
            summary = "Everyone may experience serious health effects. Avoid all outdoor exertion."
        elif us_aqi > 150:
            level = "Unhealthy"
            color = "#FF0000"
            summary = "Sensitive groups may experience severe effects. Outdoor exercise hazardous."
        elif us_aqi > 100:
            level = "Unhealthy for Sensitive Groups"
            color = "#FF7E00"
            summary = "Children, elderly, and asthmatics must limit prolonged outdoor exertion."
        elif us_aqi > 50:
            level = "Moderate"
            color = "#FBBF24"
            summary = "Acceptable air quality for general public."

        # Compute safe ventilation hours
        safe_windows = ["12:00 PM - 02:30 PM (Solar Radiation Peaks, Boundary Layer Highest)"]
        danger_windows = ["06:00 AM - 09:30 AM (Cold Morning Inversion)", "07:30 PM - 11:00 PM (Night Ground Inversion & Stagnation)"]

        return {
            "city": city,
            "us_aqi": int(us_aqi),
            "category": level,
            "badge_color": color,
            "summary": summary,
            "live": live,
            "pollutants": {
                "pm2_5": round(float(pm25), 1),
                "pm10": round(float(pm10), 1),
                "no2": round(float(no2), 1),
                "so2": round(float(so2), 1),
                "co": round(float(co), 1)
            },
            "weather": {
                "temperature_c": round(float(temp), 1),
                "relative_humidity_pct": int(humidity),
                "wind_speed_kmh": round(float(wind_speed), 1),
                "boundary_layer_state": "Trapped Thermal Inversion" if wind_speed < 7 else "Active Atmospheric Mixing"
            },
            "safe_windows": safe_windows,
            "danger_windows": danger_windows,
            "hourly_timeline": timeline
        }

    @staticmethod
    def _mock_fallback(city: str) -> Dict[str, Any]:
        """Realistic winter smog baseline if API network call is unavailable."""
        city_profiles = {
            "Delhi": {"pm25": 285.0, "pm10": 410.0, "aqi": 365, "temp": 14.2, "hum": 84, "wind": 3.1},
            "Lahore": {"pm25": 310.0, "pm10": 440.0, "aqi": 385, "temp": 13.8, "hum": 88, "wind": 2.8},
            "Beijing": {"pm25": 145.0, "pm10": 210.0, "aqi": 195, "temp": -1.5, "hum": 45, "wind": 5.2},
            "Salt Lake City": {"pm25": 68.0, "pm10": 95.0, "aqi": 156, "temp": 2.0, "hum": 72, "wind": 4.1},
            "London": {"pm25": 32.0, "pm10": 48.0, "aqi": 92, "temp": 7.0, "hum": 82, "wind": 11.0},
            "Krakow": {"pm25": 92.0, "pm10": 135.0, "aqi": 169, "temp": 1.0, "hum": 89, "wind": 3.9},
            "Kathmandu": {"pm25": 178.0, "pm10": 240.0, "aqi": 228, "temp": 11.5, "hum": 76, "wind": 2.4},
            "Mumbai": {"pm25": 112.0, "pm10": 175.0, "aqi": 180, "temp": 26.0, "hum": 68, "wind": 6.5},
        }
        prof = city_profiles.get(city, city_profiles["Delhi"])
        timeline = []
        hours = [f"{h:02d}:00" for h in range(24)]
        for h_str in hours:
            h = int(h_str.split(":")[0])
            # Diurnal smog cycle: high in morning and night, lower in afternoon
            mult = 1.35 if (6 <= h <= 9 or 20 <= h <= 23) else (0.65 if 12 <= h <= 15 else 1.0)
            pm = round(prof["pm25"] * mult, 1)
            timeline.append({
                "time": h_str,
                "pm25": pm,
                "aqi": AQIService._pm25_to_aqi(pm),
                "inversion_risk": AQIService._inversion_risk(h_str, prof["wind"])
            })

        return AQIService._build_result(
            city=city,
            pm25=prof["pm25"],
            pm10=prof["pm10"],
            no2=58.0,
            so2=18.0,
            co=1200.0,
            us_aqi=prof["aqi"],
            temp=prof["temp"],
            humidity=prof["hum"],
            wind_speed=prof["wind"],
            timeline=timeline,
            live=False
        )

import asyncio
