from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
import uuid
from database import get_db
import models
import schemas
from config import DESIGNATIONS

router = APIRouter()


@router.get("/designations")
def get_designations():
    return {"designations": DESIGNATIONS}


@router.post("/session", response_model=schemas.SessionOut)
def create_session(payload: schemas.SessionCreate, db: Session = Depends(get_db)):
    if payload.designation not in DESIGNATIONS:
        raise HTTPException(status_code=400, detail=f"Invalid designation: {payload.designation}")
    token = str(uuid.uuid4())
    session = models.UserSession(session_token=token, designation=payload.designation)
    db.add(session)
    db.commit()
    db.refresh(session)
    return session


@router.get("/session/{token}")
def validate_session(token: str, db: Session = Depends(get_db)):
    session = db.query(models.UserSession).filter(models.UserSession.session_token == token).first()
    if not session:
        raise HTTPException(status_code=404, detail="Session not found")
    return {"valid": True, "designation": session.designation}
