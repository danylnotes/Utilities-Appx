from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from sqlalchemy import func
from database import get_db
import models
from config import ASSETS

router = APIRouter()


@router.get("/status")
def get_network_status(db: Session = Depends(get_db)):
    nodes = []
    active_alarms = db.query(models.Alarm).filter(models.Alarm.is_active == True).all()
    alarm_map: dict = {}
    for a in active_alarms:
        if a.asset_id not in alarm_map:
            alarm_map[a.asset_id] = {"count": 0, "max_severity": "low"}
        alarm_map[a.asset_id]["count"] += 1
        sev_rank = {"critical": 4, "high": 3, "medium": 2, "low": 1}
        if sev_rank.get(a.severity, 0) > sev_rank.get(alarm_map[a.asset_id]["max_severity"], 0):
            alarm_map[a.asset_id]["max_severity"] = a.severity

    latest_readings = {}
    for asset in ASSETS:
        reading = db.query(models.SteamReading).filter(
            models.SteamReading.asset_id == asset["id"]
        ).order_by(models.SteamReading.timestamp.desc()).first()
        if reading:
            latest_readings[asset["id"]] = reading

    for asset in ASSETS:
        reading = latest_readings.get(asset["id"])
        alarm_info = alarm_map.get(asset["id"], {"count": 0, "max_severity": None})
        nodes.append({
            "asset_id": asset["id"],
            "asset_name": asset["name"],
            "asset_type": asset["type"],
            "steam_header": asset.get("steam_header"),
            "is_operational": True,
            "current_flow_th": round(reading.flow_th, 1) if reading and reading.flow_th else None,
            "current_pressure_bar": round(reading.pressure_bar, 2) if reading and reading.pressure_bar else None,
            "alarm_count": alarm_info["count"],
            "alarm_severity": alarm_info["max_severity"],
        })

    return {"nodes": nodes, "total_alarms": len(active_alarms)}


@router.get("/topology")
def get_topology():
    return {
        "headers": [
            {"id": "HPS", "name": "High Pressure Steam", "pressure_bar": 40.5, "color": "#ef4444"},
            {"id": "MPS", "name": "Medium Pressure Steam", "pressure_bar": 16.5, "color": "#f97316"},
            {"id": "LPS", "name": "Low Pressure Steam", "pressure_bar": 4.2, "color": "#22c55e"},
            {"id": "T56", "name": "T56 Steam Header", "pressure_bar": 2.0, "color": "#a3e635"},
        ],
        "assets": ASSETS,
        "connections": _build_connections(),
    }


def _build_connections():
    return [
        {"from": "37-HRSG",   "to": "HPS",  "type": "generation"},
        {"from": "36-B-001A", "to": "HPS",  "type": "generation"},
        {"from": "36-B-001B", "to": "HPS",  "type": "generation"},
        {"from": "36-B-001C", "to": "HPS",  "type": "generation"},
        {"from": "HPS",       "to": "33-CW",  "type": "consumption"},
        {"from": "HPS",       "to": "41-IPA", "type": "consumption"},
        {"from": "HPS",       "to": "06-DHT", "type": "consumption"},
        {"from": "HPS",       "to": "01-CDU", "type": "consumption"},
        {"from": "HPS",       "to": "02-NHT", "type": "consumption"},
        {"from": "HPS",       "to": "03-ISOM","type": "consumption"},
        {"from": "HPS",       "to": "52-Tank","type": "consumption"},
        {"from": "HPS",       "to": "07-VGO", "type": "consumption"},
        {"from": "HPS",       "to": "09-PNU", "type": "consumption"},
        {"from": "HPS",       "to": "SRU",    "type": "consumption"},
        {"from": "HPS",       "to": "10-ABU", "type": "consumption"},
        {"from": "HPS",       "to": "53-ASL", "type": "consumption"},
        {"from": "HPS",       "to": "MPS",    "type": "letdown"},
        {"from": "MPS",       "to": "04-CCR", "type": "consumption"},
        {"from": "MPS",       "to": "08-FCC", "type": "consumption"},
        {"from": "MPS",       "to": "37-PGU", "type": "consumption"},
        {"from": "MPS",       "to": "35-CCT", "type": "consumption"},
        {"from": "MPS",       "to": "44-RFU", "type": "consumption"},
        {"from": "MPS",       "to": "05-KHT", "type": "consumption"},
        {"from": "MPS",       "to": "50-FLARE","type": "consumption"},
        {"from": "MPS",       "to": "LPS",    "type": "letdown"},
        {"from": "LPS",       "to": "09-PNU-M","type": "consumption"},
        {"from": "LPS",       "to": "11-LPG", "type": "consumption"},
        {"from": "LPS",       "to": "T56",    "type": "letdown"},
        {"from": "T56",       "to": "16-ARU", "type": "consumption"},
        {"from": "T56",       "to": "17-SWS", "type": "consumption"},
        {"from": "T56",       "to": "54-SSB", "type": "consumption"},
        {"from": "T56",       "to": "61-HFO", "type": "consumption"},
        {"from": "T56",       "to": "51-WWT", "type": "consumption"},
        {"from": "T56",       "to": "30-RWT", "type": "consumption"},
        {"from": "T56",       "to": "34-DW",  "type": "consumption"},
    ]
