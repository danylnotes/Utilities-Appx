from datetime import datetime
from typing import List, Dict, Any
from sqlalchemy.orm import Session
import models
from config import THRESHOLDS


RECOMMENDED_ACTIONS = {
    "high_flow": "Check downstream consumers; verify control valves are not stuck open; alert operators.",
    "low_flow": "Check upstream generation; verify no supply interruption; inspect control valves.",
    "high_pressure": "Check PRV settings; verify letdown station is functioning; reduce generation if needed.",
    "low_pressure": "Increase generation output; check for leaks or unaccounted consumers; alert supervisors.",
    "generator_overload": "Shed non-critical loads immediately; bring standby generator online.",
    "generator_underload": "Check generator health; verify fuel supply; notify maintenance.",
    "distribution_loss": "Inspect steam traps, condensate recovery lines, and lagged piping for leaks.",
    "data_missing": "Verify field instrument and DCS connectivity; flag readings for manual verification.",
}


def evaluate_steam_readings(readings: List[models.SteamReading], db: Session) -> List[Dict[str, Any]]:
    flags = []
    thresholds = THRESHOLDS["steam"]

    header_readings: Dict[str, List[float]] = {}
    for r in readings:
        header_readings.setdefault(r.steam_header, [])
        if r.flow_th is not None:
            header_readings[r.steam_header].append(r.flow_th)

    pressure_map = {
        "HPS": ("hps_pressure_min", "hps_pressure_max"),
        "MPS": ("mps_pressure_min", "mps_pressure_max"),
        "LPS": ("lps_pressure_min", "lps_pressure_max"),
    }

    for r in readings:
        if r.pressure_bar is not None and r.steam_header in pressure_map:
            lo_key, hi_key = pressure_map[r.steam_header]
            lo, hi = thresholds[lo_key], thresholds[hi_key]
            if r.pressure_bar < lo:
                flags.append(_make_flag(
                    title=f"Low {r.steam_header} Pressure",
                    severity="critical" if r.pressure_bar < lo * 0.9 else "high",
                    asset_id=r.asset_id or r.steam_header,
                    asset_name=f"{r.steam_header} Header",
                    parameter=f"{r.steam_header} Pressure",
                    actual=r.pressure_bar,
                    threshold=lo,
                    unit="bar",
                    action=RECOMMENDED_ACTIONS["low_pressure"],
                    steam_header=r.steam_header,
                ))
            elif r.pressure_bar > hi:
                flags.append(_make_flag(
                    title=f"High {r.steam_header} Pressure",
                    severity="high",
                    asset_id=r.asset_id or r.steam_header,
                    asset_name=f"{r.steam_header} Header",
                    parameter=f"{r.steam_header} Pressure",
                    actual=r.pressure_bar,
                    threshold=hi,
                    unit="bar",
                    action=RECOMMENDED_ACTIONS["high_pressure"],
                    steam_header=r.steam_header,
                ))

        if r.flow_th is not None and r.flow_th > thresholds["total_gen_max_th"]:
            flags.append(_make_flag(
                title="Excessive Steam Flow Detected",
                severity="medium",
                asset_id=r.asset_id,
                asset_name=r.asset_id,
                parameter="Steam Flow",
                actual=r.flow_th,
                threshold=thresholds["total_gen_max_th"],
                unit="T/h",
                action=RECOMMENDED_ACTIONS["high_flow"],
                steam_header=r.steam_header,
            ))

    _persist_flags(flags, db)
    return flags


def evaluate_power_readings(readings: List[models.PowerReading], db: Session) -> List[Dict[str, Any]]:
    flags = []
    thresholds = THRESHOLDS["power"]

    for r in readings:
        if r.load_pct is not None and r.load_pct > thresholds["gtg_load_max_pct"]:
            flags.append(_make_flag(
                title="Generator Overload",
                severity="critical",
                asset_id=r.asset_id,
                asset_name=r.asset_id,
                parameter="Generator Load",
                actual=r.load_pct,
                threshold=thresholds["gtg_load_max_pct"],
                unit="%",
                action=RECOMMENDED_ACTIONS["generator_overload"],
            ))
        if r.frequency_hz is not None:
            if r.frequency_hz < thresholds["frequency_min_hz"]:
                flags.append(_make_flag(
                    title="Grid Frequency Underfrequency",
                    severity="critical",
                    asset_id=r.asset_id,
                    asset_name=r.asset_id,
                    parameter="Grid Frequency",
                    actual=r.frequency_hz,
                    threshold=thresholds["frequency_min_hz"],
                    unit="Hz",
                    action="Activate frequency response; bring online fast-response generation.",
                ))

    _persist_flags(flags, db)
    return flags


def _make_flag(title, severity, asset_id, asset_name, parameter,
               actual, threshold, unit, action, steam_header=None):
    return {
        "title": title,
        "severity": severity,
        "asset_id": asset_id,
        "asset_name": asset_name,
        "parameter": parameter,
        "actual_value": actual,
        "threshold_value": threshold,
        "unit": unit,
        "recommended_action": action,
        "steam_header": steam_header,
        "created_at": datetime.utcnow(),
    }


def _persist_flags(flags: List[Dict], db: Session):
    for f in flags:
        existing = db.query(models.Alarm).filter(
            models.Alarm.asset_id == f["asset_id"],
            models.Alarm.parameter == f["parameter"],
            models.Alarm.is_active == True,
        ).first()
        if not existing:
            alarm = models.Alarm(**{k: v for k, v in f.items() if k != "created_at"})
            alarm.created_at = f["created_at"]
            alarm.is_active = True
            db.add(alarm)
    db.commit()
