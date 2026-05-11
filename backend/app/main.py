from fastapi import APIRouter, FastAPI
from fastapi.middleware.cors import CORSMiddleware
from starlette.middleware.base import BaseHTTPMiddleware
from starlette.requests import Request
from starlette.responses import Response

from .config import get_settings
from .logging_config import setup_logging
from .routers import auth, external, imdb, movies, ratings, watchlist
from .routers.health import router as health_router
from .schemas import HealthResponse


setup_logging()
settings = get_settings()

app = FastAPI(title=settings.app_name)


class SecurityHeadersMiddleware(BaseHTTPMiddleware):
    async def dispatch(self, request: Request, call_next) -> Response:
        response = await call_next(request)
        response.headers.setdefault("X-Content-Type-Options", "nosniff")
        response.headers.setdefault("X-Frame-Options", "DENY")
        response.headers.setdefault("Referrer-Policy", "strict-origin-when-cross-origin")
        return response


app.add_middleware(SecurityHeadersMiddleware)

app.add_middleware(
    CORSMiddleware,
    allow_origins=list(settings.cors_origins),
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/")
def read_root():
    return {"message": "Welcome to the Movie Rating API!"}


# Legacy health check (kept for backward compatibility)
@app.get("/health", response_model=HealthResponse)
def health() -> HealthResponse:
    return HealthResponse(status="ok", app=settings.app_name, environment=settings.environment)


# /healthz mounted at root level for container orchestration
app.include_router(health_router)

# All domain routes mounted under /api/v1
api_v1 = APIRouter(prefix="/api/v1")
api_v1.include_router(auth.router)
api_v1.include_router(external.router)
api_v1.include_router(imdb.router)
api_v1.include_router(movies.router)
api_v1.include_router(ratings.router)
api_v1.include_router(watchlist.router)
app.include_router(api_v1)

# Backward-compatible routes at root (un-versioned) — allows existing clients to keep working
app.include_router(auth.router)
app.include_router(external.router)
app.include_router(imdb.router)
app.include_router(movies.router)
app.include_router(ratings.router)
app.include_router(watchlist.router)
