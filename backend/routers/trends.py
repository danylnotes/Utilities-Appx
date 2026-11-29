from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session
from sqlalchemy import func
from datetime import datetime, timedelta
from typing import Optional
from database import get_db
import models

router = APIRouter()


def _period_to_timedelta(period: str) -> timedelta:
    mapping = {
        "12h": timedelta(hours=12),
        "1d": timedelta(days=1),
        "7d": timedelta(days=7),
        "30d": timedelta(days=30),
        "1y": timedelta(days=365),
    }
    return mapping.get(period, timedelta(days=1))


@router.get("/steam")
def get_steam_trend(
    asset_id: Optional[str] = Query(None),
    steam_header: Optional[str] = Query(None),
    period: str = Query("1d"),
    parameter: str = Query("flow_th"),
    db: Session = Depends(get_db),
):
    since = datetime.utcnow() - _period_to_timedelta(period)
    q = db.query(models.SteamReading).filter(models.SteamReading.timestamp >= since)
    if asset_id:
        q = q.filter(models.SteamReading.asset_id == asset_id)
    if steam_header:
        q = q.filter(models.SteamReading.steam_header == steam_header)
    readings = q.order_by(models.SteamReading.timestamp.asc()).limit(2000).all()

    param_map = {"flow_th": "flow_th", "pressure_bar": "pressure_bar", "temperature_c": "temperature_c"}
    attr = param_map.get(parameter, "flow_th")

    return [
        {
            "timestamp": r.timestamp.isoformat(),
            "value": getattr(r, attr),
            "asset_id": r.asset_id,
            "steam_header": r.steam_header,
        }
        for r in readings
        if getattr(r, attr) is not None
    ]


@router.get("/power")
def get_power_trend(
    asset_id: Optional[str] = Query(None),
    period: str = Query("1d"),
    db: Session = Depends(get_db),
):
    since = datetime.utcnow() - _period_to_timedelta(period)
    q = db.query(models.PowerReading).filter(models.PowerReading.timestamp >= since)
    if asset_id:
        q = q.filter(models.PowerReading.asset_id == asset_id)
    readings = q.order_by(models.PowerReading.timestamp.asc()).limit(2000).all()
    return [
        {
            "timestamp": r.timestamp.isoformat(),
            "power_mw": r.power_mw,
            "load_pct": r.load_pct,
            "asset_id": r.asset_id,
        }
        for r in readings
    ]


@router.get("/consumption")
def get_consumption_by_period(
    period: str = Query("1d"),
    group_by: str = Query("asset_id"),
    db: Session = Depends(get_db),
):
    since = datetime.utcnow() - _period_to_timedelta(period)
    gen_assets = ["37-STG", "36-B-001A", "36-B-001B", "36-B-001C", "37-HRSG"]
    rows = db.query(
        models.SteamReading.asset_id,
        models.SteamReading.steam_header,
        func.sum(models.SteamReading.flow_th).label("total"),
    ).filter(
        models.SteamReading.timestamp >= since,
        ~models.SteamReading.asset_id.in_(gen_assets),
        models.SteamReading.flow_th.isnot(None),
    ).group_by(models.SteamReading.asset_id, models.SteamReading.steam_header).all()

    return [
        {
            "asset_id": r.asset_id,
            "steam_header": r.steam_header,
            "total_flow_th": round(float(r.total), 1),
        }
        for r in rows
    ]
