from typing import Dict, Any

class ImpactCalculator:
    """Scientifically grounded exposure and emission impact model."""

    # Emission factors in grams CO2 per passenger-km
    EMISSION_FACTORS_G_PER_PKM = {
        "petrol_car_solo": 192.0,
        "diesel_car_solo": 171.0,
        "carpool_4_people": 48.0,
        "hybrid_car": 105.0,
        "electric_vehicle_grid": 45.0,
        "cng_auto_rickshaw": 65.0,
        "city_bus": 40.0,
        "metro_subway": 18.0,
        "bicycle_walk": 0.0,
        "work_from_home": 0.0
    }

    # Adult resting ventilation: 0.5 m^3/hr; light exercise: 1.5 m^3/hr; vigorous run: 3.0 m^3/hr
    VENTILATION_RATES_M3_HR = {
        "rest_sleep": 0.45,
        "sedentary_office": 0.6,
        "light_walking": 1.2,
        "heavy_cycling_run": 2.8,
        "child_active": 1.1
    }

    @staticmethod
    def calculate_commute_impact(distance_km: float, current_mode: str, proposed_mode: str) -> Dict[str, Any]:
        """Calculates CO2 and toxic tailpipe PM saved by switching commute modes."""
        curr_ef = ImpactCalculator.EMISSION_FACTORS_G_PER_PKM.get(current_mode, 192.0)
        prop_ef = ImpactCalculator.EMISSION_FACTORS_G_PER_PKM.get(proposed_mode, 18.0)

        co2_saved_grams = max(0.0, (curr_ef - prop_ef) * distance_km)
        co2_saved_kg = round(co2_saved_grams / 1000.0, 2)

        # Urban tailpipe PM2.5 factor ~ 0.04 g PM2.5/km for older city cars
        tailpipe_pm25_saved_mg = round(distance_km * 0.035 * 1000, 1) if "car" in current_mode and "car" not in proposed_mode else 0.0

        # Annualized projection (220 working days)
        annual_co2_kg = round(co2_saved_kg * 220, 1)

        return {
            "distance_km": distance_km,
            "current_mode": current_mode,
            "proposed_mode": proposed_mode,
            "trip_co2_saved_kg": co2_saved_kg,
            "annual_co2_saved_kg": annual_co2_kg,
            "tailpipe_pm25_prevented_mg": tailpipe_pm25_saved_mg,
            "trees_equivalent_annual": round(annual_co2_kg / 21.7, 1), # 1 tree absorbs ~21.7 kg CO2/year
            "narrative": (
                f"Switching {distance_km} km commute from {current_mode.replace('_', ' ')} to "
                f"{proposed_mode.replace('_', ' ')} prevents {co2_saved_kg} kg of CO2 per trip "
                f"({annual_co2_kg} kg/year), equivalent to planting {round(annual_co2_kg / 21.7, 1)} urban trees!"
            )
        }

    @staticmethod
    def calculate_inhalation_avoided(outdoor_pm25: float, indoor_pm25: float, duration_hours: float, activity_level: str = "light_walking") -> Dict[str, Any]:
        """Calculates direct micrograms of toxic PM2.5 prevented from entering alveolar lung tissue."""
        vent_rate = ImpactCalculator.VENTILATION_RATES_M3_HR.get(activity_level, 0.6)
        
        # Exposure dose = Concentration (ug/m3) * Ventilation Rate (m3/hr) * Hours
        outdoor_dose = outdoor_pm25 * vent_rate * duration_hours
        protected_dose = indoor_pm25 * vent_rate * duration_hours
        dose_averted_ug = max(0.0, outdoor_dose - protected_dose)

        # Cigarette equivalence rule (Berkeley Earth): 22 ug/m3 24hr exposure = 1 cigarette
        # 22 ug/m3 * 0.6 m3/hr * 24 hr = 316.8 ug total inhaled per cigarette
        cigarettes_equivalent_avoided = round(dose_averted_ug / 316.8, 2)

        return {
            "outdoor_pm25": outdoor_pm25,
            "indoor_pm25": indoor_pm25,
            "duration_hours": duration_hours,
            "activity_level": activity_level,
            "pm25_dose_averted_micrograms": round(dose_averted_ug, 1),
            "cigarettes_equivalent_avoided": cigarettes_equivalent_avoided,
            "protection_efficiency_pct": round((1.0 - (indoor_pm25 / max(1.0, outdoor_pm25))) * 100, 1),
            "health_explanation": (
                f"By staying in a filtered space ({indoor_pm25} µg/m³) vs outside ({outdoor_pm25} µg/m³) "
                f"for {duration_hours}h, you spared your lungs {round(dose_averted_ug, 1)} µg of deep PM2.5 particulates "
                f"— equivalent to not smoking {cigarettes_equivalent_avoided} cigarettes."
            )
        }

    @staticmethod
    def calculate_corsi_rosenthal_box(room_sqft: float, ceiling_height_ft: float = 9.0) -> Dict[str, Any]:
        """Calculates CADR and Air Changes per Hour (ACH) for a DIY Corsi-Rosenthal box vs commercial HEPA."""
        room_volume_cuft = room_sqft * ceiling_height_ft
        
        # Standard 20" box fan + 4 MERV-13 filters delivers ~450 CFM CADR for PM2.5
        cr_cadr_cfm = 450.0
        cr_cost_usd = 45.0
        
        # Standard commercial HEPA unit CADR ~ 180 CFM, cost ~$250
        hepa_cadr_cfm = 180.0
        hepa_cost_usd = 260.0

        cr_ach = round((cr_cadr_cfm * 60) / room_volume_cuft, 1)
        hepa_ach = round((hepa_cadr_cfm * 60) / room_volume_cuft, 1)

        rating = "Excellent (Hospital/Classroom Clean Standard)" if cr_ach >= 5.0 else ("Good" if cr_ach >= 3.5 else "Moderate")

        return {
            "room_sqft": room_sqft,
            "room_volume_cuft": room_volume_cuft,
            "diy_box": {
                "name": "Corsi-Rosenthal Box (4x MERV 13 + 20-inch Box Fan)",
                "cadr_cfm": cr_cadr_cfm,
                "air_changes_per_hour": cr_ach,
                "rating": rating,
                "estimated_cost_usd": cr_cost_usd
            },
            "commercial_hepa": {
                "name": "Standard Consumer HEPA Purifier",
                "cadr_cfm": hepa_cadr_cfm,
                "air_changes_per_hour": hepa_ach,
                "estimated_cost_usd": hepa_cost_usd
            },
            "savings_usd": round(hepa_cost_usd - cr_cost_usd, 2),
            "performance_multiplier": round(cr_cadr_cfm / hepa_cadr_cfm, 1),
            "summary": (
                f"For a {room_sqft} sq ft room, a DIY Corsi-Rosenthal box gives {cr_ach} air changes/hr "
                f"({round(cr_cadr_cfm / hepa_cadr_cfm, 1)}x higher clean air delivery than a typical $260 purifier) "
                f"for only ~$45, saving you ${round(hepa_cost_usd - cr_cost_usd, 0)}!"
            )
        }
