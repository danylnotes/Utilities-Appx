from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
import os

from database import engine, Base
import models
from routers import auth, upload, dashboard, steam, power, network, alarms, simulation, trends

app = FastAPI(
    title="Utilities_Appx — Energy Management System",
    version="1.0.0",
    description="Industrial EMS for steam, power, and utility distribution monitoring and simulation.",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

Base.metadata.create_all(bind=engine)

app.include_router(auth.router,       prefix="/api/auth",       tags=["Authentication"])
app.include_router(upload.router,     prefix="/api/upload",     tags=["Data Upload"])
app.include_router(dashboard.router,  prefix="/api/dashboard",  tags=["Dashboard"])
app.include_router(steam.router,      prefix="/api/steam",      tags=["Steam"])
app.include_router(power.router,      prefix="/api/power",      tags=["Power"])
app.include_router(network.router,    prefix="/api/network",    tags=["Network"])
app.include_router(alarms.router,     prefix="/api/alarms",     tags=["Alarms"])
app.include_router(simulation.router, prefix="/api/simulation", tags=["Simulation"])
app.include_router(trends.router,     prefix="/api/trends",     tags=["Trends"])


@app.get("/api/health")
def health():
    return {"status": "ok", "version": "1.0.0"}


if __name__ == "__main__":
    import uvicorn
    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=True)
