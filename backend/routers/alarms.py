from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session
from datetime import datetime
from typing import Optional
from database import get_db
import models
import schemas

router = APIRouter()


@router.get("/", response_model=list[schemas.AlarmOut])
def get_alarms(
    active_only: bool = Query(True),
    severity: Optional[str] = Query(None),
    db: Session = Depends(get_db),
):
    q = db.query(models.Alarm)
    if active_only:
        q = q.filter(models.Alarm.is_active == True)
    if severity:
        q = q.filter(models.Alarm.severity == severity)
    return q.order_by(models.Alarm.created_at.desc()).limit(100).all()


@router.post("/{alarm_id}/acknowledge")
def acknowledge_alarm(alarm_id: int, db: Session = Depends(get_db)):
    alarm = db.query(models.Alarm).filter(models.Alarm.id == alarm_id).first()
    if not alarm:
        from fastapi import HTTPException
        raise HTTPException(status_code=404, detail="Alarm not found")
    alarm.acknowledged_at = datetime.utcnow()
    db.commit()
    return {"status": "acknowledged"}


@router.post("/{alarm_id}/resolve")
def resolve_alarm(alarm_id: int, db: Session = Depends(get_db)):
    alarm = db.query(models.Alarm).filter(models.Alarm.id == alarm_id).first()
    if not alarm:
        from fastapi import HTTPException
        raise HTTPException(status_code=404, detail="Alarm not found")
    alarm.is_active = False
    alarm.resolved_at = datetime.utcnow()
    db.commit()
    return {"status": "resolved"}


@router.get("/summary")
def get_alarm_summary(db: Session = Depends(get_db)):
    from sqlalchemy import func
    rows = db.query(
        models.Alarm.severity,
        func.count(models.Alarm.id).label("count")
    ).filter(models.Alarm.is_active == True).group_by(models.Alarm.severity).all()
    summary = {r.severity: r.count for r in rows}
    return {
        "critical": summary.get("critical", 0),
        "high": summary.get("high", 0),
        "medium": summary.get("medium", 0),
        "low": summary.get("low", 0),
        "total": sum(summary.values()),
    }
