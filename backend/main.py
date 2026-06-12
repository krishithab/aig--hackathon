"""
Synapse Health — FastAPI Backend
Medical triage engine with FHIR R4 interoperability.
"""

import time
from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware

from .routes import triage, voice, emr_mock, vitals
from .session import manager as session_manager

# ── App ──
app = FastAPI(
    title="Synapse Health API",
    description="AI-powered medical triage engine with FHIR R4 interoperability",
    version="1.0.0",
)

# ── CORS ──
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://localhost:3000", "*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# ── Latency tracking middleware ──
@app.middleware("http")
async def latency_header(request: Request, call_next):
    start = time.perf_counter()
    response = await call_next(request)
    elapsed = (time.perf_counter() - start) * 1000
    response.headers["X-Response-Time-Ms"] = f"{elapsed:.2f}"
    return response


# ── Startup ──
@app.on_event("startup")
async def startup():
    session_manager.init()
    print("🧠 Synapse Health API — Online")
    print("📋 Docs: http://localhost:8000/docs")


# ── Routes ──
app.include_router(triage.router, prefix="/api", tags=["Triage"])
app.include_router(voice.router, prefix="/api", tags=["Voice"])
app.include_router(emr_mock.router, prefix="/api", tags=["EMR"])
app.include_router(vitals.router, prefix="/api", tags=["Vitals"])


# ── Health check ──
@app.get("/api/health", tags=["System"])
async def health_check():
    stats = session_manager.get_stats()
    return {
        "status": "healthy",
        "service": "Synapse Health API",
        "version": "1.0.0",
        "session_store": stats,
        "engines": {
            "rule_tree": "active",
            "llm_fallback": "mock",
            "ner_scrubber": "regex",
        },
    }
