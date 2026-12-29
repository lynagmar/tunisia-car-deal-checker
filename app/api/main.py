import os
from pathlib import Path
from typing import Optional
import pandas as pd
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field
from src.predict import predict, _load

ROOT = Path(__file__).resolve().parents[2]
DF = pd.read_csv(ROOT / "data" / "processed" / "used_cars_clean.csv")
BRANDS = {
    b: sorted(g["model"].dropna().unique().tolist())
    for b, g in DF.dropna(subset=["brand"]).groupby("brand")
}
FUELS = sorted(DF["fuel"].dropna().unique().tolist())
GEARBOXES = sorted(DF["gearbox"].dropna().unique().tolist())
_load() 
ORIGINS = os.getenv("CORS_ORIGINS", "http://localhost:5173,http://127.0.0.1:5173").split(",")

app = FastAPI(title="Tunisia Car Deal Checker API")
app.add_middleware(
    CORSMiddleware,
    allow_origins=ORIGINS,
    allow_methods=["*"],
    allow_headers=["*"],
)

class CarIn(BaseModel):
    brand: str
    model: str
    year: int = Field(ge=1981, le=2024)
    mileage: int = Field(ge=1000, le=600000)
    fuel: str
    gearbox: str
    fiscal_hp: Optional[int] = Field(default=None, ge=3, le=25)
    asking_price: Optional[float] = Field(default=None, ge=10000)

def plain(value):
    # numpy values -> normal Python values, so JSON works
    return value.item() if hasattr(value, "item") else value


@app.get("/options")
def options():
    return {"brands": BRANDS, "fuels": FUELS, "gearboxes": GEARBOXES}

@app.post("/predict")
def predict_route(car: CarIn):
    if car.brand not in BRANDS or car.model not in BRANDS[car.brand]:
        raise HTTPException(422, "Unknown brand/model combination.")
    if car.fuel not in FUELS or car.gearbox not in GEARBOXES:
        raise HTTPException(422, "Unknown fuel or gearbox.")
    data = {k: v for k, v in car.model_dump().items() if v is not None}
    try:
        result = predict(data)
    except Exception as e:
        raise HTTPException(400, f"Prediction failed: {e}")

    out = {k: plain(v) for k, v in result.items()}
    same = DF[(DF["brand"] == car.brand) & (DF["model"] == car.model)]
    out["n_model"] = int(len(same))
    out["n_similar"] = int(same["year"].between(car.year - 2, car.year + 2).sum())
    return out

@app.get("/similar")
def similar(brand: str, model: str, year: int):
    d = DF[
        (DF["brand"] == brand)
        & (DF["model"] == model)
        & (DF["year"].between(year - 2, year + 2))
    ].dropna(subset=["mileage", "price"])
    if len(d) > 50:
        d = d.sample(50, random_state=0)
    return d[["year", "mileage", "price"]].astype(int).to_dict(orient="records")

@app.get("/health")
def health():
    return {"status": "ok"}