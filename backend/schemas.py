from pydantic import BaseModel
from typing import Optional, List, Any, Dict
from datetime import datetime


class SessionCreate(BaseModel):
    designation: str


class SessionOut(BaseModel):
    session_token: str
    designation: str
    created_at: datetime

    class Config:
        from_attributes = True


class UploadOut(BaseModel):
    id: int
    filename: str
    original_filename: str
    file_type: str
    file_size_kb: float
    uploaded_at: datetime
    data_timestamp: Optional[datetime]
    designation: str
    validation_status: str
    validation_notes: Optional[str]
    rows_imported: int

    class Config:
        from_attributes = True


class SteamReadingOut(BaseModel):
    id: int
    timestamp: datetime
    asset_id: str
    steam_header: str
    flow_th: Optional[float]
    pressure_bar: Optional[float]
    temperature_c: Optional[float]

    class Config:
        from_attributes = True


class AlarmOut(BaseModel):
    id: int
    title: str
    severity: str
    asset_id: str
    asset_name: str
    parameter: str
    actual_value: Optional[float]
    threshold_value: Optional[float]
    unit: Optional[str]
    created_at: datetime
    is_active: bool
    recommended_action: Optional[str]
    steam_header: Optional[str]

    class Config:
        from_attributes = True


class SimulationCreate(BaseModel):
    scenario_name: str
    scenario_type: str
    parameters: Optional[Dict[str, Any]] = {}
    designation: str


class SimulationOut(BaseModel):
    id: int
    scenario_name: str
    scenario_type: str
    created_at: datetime
    data_timestamp: Optional[datetime]
    designation: str
    status: str
    report_text: Optional[str]
    key_findings: Optional[List[str]]
    impact_summary: Optional[Dict[str, Any]]
    dataset_version: Optional[str]

    class Config:
        from_attributes = True


class KPIData(BaseModel):
    total_steam_gen_th: float
    total_steam_cons_th: float
    steam_efficiency_pct: float
    total_power_mw: float
    active_alarms: int
    critical_alarms: int
    hps_pressure_bar: float
    mps_pressure_bar: float
    lps_pressure_bar: float
    distribution_loss_pct: float
    system_health_pct: float


class NetworkNodeStatus(BaseModel):
    asset_id: str
    asset_name: str
    asset_type: str
    steam_header: Optional[str]
    is_operational: bool
    current_flow_th: Optional[float]
    current_pressure_bar: Optional[float]
    alarm_count: int
    alarm_severity: Optional[str]


class TrendPoint(BaseModel):
    timestamp: datetime
    value: float
    asset_id: Optional[str]
    parameter: Optional[str]
