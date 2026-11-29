from sqlalchemy import Column, Integer, String, Float, DateTime, Boolean, Text, ForeignKey, JSON
from sqlalchemy.orm import relationship
from datetime import datetime
from database import Base


class UserSession(Base):
    __tablename__ = "user_sessions"
    id = Column(Integer, primary_key=True, index=True)
    session_token = Column(String, unique=True, index=True)
    designation = Column(String)
    created_at = Column(DateTime, default=datetime.utcnow)
    last_active = Column(DateTime, default=datetime.utcnow)


class DataUpload(Base):
    __tablename__ = "data_uploads"
    id = Column(Integer, primary_key=True, index=True)
    filename = Column(String)
    original_filename = Column(String)
    file_type = Column(String)
    file_size_kb = Column(Float)
    uploaded_at = Column(DateTime, default=datetime.utcnow)
    data_timestamp = Column(DateTime, nullable=True)
    designation = Column(String)
    validation_status = Column(String, default="pending")
    validation_notes = Column(Text, nullable=True)
    rows_imported = Column(Integer, default=0)
    columns_detected = Column(JSON, nullable=True)
    changes_made = Column(Text, nullable=True)
    is_active = Column(Boolean, default=True)
    readings = relationship("SteamReading", back_populates="upload")


class SteamReading(Base):
    __tablename__ = "steam_readings"
    id = Column(Integer, primary_key=True, index=True)
    upload_id = Column(Integer, ForeignKey("data_uploads.id"), nullable=True)
    timestamp = Column(DateTime, index=True)
    asset_id = Column(String, index=True)
    steam_header = Column(String)
    flow_th = Column(Float, nullable=True)
    pressure_bar = Column(Float, nullable=True)
    temperature_c = Column(Float, nullable=True)
    enthalpy_kjkg = Column(Float, nullable=True)
    is_design = Column(Boolean, default=False)
    upload = relationship("DataUpload", back_populates="readings")


class PowerReading(Base):
    __tablename__ = "power_readings"
    id = Column(Integer, primary_key=True, index=True)
    upload_id = Column(Integer, ForeignKey("data_uploads.id"), nullable=True)
    timestamp = Column(DateTime, index=True)
    asset_id = Column(String, index=True)
    power_mw = Column(Float, nullable=True)
    load_pct = Column(Float, nullable=True)
    fuel_consumption_mmscfd = Column(Float, nullable=True)
    efficiency_pct = Column(Float, nullable=True)
    frequency_hz = Column(Float, nullable=True)
    is_running = Column(Boolean, default=True)


class Alarm(Base):
    __tablename__ = "alarms"
    id = Column(Integer, primary_key=True, index=True)
    title = Column(String)
    severity = Column(String)   # critical / high / medium / low
    asset_id = Column(String)
    asset_name = Column(String)
    parameter = Column(String)
    actual_value = Column(Float, nullable=True)
    threshold_value = Column(Float, nullable=True)
    unit = Column(String, nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow)
    acknowledged_at = Column(DateTime, nullable=True)
    resolved_at = Column(DateTime, nullable=True)
    is_active = Column(Boolean, default=True)
    recommended_action = Column(Text, nullable=True)
    steam_header = Column(String, nullable=True)


class Simulation(Base):
    __tablename__ = "simulations"
    id = Column(Integer, primary_key=True, index=True)
    scenario_name = Column(String)
    scenario_type = Column(String)
    parameters = Column(JSON, nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow)
    data_timestamp = Column(DateTime, nullable=True)
    designation = Column(String)
    status = Column(String, default="pending")
    report_text = Column(Text, nullable=True)
    key_findings = Column(JSON, nullable=True)
    impact_summary = Column(JSON, nullable=True)
    dataset_version = Column(String, nullable=True)


class NetworkAsset(Base):
    __tablename__ = "network_assets"
    id = Column(String, primary_key=True)
    name = Column(String)
    asset_type = Column(String)
    steam_header = Column(String, nullable=True)
    design_capacity = Column(Float, nullable=True)
    is_operational = Column(Boolean, default=True)
    last_updated = Column(DateTime, default=datetime.utcnow)
    extra_data = Column(JSON, nullable=True)


class ThresholdConfig(Base):
    __tablename__ = "threshold_configs"
    id = Column(Integer, primary_key=True, index=True)
    parameter = Column(String, unique=True)
    min_value = Column(Float, nullable=True)
    max_value = Column(Float, nullable=True)
    unit = Column(String, nullable=True)
    severity = Column(String, default="high")
    updated_at = Column(DateTime, default=datetime.utcnow)
    updated_by = Column(String, nullable=True)
