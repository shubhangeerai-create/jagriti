import logging
from contextlib import asynccontextmanager

from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse

from app.core.config import get_settings
from app.db.mongo import ensure_indexes, get_db
from app.routers import admin, auth, eligibility, feedback, saved, schemes, users
from app.seed.seed import run_seed

log = logging.getLogger("jagriti")


@asynccontextmanager
async def lifespan(app: FastAPI):
    s = get_settings()
    if s.env == "production" and (s.jwt_secret == "change-this-secret" or len(s.jwt_secret) < 32):
        raise RuntimeError("Set a long random JWT_SECRET (32+ characters) before running in production")
    db = get_db()
    try:
        await ensure_indexes(db)
        if s.use_mock_db:
            await run_seed(db)  # memory-only mode starts with sample data
    except Exception as e:  # server still starts so /api/health can explain the problem
        log.error("Database setup failed: %s", e)
    yield


app = FastAPI(
    title="Jagriti API", version="0.1.0", lifespan=lifespan,
    description="Backend for Jagriti: government scheme discovery for rural communities.",
)
app.add_middleware(
    CORSMiddleware, allow_origins=get_settings().cors_list, allow_credentials=False,
    allow_methods=["GET", "POST", "PUT", "DELETE"], allow_headers=["Authorization", "Content-Type"],
)
for r in (auth, users, schemes, eligibility, saved, feedback, admin):
    app.include_router(r.router)


@app.get("/api/health", tags=["Health"])
async def health():
    try:
        await get_db().command("ping")
        db = "ok"
    except Exception:
        db = "down"
    return {"status": "ok" if db == "ok" else "degraded", "database": db}


@app.exception_handler(Exception)
async def unhandled(request: Request, exc: Exception):
    log.exception("Unhandled error on %s", request.url.path)
    return JSONResponse({"detail": "Something went wrong on our side. Please try again."}, status_code=500)
