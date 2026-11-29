from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from database import get_db
import models
import schemas
from services.simulation_engine import run_simulation, SCENARIOS

router = APIRouter()


@router.get("/scenarios")
def list_scenarios():
    return [
        {"key": k, "name": v["name"], "description": v["description"], "severity": v["severity"]}
        for k, v in SCENARIOS.items()
    ]


@router.post("/run", response_model=schemas.SimulationOut)
def run_scenario(payload: schemas.SimulationCreate, db: Session = Depends(get_db)):
    try:
        result = run_simulation(
            scenario_type=payload.scenario_type,
            parameters={**(payload.parameters or {}), "designation": payload.designation},
            db=db,
            designation=payload.designation,
        )
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))

    sim = models.Simulation(
        scenario_name=result["scenario_name"],
        scenario_type=payload.scenario_type,
        parameters=payload.parameters,
        data_timestamp=result["data_timestamp"],
        designation=payload.designation,
        status=result["status"],
        report_text=result["report_text"],
        key_findings=result["key_findings"],
        impact_summary=result["impact_summary"],
        dataset_version=result["dataset_version"],
    )
    db.add(sim)
    db.commit()
    db.refresh(sim)
    return sim


@router.get("/", response_model=list[schemas.SimulationOut])
def list_simulations(db: Session = Depends(get_db)):
    return db.query(models.Simulation).order_by(models.Simulation.created_at.desc()).limit(20).all()


@router.get("/{sim_id}", response_model=schemas.SimulationOut)
def get_simulation(sim_id: int, db: Session = Depends(get_db)):
    sim = db.query(models.Simulation).filter(models.Simulation.id == sim_id).first()
    if not sim:
        raise HTTPException(status_code=404, detail="Simulation not found")
    return sim
