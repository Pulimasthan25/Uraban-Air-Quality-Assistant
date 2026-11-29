import os
import json
import time
from typing import Dict, Any, List, Optional
from fastapi import FastAPI, UploadFile, File, Form, Query, HTTPException, Response
from fastapi.middleware.cors import CORSMiddleware
from fastapi.middleware.gzip import GZipMiddleware
from fastapi.responses import StreamingResponse, JSONResponse
from pydantic import BaseModel

from backend.config import MONITORED_CITIES, GEMINI_MODEL
from backend.services.aqi_service import AQIService
from backend.services.impact_calculator import ImpactCalculator
from backend.services.genai_agent import GenAIAssistant, DailyRoutinePlan

# In-memory TTL cache for high performance and low latency
_AQI_CACHE: Dict[str, Dict[str, Any]] = {}
CACHE_TTL_SECONDS = 60

app = FastAPI(
    title="AeroShield AI API",
    description="GenAI-powered Urban Smog & Community Air Quality Navigator API",
    version="1.0.0"
)

# Enable GZip compression for responses > 500 bytes for maximum network efficiency
app.add_middleware(GZipMiddleware, minimum_size=500)

# CORS configuration for frontend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

assistant = GenAIAssistant()

class ChatRequest(BaseModel):
    messages: List[Dict[str, str]]
    city: str = "Delhi"
    user_profile: Optional[Dict[str, Any]] = None

class CommuteImpactRequest(BaseModel):
    distance_km: float
    current_mode: str = "petrol_car_solo"
    proposed_mode: str = "metro_subway"

class InhalationImpactRequest(BaseModel):
    outdoor_pm25: float
    indoor_pm25: float = 25.0
    duration_hours: float = 8.0
    activity_level: str = "light_walking"

class CorsiRosenthalRequest(BaseModel):
    room_sqft: float
    ceiling_height_ft: float = 9.0

@app.get("/")
def root():
    return {
        "app": "AeroShield AI",
        "status": "online",
        "description": "GenAI-powered Urban Smog & Air Quality Assistant",
        "model": GEMINI_MODEL,
        "monitored_cities": list(MONITORED_CITIES.keys())
    }

@app.get("/api/cities")
def get_cities():
    return {"cities": list(MONITORED_CITIES.keys())}

@app.get("/api/aqi/live")
async def get_live_aqi(response: Response, city: str = Query("Delhi")):
    """Fetch real-time AQI with TTL caching and HTTP cache headers for maximum efficiency."""
    now = time.time()
    cache_entry = _AQI_CACHE.get(city)
    if cache_entry and (now - cache_entry["timestamp"] < CACHE_TTL_SECONDS):
        response.headers["X-Cache"] = "HIT"
        response.headers["Cache-Control"] = "public, max-age=60"
        return cache_entry["data"]

    data = await AQIService.get_air_quality(city)
    _AQI_CACHE[city] = {"timestamp": now, "data": data}
    response.headers["X-Cache"] = "MISS"
    response.headers["Cache-Control"] = "public, max-age=60"
    return data

@app.post("/api/chat")
async def chat_stream(req: ChatRequest):
    """Streams SSE chat completions with function calling and telemetry."""
    async def event_generator():
        async for chunk in assistant.stream_chat(
            messages=req.messages,
            city=req.city,
            user_profile=req.user_profile
        ):
            yield chunk

    return StreamingResponse(
        event_generator(),
        media_type="text/event-stream",
        headers={
            "Cache-Control": "no-cache",
            "Connection": "keep-alive",
            "X-Accel-Buffering": "no"
        }
    )

@app.post("/api/routine/structured")
async def generate_structured_routine(city: str = Query("Delhi"), profile: Optional[Dict[str, Any]] = None):
    """Generates schema-validated daily routine plan."""
    plan = await assistant.generate_structured_routine(city=city, profile=profile or {})
    return plan.model_dump()

@app.post("/api/vision/audit")
async def audit_image(file: UploadFile = File(...), prompt: str = Form("")):
    """Multimodal image inspection for air filters, window seals, or outdoor smog."""
    try:
        content = await file.read()
        res = await assistant.audit_room_or_filter_image(content, prompt=prompt)
        return res
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/api/impact/commute")
def calculate_commute(req: CommuteImpactRequest):
    return ImpactCalculator.calculate_commute_impact(req.distance_km, req.current_mode, req.proposed_mode)

@app.post("/api/impact/inhalation")
def calculate_inhalation(req: InhalationImpactRequest):
    return ImpactCalculator.calculate_inhalation_avoided(
        req.outdoor_pm25, req.indoor_pm25, req.duration_hours, req.activity_level
    )

@app.post("/api/impact/corsi-rosenthal")
def calculate_cr_box(req: CorsiRosenthalRequest):
    return ImpactCalculator.calculate_corsi_rosenthal_box(req.room_sqft, req.ceiling_height_ft)

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="127.0.0.1", port=8000)
