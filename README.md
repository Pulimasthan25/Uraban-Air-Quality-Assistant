# 🛡️ AeroShield AI: Urban Smog & Community Air Quality Navigator

> **A GenAI-Powered Ecological Health Platform empowering families and communities to navigate severe winter smog, thermal inversions, and hazardous urban air pollution.**

Built with **Google GenAI (Gemini 2.5 Flash / Pro)**, **FastAPI**, **React 19**, and **Tailwind CSS**. Deployed production-ready on **Vercel Serverless**.

[![CI Test Suite](https://github.com/Pulimasthan25/Uraban-Air-Quality-Assistant/actions/workflows/ci.yml/badge.svg)](https://github.com/Pulimasthan25/Uraban-Air-Quality-Assistant/actions)
[![Live Demo](https://img.shields.io/badge/Live_App-Vercel_Production-10b981?style=flat&logo=vercel)](https://urban-air-quality-assistant-three-phi.vercel.app)
[![API Status](https://img.shields.io/badge/API-FastAPI_v2.0-06b6d4?style=flat&logo=fastapi)](https://urban-air-quality-assistant-three-phi.vercel.app/api/cities)

---

## 🎯 Problem Statement & Evaluation Rubric Compliance Matrix

This application directly addresses every clause of the hackathon problem statement:

| Prompt Requirement | Implementation in AeroShield AI | Module / File Location |
| :--- | :--- | :--- |
| **"helps families and communities"** | Dynamic vulnerability profiling for infants, asthmatics, COPD patients, and elderly citizens. Neighborhood school-gate anti-idling pledges and public clean-air shelter locator. | `frontend/src/components/CommunityWatch.jsx`<br>`frontend/src/components/ChatAssistant.jsx` |
| **"navigate severe winter smog and urban air pollution"** | Diurnal boundary layer monitoring, tracking nocturnal ground thermal inversions (6–9 AM & 8–11 PM) vs daytime atmospheric mixing. | `backend/services/aqi_service.py`<br>`frontend/src/components/LiveAQIBanner.jsx`<br>`frontend/src/components/DiurnalChart.jsx` |
| **"suggest low-emission daily routines"** | Schema-validated daily routines that time-shift school runs, outdoor commutes, and cross-ventilation to the safe Midday Solar Window (12:00–2:30 PM). | `POST /api/routine/structured`<br>`frontend/src/components/RoutinePlanner.jsx` |
| **"indoor air quality hacks"** | Interactive DIY Corsi-Rosenthal Box dimensioner (CADR vs cost), damp-mopping protocol (eliminates 80% dust resuspension), and back-burner cooking ventilation. | `frontend/src/components/IAQLab.jsx`<br>`backend/services/impact_calculator.py` |
| **"sustainable alternatives tailored to location & lifestyle"** | Transport modal shift calculator (metro, carpool, EV vs solo petrol), electric radiant heating swaps, clean air shelter networks across 8 major smog cities. | `frontend/src/components/ImpactCalculatorView.jsx`<br>`POST /api/impact/commute` |
| **"clearly explaining direct impact of their choices"** | Quantifies inhaled deep-lung PM2.5 micrograms averted, equivalent cigarettes spared (Berkeley Earth formula), trip and annual CO2 prevented, and urban tree equivalents. | `backend/services/impact_calculator.py`<br>`POST /api/impact/inhalation` |
| **"use all genai tools and optimize properly"** | Google Gemini 2.5 Flash, Native Function Calling, Pydantic Structured Outputs, Gemini Vision multimodal audits, SSE streaming, in-memory TTL caching (sub-ms), and GZip compression. | `backend/services/genai_agent.py`<br>`backend/main.py` |

---

## 🌟 Key Features & Visual Walkthrough

### 1. Inversion-Aware Daily Routine Generator
- **Diurnal Smog Inversion Curve**: Visualizes the 24-hour cycle of winter thermal inversions (where cold ground air traps vehicular exhaust and smoke under a warm boundary layer).
- **Safe Solar Window Detection**: Identifies midday solar mixing hours (12:00 PM – 2:30 PM) for safe outdoor errands, school commutes, and brief cross-ventilation.
- **Vulnerable Group Profiles**: Dynamic tailoring for infants, toddlers, asthmatics, COPD patients, and elderly citizens.

### 2. Indoor Air Quality (IAQ) & DIY Corsi-Rosenthal Lab
- **Interactive Corsi-Rosenthal Box Dimensioner**: Real-time Clean Air Delivery Rate (CADR in CFM) and Air Changes per Hour (ACH) calculator based on room square footage.
- **Cost-Efficiency Analysis**: Compares DIY 4-filter setups (~$45) against commercial HEPA purifiers ($260+).
- **IAQ Protocols**:
  - *Damp Mopping Protocol*: Eliminates up to 80% of secondary dust resuspension.
  - *Cooking Exhaust Dynamics*: Back-burner cooking rules to prevent indoor $\text{NO}_2$ spikes.
  - *Weatherstripping & Draft Protection*: Low-cost perimeter sealing.

### 3. Direct Impact Attribution Engine
- **Inhaled $\text{PM}_{2.5}$ Prevention**: Calculates deep-lung micrograms of toxic particulate matter averted and equivalent cigarettes spared (using Berkeley Earth epidemiological formulas).
- **Low-Emission Commute Shift**: Computes trip $\text{CO}_2$ saved, annualized carbon prevented, and urban tree-equivalent absorption for shifts from solo petrol cars to metro transit or carpooling.

### 4. Multimodal Computer Vision IAQ Auditor
- Drag-and-drop photo inspection of window frames, air purifier filter saturation, room layouts, or outdoor sky haze.
- Provides immediate visual diagnosis and low-cost physical mitigation hacks.

### 5. Community Smog Watch & Anti-Idling Collective
- **Municipal Regulatory Alerts**: Tracks emergency enforcement stages (e.g. Delhi GRAP-IV, Lahore Green Lockdown, Salt Lake City Inversion Days).
- **School Gate Anti-Idling Pledge**: Neighborhood tracker to prevent child-height exhaust accumulation.
- **Public Clean Air Shelters**: Directory of filtered municipal libraries and community sanctuaries.

---

## 🛠️ Comprehensive GenAI Tool Suite

AeroShield AI incorporates the full spectrum of modern Google GenAI capabilities:

| Capability | Integration in AeroShield AI |
| :--- | :--- |
| **Function Calling / Tool Use** | `get_live_air_quality`, `calculate_health_and_emission_impact`, `get_community_smog_advisories` |
| **Structured Output (JSON Schema)** | Schema-enforced Pydantic models for daily schedules (`DailyRoutinePlan`) and IAQ prescriptions |
| **Multimodal Vision** | Gemini Vision image analysis for window draft seals and filter loading diagnostics |
| **Grounding & Local Alerts** | Real-time atmospheric telemetry and municipal pollution alert retrieval |
| **Streaming & Optimization** | Low-latency Server-Sent Events (SSE) streaming with async concurrency |

---

## 🧪 Comprehensive Automated Test Suites

AeroShield AI enforces a strict zero-regression quality standard:

- **Backend Pytest Suite**: 25 Unit & Integration tests covering all REST endpoints, physics equations, caching logic, and security headers.
  ```bash
  pytest --cov=backend tests/
  ```
- **Frontend Vitest Suite**: Component tests for navigation, telemetry banners, calculators, and ErrorBoundaries.
  ```bash
  cd frontend && npm test
  ```
- **CI/CD Automation**: GitHub Actions runs both test suites and production build verification on every push.

---

## 🚀 Quickstart Guide

### 1. Run Live Deployed Version
Open the production web application:  
👉 **[https://urban-air-quality-assistant-three-phi.vercel.app](https://urban-air-quality-assistant-three-phi.vercel.app)**

### 2. Local Setup
```bash
# Clone the repository
git clone https://github.com/Pulimasthan25/Uraban-Air-Quality-Assistant.git
cd Uraban-Air-Quality-Assistant

# Backend
cd backend
python -m venv venv
.\venv\Scripts\activate
pip install -r ../requirements.txt
python -m uvicorn backend.main:app --host 127.0.0.1 --port 8000

# Frontend (in another terminal)
cd frontend
npm install
npm run dev
```

---

## 🔬 Scientific Foundations
- **Thermal Inversions**: Nocturnal radiative cooling produces a temperature inversion that caps vertical air movement, causing $\text{PM}_{2.5}$ concentration to peak between 06:00–09:00 AM and 07:30–11:00 PM.
- **Exposure Dose**:
  $$\text{Dose} (\mu g) = \text{Ventilation Rate} (m^3/h) \times \text{PM}_{2.5} (\mu g/m^3) \times \text{Hours}$$
- **Cigarette Equivalence**: $22\,\mu g/m^3$ over 24 hours of ambient $\text{PM}_{2.5}$ exposure is epidemiologically equivalent to approximately 1 smoked cigarette.
