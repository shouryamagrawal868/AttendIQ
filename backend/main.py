"""AttendIQ API entry point. Run:  uvicorn main:app --reload"""
import os
from contextlib import asynccontextmanager

from dotenv import load_dotenv
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from routes import admin, analytics, auth, student, teacher
from seed import seed_if_empty

load_dotenv()


@asynccontextmanager
async def lifespan(app: FastAPI):
    seed_if_empty()  # first run only: fills the DB with demo data
    yield


app = FastAPI(title="AttendIQ API", lifespan=lifespan)
app.add_middleware(CORSMiddleware, allow_origins=os.getenv("CORS_ORIGINS", "http://localhost:5173").split(","),
                   allow_methods=["*"], allow_headers=["*"])
for r in (auth, admin, teacher, student, analytics):
    app.include_router(r.router)


@app.get("/api/health")
def health():
    return {"status": "ok"}
