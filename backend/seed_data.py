"""
Seed the database with realistic steam balance data based on the Feb 2024 steam balance sheet.
Run once: python seed_data.py
"""
import sys
import os
sys.path.insert(0, os.path.dirname(__file__))

from datetime import datetime, timedelta
import random
from database import SessionLocal, engine, Base
import models

Base.metadata.create_all(bind=engine)

STEAM_GEN = [
    {"asset_id": "37-STG",   "steam_header": "HPS", "base_flow": 196.5, "base_pressure": 40.5, "base_temp": 395.0},
    {"asset_id": "36-B-001A","steam_header": "HPS", "base_flow": 164.0, "base_pressure": 40.8, "base_temp": 400.0},
    {"asset_id": "36-B-001B","steam_header": "HPS", "base_flow": 164.0, "base_pressure": 40.8, "base_temp": 400.0},
    {"asset_id": "36-B-001C","steam_header": "HPS", "base_flow": 167.0, "base_pressure": 40.8, "base_temp": 400.0},
]

STEAM_CONS = [
    # HPS consumers
    {"asset_id": "33-CW",   "steam_header": "HPS", "base_flow": 66.6,  "base_pressure": 39.5},
    {"asset_id": "41-IPA",  "steam_header": "HPS", "base_flow": 53.0,  "base_pressure": 39.5},
    {"asset_id": "06-DHT",  "steam_header": "HPS", "base_flow": 20.7,  "base_pressure": 39.0},
    {"asset_id": "01-CDU",  "steam_header": "HPS", "base_flow": 2.3,   "base_pressure": 39.0},
    {"asset_id": "02-NHT",  "steam_header": "HPS", "base_flow": 25.2,  "base_pressure": 39.2},
    {"asset_id": "03-ISOM", "steam_header": "HPS", "base_flow": 5.9,   "base_pressure": 39.0},
    {"asset_id": "52-Tank", "steam_header": "HPS", "base_flow": 38.2,  "base_pressure": 38.8},
    {"asset_id": "07-VGO",  "steam_header": "HPS", "base_flow": 24.4,  "base_pressure": 39.0},
    {"asset_id": "09-PNU",  "steam_header": "HPS", "base_flow": 22.3,  "base_pressure": 39.0},
    {"asset_id": "SRU",     "steam_header": "HPS", "base_flow": 24.6,  "base_pressure": 38.5},
    {"asset_id": "10-ABU",  "steam_header": "HPS", "base_flow": 2.5,   "base_pressure": 38.5},
    {"asset_id": "53-ASL",  "steam_header": "HPS", "base_flow": 0.4,   "base_pressure": 38.5},
    {"asset_id": "08-FCC",  "steam_header": "HPS", "base_flow": 8.0,   "base_pressure": 39.0},
    # MPS consumers
    {"asset_id": "04-CCR",  "steam_header": "MPS", "base_flow": 58.5,  "base_pressure": 16.5},
    {"asset_id": "37-PGU",  "steam_header": "MPS", "base_flow": 9.4,   "base_pressure": 16.0},
    {"asset_id": "35-CCT",  "steam_header": "MPS", "base_flow": 9.4,   "base_pressure": 16.0},
    {"asset_id": "44-RFU",  "steam_header": "MPS", "base_flow": 0.0,   "base_pressure": 16.0},
    {"asset_id": "05-KHT",  "steam_header": "MPS", "base_flow": 8.0,   "base_pressure": 16.0},
    {"asset_id": "01-CDU",  "steam_header": "MPS", "base_flow": 26.9,  "base_pressure": 16.0},
    {"asset_id": "02-NHT",  "steam_header": "MPS", "base_flow": 46.9,  "base_pressure": 16.0},
    {"asset_id": "03-ISOM", "steam_header": "MPS", "base_flow": 33.6,  "base_pressure": 16.0},
    {"asset_id": "50-FLARE","steam_header": "MPS", "base_flow": 2.6,   "base_pressure": 16.0},
    # LPS consumers
    {"asset_id": "09-PNU",  "steam_header": "LPS", "base_flow": 7.9,   "base_pressure": 4.2},
    {"asset_id": "11-LPG",  "steam_header": "LPS", "base_flow": 13.1,  "base_pressure": 4.2},
    {"asset_id": "02-NHT",  "steam_header": "LPS", "base_flow": 0.3,   "base_pressure": 4.0},
    # T56 consumers
    {"asset_id": "16-ARU",  "steam_header": "T56", "base_flow": 72.6,  "base_pressure": 2.1},
    {"asset_id": "17-SWS",  "steam_header": "T56", "base_flow": 26.3,  "base_pressure": 2.1},
    {"asset_id": "SRU",     "steam_header": "T56", "base_flow": 7.4,   "base_pressure": 2.0},
    {"asset_id": "53-ASL",  "steam_header": "T56", "base_flow": 0.6,   "base_pressure": 2.0},
    {"asset_id": "54-SSB",  "steam_header": "T56", "base_flow": 39.0,  "base_pressure": 2.0},
    {"asset_id": "52-Tank", "steam_header": "T56", "base_flow": 32.0,  "base_pressure": 2.0},
    {"asset_id": "61-HFO",  "steam_header": "T56", "base_flow": 20.9,  "base_pressure": 2.0},
    {"asset_id": "51-WWT",  "steam_header": "T56", "base_flow": 0.1,   "base_pressure": 2.0},
]

POWER_GENS = [
    {"asset_id": "GTG-A", "base_mw": 25.0, "base_load": 72.0, "base_eff": 38.5, "base_fuel": 0.65},
    {"asset_id": "GTG-B", "base_mw": 20.0, "base_load": 65.0, "base_eff": 37.8, "base_fuel": 0.55},
    {"asset_id": "GTG-C", "base_mw": 15.0, "base_load": 55.0, "base_eff": 36.5, "base_fuel": 0.42},
    {"asset_id": "STG-1", "base_mw": 8.0,  "base_load": 80.0, "base_eff": 32.0, "base_fuel": 0.0},
]


def jitter(val, pct=0.05):
    return round(val * (1 + random.uniform(-pct, pct)), 2)


def seed():
    db = SessionLocal()
    try:
        if db.query(models.SteamReading).count() > 0:
            print("Database already seeded. Skipping.")
            return

        print("Seeding steam readings (7 days × 15 min intervals)...")
        base_time = datetime.utcnow() - timedelta(days=7)
        interval = timedelta(minutes=15)
        steps = int(7 * 24 * 60 / 15)

        readings = []
        for step in range(steps):
            ts = base_time + step * interval
            for asset in STEAM_GEN + STEAM_CONS:
                r = models.SteamReading(
                    timestamp=ts,
                    asset_id=asset["asset_id"],
                    steam_header=asset["steam_header"],
                    flow_th=jitter(asset["base_flow"], 0.08),
                    pressure_bar=jitter(asset["base_pressure"], 0.03),
                    temperature_c=jitter(asset.get("base_temp", 200.0), 0.02),
                )
                readings.append(r)

        db.bulk_save_objects(readings)
        db.commit()
        print(f"  Inserted {len(readings)} steam readings.")

        print("Seeding power readings...")
        power_readings = []
        for step in range(steps):
            ts = base_time + step * interval
            for gen in POWER_GENS:
                pr = models.PowerReading(
                    timestamp=ts,
                    asset_id=gen["asset_id"],
                    power_mw=jitter(gen["base_mw"], 0.06),
                    load_pct=jitter(gen["base_load"], 0.05),
                    efficiency_pct=jitter(gen["base_eff"], 0.02),
                    fuel_consumption_mmscfd=jitter(gen["base_fuel"], 0.07) if gen["base_fuel"] > 0 else 0.0,
                    frequency_hz=jitter(50.0, 0.003),
                    is_running=True,
                )
                power_readings.append(pr)
        db.bulk_save_objects(power_readings)
        db.commit()
        print(f"  Inserted {len(power_readings)} power readings.")

        print("Seeding sample alarms...")
        sample_alarms = [
            models.Alarm(
                title="High Steam Consumption - 01-CDU",
                severity="medium",
                asset_id="01-CDU",
                asset_name="CDU",
                parameter="Steam Flow HPS",
                actual_value=43.7,
                threshold_value=35.0,
                unit="T/h",
                is_active=True,
                recommended_action="Check process conditions; verify no control valve stuck open.",
                steam_header="HPS",
            ),
            models.Alarm(
                title="Low MPS Header Pressure",
                severity="high",
                asset_id="MPS",
                asset_name="MPS Header",
                parameter="MPS Pressure",
                actual_value=14.8,
                threshold_value=15.0,
                unit="bar",
                is_active=True,
                recommended_action="Increase letdown from HPS; check MPS consumers for surges.",
                steam_header="MPS",
            ),
            models.Alarm(
                title="TBN Running - 03-ISOM",
                severity="low",
                asset_id="03-ISOM",
                asset_name="ISOM",
                parameter="Unit Status",
                actual_value=None,
                threshold_value=None,
                unit=None,
                is_active=True,
                recommended_action="Monitor steam balance; update dispatch plan if unit is to restart.",
                steam_header="HPS",
            ),
        ]
        db.bulk_save_objects(sample_alarms)
        db.commit()
        print(f"  Inserted {len(sample_alarms)} alarms.")
        print("Seed complete.")
    finally:
        db.close()


if __name__ == "__main__":
    seed()
