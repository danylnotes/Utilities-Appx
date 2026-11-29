import pandas as pd
import io
import os
from datetime import datetime
from typing import Tuple, List, Dict, Any
from sqlalchemy.orm import Session
import models


COLUMN_MAP = {
    "timestamp": ["timestamp", "date", "datetime", "time", "date_time"],
    "asset_id": ["asset_id", "tag", "unit", "asset", "equipment", "plant"],
    "flow_th": ["flow_th", "flow", "steam_flow", "mass_flow", "flow_rate", "t/h", "th"],
    "pressure_bar": ["pressure_bar", "pressure", "bar", "press"],
    "temperature_c": ["temperature_c", "temperature", "temp", "celsius", "deg_c"],
    "steam_header": ["steam_header", "header", "steam_level", "level"],
}


def _detect_column(columns: List[str], candidates: List[str]) -> str | None:
    cols_lower = [c.lower().strip() for c in columns]
    for cand in candidates:
        for i, col in enumerate(cols_lower):
            if cand in col or col in cand:
                return columns[i]
    return None


def parse_file(file_content: bytes, filename: str) -> Tuple[pd.DataFrame, str]:
    ext = os.path.splitext(filename)[1].lower()
    if ext in (".xlsx", ".xls"):
        df = pd.read_excel(io.BytesIO(file_content), engine="openpyxl" if ext == ".xlsx" else "xlrd")
        file_type = "excel"
    elif ext == ".csv":
        df = pd.read_csv(io.BytesIO(file_content))
        file_type = "csv"
    elif ext == ".txt":
        try:
            df = pd.read_csv(io.BytesIO(file_content), sep=None, engine="python")
        except Exception:
            df = pd.read_csv(io.BytesIO(file_content), sep="\t")
        file_type = "txt"
    else:
        raise ValueError(f"Unsupported file type: {ext}")
    return df, file_type


def validate_and_map(df: pd.DataFrame) -> Tuple[pd.DataFrame, List[str], Dict[str, str]]:
    issues = []
    mapping = {}
    columns = list(df.columns)

    for field, candidates in COLUMN_MAP.items():
        matched = _detect_column(columns, candidates)
        if matched:
            mapping[field] = matched

    if "timestamp" not in mapping:
        issues.append("WARNING: No timestamp column detected; current time will be used.")
    if "asset_id" not in mapping and "flow_th" not in mapping:
        issues.append("WARNING: Could not detect asset or flow columns; data may not import correctly.")

    df_out = df.rename(columns={v: k for k, v in mapping.items()})

    if "timestamp" in df_out.columns:
        df_out["timestamp"] = pd.to_datetime(df_out["timestamp"], errors="coerce")
        null_ts = df_out["timestamp"].isna().sum()
        if null_ts > 0:
            issues.append(f"WARNING: {null_ts} rows had unparseable timestamps and will use upload time.")
            df_out["timestamp"].fillna(datetime.utcnow(), inplace=True)
    else:
        df_out["timestamp"] = datetime.utcnow()

    for num_col in ["flow_th", "pressure_bar", "temperature_c", "enthalpy_kjkg"]:
        if num_col in df_out.columns:
            df_out[num_col] = pd.to_numeric(df_out[num_col], errors="coerce")

    df_out = df_out.dropna(how="all")
    return df_out, issues, mapping


def ingest_to_db(
    df: pd.DataFrame,
    db: Session,
    upload_id: int,
    designation: str,
) -> int:
    rows_added = 0
    for _, row in df.iterrows():
        asset_id = str(row.get("asset_id", "UNKNOWN"))
        steam_header = str(row.get("steam_header", "HPS")) if "steam_header" in df.columns else "HPS"
        timestamp = row.get("timestamp", datetime.utcnow())
        if pd.isna(timestamp):
            timestamp = datetime.utcnow()

        reading = models.SteamReading(
            upload_id=upload_id,
            timestamp=timestamp,
            asset_id=asset_id,
            steam_header=steam_header,
            flow_th=_safe_float(row.get("flow_th")),
            pressure_bar=_safe_float(row.get("pressure_bar")),
            temperature_c=_safe_float(row.get("temperature_c")),
        )
        db.add(reading)
        rows_added += 1

    db.commit()
    return rows_added


def _safe_float(val) -> float | None:
    try:
        v = float(val)
        return None if pd.isna(v) else v
    except (TypeError, ValueError):
        return None
