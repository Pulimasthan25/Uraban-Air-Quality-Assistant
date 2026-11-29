# 🛡️ AeroShield AI: Urban Smog & Community Air Quality Navigator

> **A GenAI-Powered Ecological Health Platform empowering families and communities to navigate severe winter smog, thermal inversions, and hazardous urban air pollution.**

Built with **Google GenAI (Gemini 2.5 Flash / Pro)**, **FastAPI**, **React 19**, and **Tailwind CSS**.

---

## 🌟 Key Features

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

AeroShield AI leverages modern Google GenAI capabilities:

| Capability | Integration in AeroShield AI |
| :--- | :--- |
| **Function Calling / Tool Use** | `get_live_air_quality`, `calculate_health_and_emission_impact`, `get_community_smog_advisories` |
| **Structured Output (JSON Schema)** | Schema-enforced Pydantic models for daily schedules (`DailyRoutinePlan`) and IAQ prescriptions |
| **Multimodal Vision** | Gemini Vision image analysis for window draft seals and filter loading diagnostics |
| **Grounding & Local Alerts** | Real-time atmospheric telemetry and municipal pollution alert retrieval |
| **Streaming & Optimization** | Low-latency Server-Sent Events (SSE) streaming with async concurrency |

---

## 🚀 Quickstart Guide

### Prerequisites
- Python 3.11+
- Node.js 18+ and npm

### 1. Backend Setup
```bash
# Navigate to backend and activate venv
cd backend
# On Windows:
.\venv\Scripts\activate
# On Linux/macOS:
source venv/bin/activate

# (Optional) Set your Gemini API key in backend/.env:
# GEMINI_API_KEY=your_key_here

# Run the FastAPI server:
python -m uvicorn backend.main:app --host 127.0.0.1 --port 8000 --reload
```
API Documentation is available at: [http://127.0.0.1:8000/docs](http://127.0.0.1:8000/docs)

### 2. Frontend Setup
```bash
# Navigate to frontend
cd frontend

# Install dependencies:
npm install

# Start Vite development server:
npm run dev -- --host 127.0.0.1 --port 5173
```
Open [http://127.0.0.1:5173](http://127.0.0.1:5173) in your browser.

---

## 🔬 Scientific Foundations
- **Thermal Inversions**: Nocturnal radiative cooling produces a temperature inversion that caps vertical air movement, causing $\text{PM}_{2.5}$ concentration to peak between 06:00–09:00 AM and 07:30–11:00 PM.
- **Exposure Dose**:
  $$\text{Dose} (\mu g) = \text{Ventilation Rate} (m^3/h) \times \text{PM}_{2.5} (\mu g/m^3) \times \text{Hours}$$
- **Cigarette Equivalence**: $22\,\mu g/m^3$ over 24 hours of ambient $\text{PM}_{2.5}$ exposure is epidemiologically equivalent to approximately 1 smoked cigarette.
