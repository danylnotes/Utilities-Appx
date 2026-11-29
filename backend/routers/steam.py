from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session
from sqlalchemy import func
from typing import Optional
from database import get_db
import models

router = APIRouter()

GEN_ASSETS = ["37-STG", "36-B-001A", "36-B-001B", "36-B-001C", "37-HRSG"]


@router.get("/balance")
def get_steam_balance(db: Session = Depends(get_db)):
    headers = ["HPS", "MPS", "LPS", "T56"]
    result = {}
    for h in headers:
        gen = db.query(func.sum(models.SteamReading.flow_th)).filter(
            models.SteamReading.steam_header == h,
            models.SteamReading.asset_id.in_(GEN_ASSETS),
        ).scalar() or 0.0
        cons = db.query(func.sum(models.SteamReading.flow_th)).filter(
            models.SteamReading.steam_header == h,
            ~models.SteamReading.asset_id.in_(GEN_ASSETS),
        ).scalar() or 0.0
        avg_press = db.query(func.avg(models.SteamReading.pressure_bar)).filter(
            models.SteamReading.steam_header == h,
            models.SteamReading.pressure_bar.isnot(None),
        ).scalar()
        result[h] = {
            "generation_th": round(float(gen), 1),
            "consumption_th": round(float(cons), 1),
            "balance_th": round(float(gen) - float(cons), 1),
            "avg_pressure_bar": round(float(avg_press), 2) if avg_press else None,
        }
    return result


@router.get("/consumers")
def get_consumers(
    header: Optional[str] = Query(None),
    db: Session = Depends(get_db),
):
    q = db.query(
        models.SteamReading.asset_id,
        models.SteamReading.steam_header,
        func.sum(models.SteamReading.flow_th).label("total_flow"),
        func.avg(models.SteamReading.pressure_bar).label("avg_pressure"),
    ).filter(
        ~models.SteamReading.asset_id.in_(GEN_ASSETS),
        models.SteamReading.flow_th.isnot(None),
    )
    if header:
        q = q.filter(models.SteamReading.steam_header == header)
    rows = q.group_by(models.SteamReading.asset_id, models.SteamReading.steam_header).all()
    return [
        {
            "asset_id": r.asset_id,
            "steam_header": r.steam_header,
            "total_flow_th": round(float(r.total_flow), 1),
            "avg_pressure_bar": round(float(r.avg_pressure), 2) if r.avg_pressure else None,
        }
        for r in rows
    ]


@router.get("/generators")
def get_generators(db: Session = Depends(get_db)):
    rows = db.query(
        models.SteamReading.asset_id,
        func.sum(models.SteamReading.flow_th).label("total_flow"),
    ).filter(
        models.SteamReading.asset_id.in_(GEN_ASSETS),
        models.SteamReading.flow_th.isnot(None),
    ).group_by(models.SteamReading.asset_id).all()
    return [{"asset_id": r.asset_id, "total_flow_th": round(float(r.total_flow), 1)} for r in rows]
