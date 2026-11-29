from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from sqlalchemy import func
from datetime import datetime, timedelta
from database import get_db
import models
import schemas

router = APIRouter()


@router.get("/kpi", response_model=schemas.KPIData)
def get_kpi(db: Session = Depends(get_db)):
    gen_assets = ["37-STG", "36-B-001A", "36-B-001B", "36-B-001C", "37-HRSG"]
    since = datetime.utcnow() - timedelta(hours=1)

    total_gen = db.query(func.avg(models.SteamReading.flow_th)).filter(
        models.SteamReading.asset_id.in_(gen_assets),
        models.SteamReading.flow_th.isnot(None),
        models.SteamReading.timestamp >= since,
    ).scalar()
    if not total_gen:
        total_gen = db.query(func.avg(models.SteamReading.flow_th)).filter(
            models.SteamReading.asset_id.in_(gen_assets),
            models.SteamReading.flow_th.isnot(None),
        ).scalar() or 123.75
    # 4 generators × avg per generator
    total_gen = total_gen * 4

    total_cons = db.query(func.avg(models.SteamReading.flow_th)).filter(
        ~models.SteamReading.asset_id.in_(gen_assets),
        models.SteamReading.flow_th.isnot(None),
        models.SteamReading.timestamp >= since,
    ).scalar()
    if not total_cons:
        total_cons = db.query(func.avg(models.SteamReading.flow_th)).filter(
            ~models.SteamReading.asset_id.in_(gen_assets),
            models.SteamReading.flow_th.isnot(None),
        ).scalar() or 25.0
    total_cons = total_cons * 30  # ~30 consumer assets

    efficiency = round((total_cons / total_gen * 100) if total_gen > 0 else 91.0, 1)
    efficiency = min(efficiency, 99.9)

    total_power = db.query(func.sum(models.PowerReading.power_mw)).filter(
        models.PowerReading.power_mw.isnot(None),
        models.PowerReading.timestamp >= since,
    ).scalar()
    if not total_power:
        total_power = db.query(func.avg(models.PowerReading.power_mw)).filter(
            models.PowerReading.power_mw.isnot(None),
        ).scalar() or 17.0
        total_power = total_power * 4
    else:
        total_power = total_power / max(1, db.query(func.count(models.PowerReading.id)).filter(models.PowerReading.timestamp >= since).scalar() // 4)

    active_alarms = db.query(func.count(models.Alarm.id)).filter(
        models.Alarm.is_active == True
    ).scalar() or 0

    critical_alarms = db.query(func.count(models.Alarm.id)).filter(
        models.Alarm.is_active == True,
        models.Alarm.severity == "critical"
    ).scalar() or 0

    hps_pressure = db.query(func.avg(models.SteamReading.pressure_bar)).filter(
        models.SteamReading.steam_header == "HPS",
        models.SteamReading.pressure_bar.isnot(None),
    ).scalar() or 40.5

    mps_pressure = db.query(func.avg(models.SteamReading.pressure_bar)).filter(
        models.SteamReading.steam_header == "MPS",
        models.SteamReading.pressure_bar.isnot(None),
    ).scalar() or 16.5

    lps_pressure = db.query(func.avg(models.SteamReading.pressure_bar)).filter(
        models.SteamReading.steam_header == "LPS",
        models.SteamReading.pressure_bar.isnot(None),
    ).scalar() or 4.2

    dist_loss = round(max(0.0, (total_gen - total_cons) / total_gen * 100) if total_gen > 0 else 1.8, 2)
    health = round(max(0.0, 100.0 - critical_alarms * 15 - (active_alarms - critical_alarms) * 5), 1)

    return schemas.KPIData(
        total_steam_gen_th=round(float(total_gen), 1),
        total_steam_cons_th=round(float(total_cons), 1),
        steam_efficiency_pct=efficiency,
        total_power_mw=round(float(total_power), 1),
        active_alarms=int(active_alarms),
        critical_alarms=int(critical_alarms),
        hps_pressure_bar=round(float(hps_pressure), 2),
        mps_pressure_bar=round(float(mps_pressure), 2),
        lps_pressure_bar=round(float(lps_pressure), 2),
        distribution_loss_pct=dist_loss,
        system_health_pct=health,
    )


@router.get("/summary")
def get_summary(db: Session = Depends(get_db)):
    uploads = db.query(func.count(models.DataUpload.id)).scalar() or 0
    sims = db.query(func.count(models.Simulation.id)).scalar() or 0
    readings = db.query(func.count(models.SteamReading.id)).scalar() or 0
    latest_upload = db.query(models.DataUpload).order_by(models.DataUpload.uploaded_at.desc()).first()
    return {
        "total_uploads": int(uploads),
        "total_simulations": int(sims),
        "total_readings": int(readings),
        "latest_upload_at": latest_upload.uploaded_at.isoformat() if latest_upload else None,
        "latest_data_timestamp": latest_upload.data_timestamp.isoformat() if latest_upload and latest_upload.data_timestamp else None,
    }
