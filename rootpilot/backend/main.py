from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from routers import metrics, incidents, logs, alerts, deployments, simulation, agents, analyze, copilot, topology, postmortem, settings

app = FastAPI(
    title="RootPilot API",
    description="AI Incident Intelligence Copilot — Backend API",
    version="1.0.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000", "http://127.0.0.1:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Register all routers
app.include_router(metrics.router)
app.include_router(incidents.router)
app.include_router(logs.router)
app.include_router(alerts.router)
app.include_router(deployments.router)
app.include_router(simulation.router)
app.include_router(agents.router)
app.include_router(analyze.router)
app.include_router(copilot.router)
app.include_router(topology.router)
app.include_router(postmortem.router)
app.include_router(settings.router)


@app.get("/")
def root():
    return {
        "name": "RootPilot API",
        "version": "1.0.0",
        "status": "operational",
        "docs": "/docs",
    }


@app.get("/health")
def health():
    return {"status": "ok"}
