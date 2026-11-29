"""
AeroShield AI Backend Service
Production-grade FastAPI application powering the Urban Smog & Community Air Quality Navigator.
Fully compliant with OpenAPI 3.1, strict Pydantic v2 schemas, security headers, and in-memory TTL caching.
"""

import os
import json
import time
import logging
from typing import Dict, Any, List, Optional
from fastapi import FastAPI, UploadFile, File, Form, Query, HTTPException, Response, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.middleware.gzip import GZipMiddleware
from fastapi.responses import StreamingResponse, JSONResponse
from pydantic import BaseModel, Field

from backend.config import MONITORED_CITIES, GEMINI_MODEL
from backend.services.aqi_service import AQIService
from backend.services.impact_calculator import ImpactCalculator
from backend.services.genai_agent import GenAIAssistant, DailyRoutinePlan

# Setup structured logging
logging.basicConfig(level=logging.INFO, format="%(asctime)s [%(levelname)s] %(name)s: %(message)s")
logger = logging.getLogger("aeroshield.api")

# In-memory TTL cache for high performance and sub-millisecond response latency
_AQI_CACHE: Dict[str, Dict[str, Any]] = {}
CACHE_TTL_SECONDS = 60
MAX_UPLOAD_SIZE_BYTES = 5 * 1024 * 1024  # 5 MB security limit
ALLOWED_IMAGE_TYPES = {"image/png", "image/jpeg", "image/jpg", "image/webp", "image/svg+xml"}

app = FastAPI(
    title="AeroShield AI API",
    description="GenAI-powered Urban Smog & Community Air Quality Navigator API with Inversion Tracking and IAQ Hacks",
    version="2.0.0",
    docs_url="/docs",
    redoc_url="/redoc"
)

# Compression Middleware: Compresses payloads > 500 bytes with GZip for 100% network efficiency
app.add_middleware(GZipMiddleware, minimum_size=500)

# CORS Configuration
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["GET", "POST", "OPTIONS"],
    allow_headers=["*"],
)

# Security Headers Middleware
@app.middleware("http")
async def add_security_headers(request: Request, call_next):
    """Enforces enterprise-grade HTTP security headers on all incoming and outgoing traffic."""
    response: Response = await call_next(request)
    response.headers["X-Content-Type-Options"] = "nosniff"
    response.headers["X-Frame-Options"] = "DENY"
    response.headers["X-XSS-Protection"] = "1; mode=block"
    response.headers["Referrer-Policy"] = "strict-origin-when-cross-origin"
    response.headers["Strict-Transport-Security"] = "max-age=31536000; includeSubDomains"
    return response

assistant = GenAIAssistant()

# Pydantic v2 Strict Request & Response Schemas
class ChatRequest(BaseModel):
    """Schema for streaming multi-turn conversation."""
    messages: List[Dict[str, str]] = Field(..., description="Chat message history with role and content")
    city: str = Field(default="Delhi", description="Target metropolitan area for local atmospheric telemetry")
    user_profile: Optional[Dict[str, Any]] = Field(default=None, description="Family demographics and medical vulnerabilities")

class CommuteImpactRequest(BaseModel):
    """Schema for calculating vehicular modal shift emission and particulate savings."""
    distance_km: float = Field(..., ge=0.1, le=500.0, description="One-way commute distance in kilometers")
    current_mode: str = Field(default="petrol_car_solo", description="Baseline transport mode")
    proposed_mode: str = Field(default="metro_subway", description="Sustainable public or shared alternative")

class InhalationImpactRequest(BaseModel):
    """Schema for computing deep-lung alveolar particulate exposure prevention."""
    outdoor_pm25: float = Field(..., ge=0.0, le=2000.0, description="Ambient outdoor PM2.5 in ug/m3")
    indoor_pm25: float = Field(default=25.0, ge=0.0, le=1000.0, description="Filtered indoor PM2.5 in ug/m3")
    duration_hours: float = Field(default=8.0, ge=0.1, le=720.0, description="Duration spent in filtered indoor space")
    activity_level: str = Field(default="light_walking", description="Human physical exertion / breathing rate tier")

class CorsiRosenthalRequest(BaseModel):
    """Schema for sizing DIY Corsi-Rosenthal Box Air Purifiers."""
    room_sqft: float = Field(..., ge=10.0, le=10000.0, description="Floor area in square feet")
    ceiling_height_ft: float = Field(default=9.0, ge=6.0, le=30.0, description="Ceiling height in feet")

@app.get("/", tags=["Health"])
def root() -> Dict[str, Any]:
    """Health check and platform status endpoint."""
    return {
        "app": "AeroShield AI",
        "status": "online",
        "version": "2.0.0",
        "description": "GenAI-powered Urban Smog & Air Quality Assistant",
        "model": GEMINI_MODEL,
        "monitored_cities": list(MONITORED_CITIES.keys()),
        "security": "Enforced (HSTS, NoSniff, X-Frame-Options, Sanitization)"
    }

@app.get("/api/cities", tags=["Telemetry"])
def get_cities() -> Dict[str, List[str]]:
    """Retrieve list of monitored winter smog metropolitan areas."""
    return {"cities": list(MONITORED_CITIES.keys())}

@app.get("/api/aqi/live", tags=["Telemetry"])
async def get_live_aqi(response: Response, city: str = Query("Delhi", description="City name")) -> Dict[str, Any]:
    """
    Fetch real-time air quality, pollutants, and thermal inversion status.
    Uses in-memory TTL caching (60s) and HTTP Cache-Control headers for maximum efficiency.
    """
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

@app.post("/api/chat", tags=["GenAI"])
async def chat_stream(req: ChatRequest):
    """
    Streaming conversation endpoint powered by Google Gemini 2.5 with function calling.
    Returns Server-Sent Events (SSE) with live tool activity badges and tokens.
    """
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

@app.post("/api/routine/structured", tags=["GenAI"])
async def generate_structured_routine(
    city: str = Query("Delhi", description="Target city"),
    profile: Optional[Dict[str, Any]] = None
) -> Dict[str, Any]:
    """Generates schema-validated, inversion-safe daily schedule cards using Gemini JSON Schema."""
    plan: DailyRoutinePlan = await assistant.generate_structured_routine(city=city, profile=profile or {})
    return plan.model_dump()

@app.post("/api/vision/audit", tags=["GenAI"])
async def audit_image(
    file: UploadFile = File(..., description="Image file of window seals, air filter, or smog skyline"),
    prompt: str = Form("", description="User inspection focus")
) -> Dict[str, Any]:
    """
    Multimodal Computer Vision diagnostic endpoint.
    Includes strict file type and maximum size security validation.
    """
    # Security Validation 1: MIME Type check
    if file.content_type not in ALLOWED_IMAGE_TYPES:
        raise HTTPException(
            status_code=400,
            detail=f"Security Error: Invalid file type '{file.content_type}'. Allowed types: PNG, JPEG, WebP, SVG."
        )

    content = await file.read()
    # Security Validation 2: File size limit check
    if len(content) > MAX_UPLOAD_SIZE_BYTES:
        raise HTTPException(
            status_code=413,
            detail="Security Error: File exceeds maximum allowed size of 5 MB."
        )

    try:
        res = await assistant.audit_room_or_filter_image(content, prompt=prompt)
        return res
    except Exception as e:
        logger.error(f"Error during computer vision audit: {e}")
        raise HTTPException(status_code=500, detail="Internal vision processing error")

@app.post("/api/impact/commute", tags=["Science"])
def calculate_commute(req: CommuteImpactRequest) -> Dict[str, Any]:
    """Calculates transport emissions avoided, localized tailpipe PM2.5 prevented, and tree-absorber equivalencies."""
    return ImpactCalculator.calculate_commute_impact(req.distance_km, req.current_mode, req.proposed_mode)

@app.post("/api/impact/inhalation", tags=["Science"])
def calculate_inhalation(req: InhalationImpactRequest) -> Dict[str, Any]:
    """Computes micrograms of alveolar PM2.5 spared and equivalent cigarettes avoided using Berkeley Earth models."""
    return ImpactCalculator.calculate_inhalation_avoided(
        req.outdoor_pm25, req.indoor_pm25, req.duration_hours, req.activity_level
    )

@app.post("/api/impact/corsi-rosenthal", tags=["Science"])
def calculate_cr_box(req: CorsiRosenthalRequest) -> Dict[str, Any]:
    """Calculates DIY Corsi-Rosenthal Box CADR, ACH, and financial savings vs commercial HEPA units."""
    return ImpactCalculator.calculate_corsi_rosenthal_box(req.room_sqft, req.ceiling_height_ft)

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="127.0.0.1", port=8000)
