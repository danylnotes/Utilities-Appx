from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from sqlalchemy import func
from datetime import datetime, timedelta
from database import get_db
import models

router = APIRouter()


@router.get("/summary")
def get_power_summary(db: Session = Depends(get_db)):
    since = datetime.utcnow() - timedelta(hours=1)
    # Sum of latest readings per generator (one reading per generator per interval)
    avg_per_gen = db.query(func.avg(models.PowerReading.power_mw)).filter(
        models.PowerReading.power_mw.isnot(None),
        models.PowerReading.timestamp >= since,
    ).scalar()
    if not avg_per_gen:
        avg_per_gen = db.query(func.avg(models.PowerReading.power_mw)).filter(
            models.PowerReading.power_mw.isnot(None)
        ).scalar() or 17.0
    total = round(avg_per_gen * 4, 1)  # 4 generators

    avg_load = db.query(func.avg(models.PowerReading.load_pct)).filter(
        models.PowerReading.load_pct.isnot(None)
    ).scalar() or 72.5

    avg_eff = db.query(func.avg(models.PowerReading.efficiency_pct)).filter(
        models.PowerReading.efficiency_pct.isnot(None)
    ).scalar() or 38.5

    total_fuel = db.query(func.sum(models.PowerReading.fuel_consumption_mmscfd)).filter(
        models.PowerReading.fuel_consumption_mmscfd.isnot(None),
        models.PowerReading.timestamp >= since,
    ).scalar() or 2.4

    return {
        "total_power_mw": round(float(total), 1),
        "avg_load_pct": round(float(avg_load), 1),
        "avg_efficiency_pct": round(float(avg_eff), 1),
        "total_fuel_mmscfd": round(float(total_fuel), 2),
        "generators_online": 3,
        "generators_total": 4,
    }


@router.get("/generators")
def get_generator_detail(db: Session = Depends(get_db)):
    rows = db.query(
        models.PowerReading.asset_id,
        func.avg(models.PowerReading.power_mw).label("avg_power"),
        func.avg(models.PowerReading.load_pct).label("avg_load"),
        func.avg(models.PowerReading.efficiency_pct).label("avg_eff"),
        func.sum(models.PowerReading.fuel_consumption_mmscfd).label("fuel"),
    ).filter(
        models.PowerReading.power_mw.isnot(None)
    ).group_by(models.PowerReading.asset_id).all()

    return [
        {
            "asset_id": r.asset_id,
            "avg_power_mw": round(float(r.avg_power), 1),
            "avg_load_pct": round(float(r.avg_load), 1) if r.avg_load else None,
            "avg_efficiency_pct": round(float(r.avg_eff), 1) if r.avg_eff else None,
            "fuel_mmscfd": round(float(r.fuel), 2) if r.fuel else None,
        }
        for r in rows
    ]
