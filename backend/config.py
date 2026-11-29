import os

DATABASE_URL = os.getenv("DATABASE_URL", "sqlite:///./utilities_appx.db")
UPLOAD_DIR = os.getenv("UPLOAD_DIR", "./uploads")
SECRET_KEY = os.getenv("SECRET_KEY", "utilities-appx-ems-2024")
MAX_FILE_SIZE_MB = 50

DESIGNATIONS = [
    "Operator",
    "Utility Engineer",
    "Energy Manager",
    "Maintenance Engineer",
    "Plant Manager",
    "Data Analyst",
    "Administrator",
]

STEAM_HEADERS = ["HPS", "MPS", "LPS", "T56"]

THRESHOLDS = {
    "steam": {
        "hps_pressure_min": 38.0,
        "hps_pressure_max": 42.0,
        "mps_pressure_min": 15.0,
        "mps_pressure_max": 18.0,
        "lps_pressure_min": 3.5,
        "lps_pressure_max": 5.0,
        "distribution_loss_pct_max": 5.0,
        "total_gen_min_th": 300.0,
        "total_gen_max_th": 700.0,
    },
    "power": {
        "gtg_load_max_pct": 95.0,
        "gtg_load_min_pct": 20.0,
        "frequency_min_hz": 49.5,
        "frequency_max_hz": 50.5,
        "total_power_min_mw": 10.0,
    },
}

ASSETS = [
    {"id": "37-STG",  "name": "Steam Turbine Generator", "type": "generator", "steam_header": "HPS"},
    {"id": "36-B-001A", "name": "Boiler A",  "type": "boiler",   "steam_header": "HPS"},
    {"id": "36-B-001B", "name": "Boiler B",  "type": "boiler",   "steam_header": "HPS"},
    {"id": "36-B-001C", "name": "Boiler C",  "type": "boiler",   "steam_header": "HPS"},
    {"id": "37-HRSG",  "name": "HRSG",       "type": "hrsg",     "steam_header": "HPS"},
    {"id": "36-SGU",   "name": "Steam Gen Unit","type": "consumer","steam_header": "HPS"},
    {"id": "33-CW",    "name": "Cooling Water",  "type": "consumer","steam_header": "HPS"},
    {"id": "41-IPA",   "name": "IPA Unit",        "type": "consumer","steam_header": "HPS"},
    {"id": "06-DHT",   "name": "DHT",             "type": "consumer","steam_header": "HPS"},
    {"id": "01-CDU",   "name": "CDU",             "type": "consumer","steam_header": "HPS"},
    {"id": "02-NHT",   "name": "NHT",             "type": "consumer","steam_header": "HPS"},
    {"id": "03-ISOM",  "name": "ISOM",            "type": "consumer","steam_header": "HPS"},
    {"id": "52-Tank",  "name": "Tank Farm",       "type": "consumer","steam_header": "HPS"},
    {"id": "07-VGO",   "name": "VGO",             "type": "consumer","steam_header": "HPS"},
    {"id": "09-PNU",   "name": "PNU",             "type": "consumer","steam_header": "HPS"},
    {"id": "SRU",      "name": "Sulphur Recovery","type": "consumer","steam_header": "HPS"},
    {"id": "10-ABU",   "name": "ABU",             "type": "consumer","steam_header": "HPS"},
    {"id": "53-ASL",   "name": "ASL",             "type": "consumer","steam_header": "HPS"},
    {"id": "04-CCR",   "name": "CCR",             "type": "consumer","steam_header": "MPS"},
    {"id": "08-FCC",   "name": "FCC",             "type": "consumer","steam_header": "MPS"},
    {"id": "37-PGU",   "name": "PGU",             "type": "consumer","steam_header": "MPS"},
    {"id": "35-CCT",   "name": "CCT",             "type": "consumer","steam_header": "MPS"},
    {"id": "44-RFU",   "name": "RFU",             "type": "consumer","steam_header": "MPS"},
    {"id": "05-KHT",   "name": "KHT",             "type": "consumer","steam_header": "MPS"},
    {"id": "02-NHT-M", "name": "NHT MPS",         "type": "consumer","steam_header": "MPS"},
    {"id": "09-PNU-M", "name": "PNU MPS",         "type": "consumer","steam_header": "LPS"},
    {"id": "11-LPG",   "name": "LPG",             "type": "consumer","steam_header": "LPS"},
    {"id": "50-FLARE", "name": "Flare",           "type": "consumer","steam_header": "MPS"},
    {"id": "16-ARU",   "name": "ARU",             "type": "consumer","steam_header": "T56"},
    {"id": "17-SWS",   "name": "SWS",             "type": "consumer","steam_header": "T56"},
    {"id": "54-SSB",   "name": "SSB",             "type": "consumer","steam_header": "T56"},
    {"id": "61-HFO",   "name": "HFO",             "type": "consumer","steam_header": "T56"},
    {"id": "51-WWT",   "name": "WWT",             "type": "consumer","steam_header": "T56"},
    {"id": "30-RWT",   "name": "RWT",             "type": "consumer","steam_header": "T56"},
    {"id": "34-DW",    "name": "DW",              "type": "consumer","steam_header": "T56"},
]
