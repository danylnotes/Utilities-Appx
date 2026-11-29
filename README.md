# Utilities_Appx — Energy Management System

An industrial Energy Management System (EMS) for real-time monitoring, analytics, and simulation of steam generation and distribution, power generation, and utility networks.

## Features

| Feature | Status |
|---|---|
| Designation-based trial login (no password) | ✅ |
| Interactive executive dashboard with KPIs | ✅ |
| Steam management — balance, generators, consumers | ✅ |
| Power management — generators, load, efficiency, fuel | ✅ |
| Interactive SVG network diagram (HPS→MPS→LPS→T56) | ✅ |
| Consumption tracking by plant, unit, header, period | ✅ |
| Trend analysis — 12h, 1D, 7D, 30D, 1Y time ranges | ✅ |
| Live alarms and red flags with severity + actions | ✅ |
| Scenario simulation with ~500-word, 5-finding reports | ✅ |
| File upload — Excel (.xlsx/.xls), CSV, TXT | ✅ |
| Automatic column detection, validation, audit trail | ✅ |
| SQLite database (ready to migrate to PostgreSQL) | ✅ |

## Architecture

```
Utilities_Appx/
├── backend/           Python FastAPI + SQLite
│   ├── main.py        Application entry point
│   ├── models.py      SQLAlchemy models
│   ├── routers/       API endpoints (auth, steam, power, alarms, simulation, trends, upload)
│   ├── services/      Business logic (data ingestion, red-flag engine, simulation, reporting)
│   └── seed_data.py   7-day historical data seeder
├── frontend/          React + Vite + Tailwind CSS
│   └── src/
│       ├── pages/     10 dashboard views
│       ├── components/ Layout, Charts, Network diagram, KPI cards
│       └── api/       Axios client wrappers
├── data/
│   └── sample/        Sample steam balance CSV (Feb 2024)
└── docker-compose.yml
```

## Quick Start

### 1. Backend

```bash
cd backend
pip install -r requirements.txt
python seed_data.py          # seeds 7 days of historical data
uvicorn main:app --reload    # runs on http://localhost:8000
```

API docs available at `http://localhost:8000/docs`

### 2. Frontend

```bash
cd frontend
npm install
npm run dev                  # runs on http://localhost:5173
```

### 3. Docker (both services)

```bash
docker-compose up --build
```

## Login

Select a designation from the list — no password required during trial:

- Operator
- Utility Engineer
- Energy Manager
- Maintenance Engineer
- Plant Manager
- Data Analyst
- Administrator

## Data Upload Format

Upload `.xlsx`, `.xls`, `.csv`, or `.txt` files. Columns are auto-detected. Recommended schema:

| Column | Description | Example |
|---|---|---|
| `timestamp` | Date/time of reading | `2024-02-01 06:00:00` |
| `asset_id` | Equipment tag | `01-CDU` |
| `steam_header` | Steam level | `HPS`, `MPS`, `LPS`, `T56` |
| `flow_th` | Steam flow in T/h | `43.7` |
| `pressure_bar` | Pressure in bar | `39.5` |
| `temperature_c` | Temperature °C | `395.0` |

A sample file is at `data/sample/steam_balance_sample.csv`.

## Simulation Scenarios

| Scenario Key | Description | Severity |
|---|---|---|
| `gtg_c_trip` | Gas Turbine Generator C loss | Critical |
| `high_steam_consumption` | Abnormal steam demand surge | High |
| `boiler_a_trip` | Emergency boiler shutdown | Critical |
| `fcc_outage` | FCC unit outage | Medium |
| `low_hps_pressure` | HPS pressure deviation | High |
| `fuel_gas_shortage` | Fuel gas supply restriction | Critical |

Each simulation produces:
- ~500-word impact analysis report
- Exactly 5 key bullet-point findings
- Impact metrics (steam delta, power delta, pressure, shortfall)
- Data timestamp and dataset version used

## Steam Network

The network covers:

| Header | Nominal Pressure | Key Consumers |
|---|---|---|
| HPS (T52) | 40.5 bar | 37-STG, 36-B-001A/B/C, 33-CW, 41-IPA, 06-DHT, 01-CDU, 02-NHT… |
| MPS (T54) | 16.5 bar | 04-CCR, 37-PGU, 05-KHT, 02-NHT, 03-ISOM, 08-FCC… |
| LPS (T55) | 4.2 bar | 09-PNU, 11-LPG, 02-NHT… |
| T56 | 2.0 bar | 16-ARU, 17-SWS, 54-SSB, 52-Tank, 61-HFO… |

## Database Migration

The app uses SQLite by default. To migrate to PostgreSQL:

1. Set `DATABASE_URL=postgresql://user:pass@host:5432/utilities_appx`
2. Run `alembic upgrade head` (add Alembic for production migrations)
3. No code changes required — SQLAlchemy handles both backends

## Alarm Thresholds

Defaults (configurable in `config.py`):

| Parameter | Min | Max |
|---|---|---|
| HPS Pressure | 38.0 bar | 42.0 bar |
| MPS Pressure | 15.0 bar | 18.0 bar |
| LPS Pressure | 3.5 bar | 5.0 bar |
| Distribution Loss | — | 5.0% |
| GTG Load | 20% | 95% |
| Grid Frequency | 49.5 Hz | 50.5 Hz |

## Technology Stack

- **Frontend:** React 18, Vite, Tailwind CSS, Recharts, Zustand, React Router
- **Backend:** FastAPI, SQLAlchemy, Pydantic, Pandas, Openpyxl
- **Database:** SQLite (dev) → PostgreSQL (production)
- **Deployment:** Docker Compose, or separate deployments on any PaaS

## GitHub Storage Notes

GitHub is used for source code, configuration, and lightweight sample data only.
All uploaded operational data is stored in the SQLite/PostgreSQL database, not in Git.
Large binary files (if any) should use Git LFS. See [GitHub repository limits](https://docs.github.com/en/repositories/creating-and-managing-repositories/repository-limits).
