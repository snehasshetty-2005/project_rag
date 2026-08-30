import logging
from contextlib import asynccontextmanager
from fastapi import FastAPI, Request, status
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from fastapi.staticfiles import StaticFiles
import os

from app.config import settings
from app.database.mongodb import db
from app.database.vector_db import vector_db
from app.routes import auth, chat, documents, analytics, feedback

# Configure Logging
logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s [%(levelname)s] %(name)s: %(message)s"
)
logger = logging.getLogger("campusconnect.main")


@asynccontextmanager
async def lifespan(app: FastAPI):
    # Startup: Connect to MongoDB
    logger.info("Initializing CampusConnect AI Backend Services...")
    await db.connect_db()
    logger.info(f"Vector DB ready with {vector_db.get_total_chunks()} indexed chunks.")
    yield
    # Shutdown
    logger.info("Shutting down CampusConnect AI Backend...")
    await db.close_db()


app = FastAPI(
    title="CampusConnect AI API",
    description="Official RAG-Based College Information Assistant Backend API",
    version="1.0.0",
    lifespan=lifespan
)

# CORS Configuration
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.CORS_ORIGINS if isinstance(settings.CORS_ORIGINS, list) else ["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# Global Exception Handlers
@app.exception_handler(Exception)
async def global_exception_handler(request: Request, exc: Exception):
    logger.error(f"Global unhandled exception on {request.url.path}: {exc}", exc_info=True)
    return JSONResponse(
        status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
        content={
            "success": False,
            "message": "An unexpected error occurred on the server.",
            "detail": str(exc)
        }
    )


# Health Check
@app.get("/api/health")
async def health_check():
    return {
        "success": True,
        "message": "CampusConnect AI backend is running smoothly",
        "data": {
            "status": "healthy",
            "database": "connected" if db.db is not None else "disconnected",
            "indexed_chunks": vector_db.get_total_chunks(),
            "llm_provider": settings.LLM_PROVIDER,
            "llm_model": settings.LLM_MODEL
        }
    }


# Include Routers
app.include_router(auth.router)
app.include_router(chat.router)
app.include_router(documents.router)
app.include_router(analytics.router)
app.include_router(feedback.router)

if __name__ == "__main__":
    import uvicorn
    uvicorn.run("app.main:app", host="0.0.0.0", port=settings.PORT, reload=True)
