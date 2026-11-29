from fastapi import APIRouter, Depends, UploadFile, File, Form, HTTPException
from sqlalchemy.orm import Session
from datetime import datetime
import os
from database import get_db
import models
import schemas
from services.data_ingestion import parse_file, validate_and_map, ingest_to_db
from services.red_flag_engine import evaluate_steam_readings
from config import UPLOAD_DIR, MAX_FILE_SIZE_MB

router = APIRouter()


@router.post("/", response_model=schemas.UploadOut)
async def upload_file(
    file: UploadFile = File(...),
    designation: str = Form(...),
    db: Session = Depends(get_db),
):
    content = await file.read()
    size_kb = len(content) / 1024
    if size_kb > MAX_FILE_SIZE_MB * 1024:
        raise HTTPException(status_code=413, detail=f"File exceeds {MAX_FILE_SIZE_MB} MB limit")

    allowed_exts = {".xlsx", ".xls", ".csv", ".txt"}
    ext = os.path.splitext(file.filename)[1].lower()
    if ext not in allowed_exts:
        raise HTTPException(status_code=400, detail=f"File type {ext} not supported")

    safe_name = f"{datetime.utcnow().strftime('%Y%m%d%H%M%S')}_{file.filename}"
    save_path = os.path.join(UPLOAD_DIR, safe_name)
    with open(save_path, "wb") as f:
        f.write(content)

    try:
        df, file_type = parse_file(content, file.filename)
        df_mapped, issues, mapping = validate_and_map(df)
        status = "valid" if not any("ERROR" in i for i in issues) else "warning"
        notes = "; ".join(issues) if issues else "All columns mapped successfully."
        data_ts = df_mapped["timestamp"].min() if "timestamp" in df_mapped.columns else datetime.utcnow()
        if hasattr(data_ts, "to_pydatetime"):
            data_ts = data_ts.to_pydatetime()
    except Exception as e:
        status = "error"
        notes = str(e)
        df_mapped = None
        file_type = ext.lstrip(".")
        data_ts = None
        mapping = {}

    upload = models.DataUpload(
        filename=safe_name,
        original_filename=file.filename,
        file_type=file_type,
        file_size_kb=round(size_kb, 2),
        designation=designation,
        data_timestamp=data_ts,
        validation_status=status,
        validation_notes=notes,
        columns_detected=list(mapping.keys()),
        changes_made=f"Mapped columns: {mapping}",
    )
    db.add(upload)
    db.commit()
    db.refresh(upload)

    if df_mapped is not None and status in ("valid", "warning"):
        rows = ingest_to_db(df_mapped, db, upload.id, designation)
        upload.rows_imported = rows
        db.commit()
        new_readings = db.query(models.SteamReading).filter(
            models.SteamReading.upload_id == upload.id
        ).all()
        evaluate_steam_readings(new_readings, db)

    db.refresh(upload)
    return upload


@router.get("/", response_model=list[schemas.UploadOut])
def list_uploads(db: Session = Depends(get_db)):
    return db.query(models.DataUpload).order_by(models.DataUpload.uploaded_at.desc()).limit(50).all()


@router.get("/{upload_id}", response_model=schemas.UploadOut)
def get_upload(upload_id: int, db: Session = Depends(get_db)):
    u = db.query(models.DataUpload).filter(models.DataUpload.id == upload_id).first()
    if not u:
        raise HTTPException(status_code=404, detail="Upload not found")
    return u
