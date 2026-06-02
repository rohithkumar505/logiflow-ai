import os
import random
from pathlib import Path

import uvicorn
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from pydantic import BaseModel

BASE_DIR = Path(__file__).resolve().parent

app = FastAPI(
    title="LogiFlow AI API Engine",
    description="Python backend powering supply chain optimization and AI demand forecasting."
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

shipments_db = [
    {"id": "NY-103", "origin": "New York", "dest": "Los Angeles", "carrier": "LogiFlow Express", "priority": "High", "status": "In Transit", "progress": 68},
    {"id": "TX-204", "origin": "Houston", "dest": "Chicago", "carrier": "DHL Global", "priority": "High", "status": "Delayed", "progress": 42},
    {"id": "SEA-402", "origin": "Seattle", "dest": "Miami", "carrier": "FedEx Cargo", "priority": "Medium", "status": "In Transit", "progress": 89}
]

class ShipmentCreate(BaseModel):
    id: str
    origin: str
    dest: str
    carrier: str
    priority: str

@app.get("/api/health")
def health():
    return {"status": "online", "language": "Python 3", "framework": "FastAPI"}

@app.get("/api/shipments")
def get_shipments():
    return shipments_db

@app.post("/api/shipments")
def create_shipment(shipment: ShipmentCreate):
    new_shipment = {
        "id": shipment.id,
        "origin": shipment.origin,
        "dest": shipment.dest,
        "carrier": shipment.carrier,
        "priority": shipment.priority,
        "status": "In Transit",
        "progress": 0
    }
    shipments_db.insert(0, new_shipment)
    return {"message": "Shipment dispatched", "data": new_shipment}

@app.get("/api/optimize-route")
def optimize_route(origin: str, destination: str):
    distance_traditional = random.randint(1200, 2800)
    distance_optimized = int(distance_traditional * random.uniform(0.82, 0.88))
    fuel_savings = round((distance_traditional - distance_optimized) * 0.12, 1)
    co2_savings = round(fuel_savings * 10.1, 1)
    
    return {
        "status": "Optimized",
        "algorithm": "A-Star Weather Avoidance Grid Router",
        "traditional_miles": distance_traditional,
        "optimized_miles": distance_optimized,
        "fuel_savings_gallons": fuel_savings,
        "co2_savings_kg": co2_savings,
        "recommended_path": [origin, "Chicago (HUB-3)", "Houston (HUB-4)", destination]
    }

@app.get("/api/forecast")
def get_demand_forecast():
    return {
        "algorithm": "Prophet Seasonal Forecaster",
        "forecast_timeline": ["June", "July", "August", "September", "October", "November"],
        "predicted_demand_volumes": [4200, 5800, 6100, 4800, 7200, 9500],
        "confidence_interval": "95%"
    }

app.mount("/", StaticFiles(directory=BASE_DIR, html=True), name="static")

if __name__ == "__main__":
    port = int(os.environ.get("PORT", 8000))
    uvicorn.run(app, host="0.0.0.0", port=port)