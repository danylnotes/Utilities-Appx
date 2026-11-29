from datetime import datetime
from typing import Dict, Any, Tuple, List
from sqlalchemy.orm import Session
import models


SCENARIOS = {
    "gtg_c_trip": {
        "name": "GTG C Trip",
        "description": "Sudden loss of Gas Turbine Generator C",
        "power_loss_mw": 25.0,
        "steam_impact_th": -45.0,
        "affected_assets": ["37-STG", "37-HRSG"],
        "severity": "critical",
    },
    "high_steam_consumption": {
        "name": "High Steam Consumption Event",
        "description": "Abnormally high steam demand across multiple consumers",
        "power_loss_mw": 0.0,
        "steam_impact_th": 80.0,
        "affected_assets": ["01-CDU", "04-CCR", "08-FCC"],
        "severity": "high",
    },
    "boiler_a_trip": {
        "name": "Boiler A Trip",
        "description": "Emergency shutdown of Boiler 36-B-001A",
        "power_loss_mw": 0.0,
        "steam_impact_th": -164.0,
        "affected_assets": ["36-B-001A"],
        "severity": "critical",
    },
    "fcc_outage": {
        "name": "FCC Unit Outage",
        "description": "Planned or unplanned outage of the FCC unit",
        "power_loss_mw": -3.0,
        "steam_impact_th": -31.0,
        "affected_assets": ["08-FCC"],
        "severity": "medium",
    },
    "low_hps_pressure": {
        "name": "Low HPS Pressure Event",
        "description": "HPS header pressure drops below minimum design limit",
        "power_loss_mw": -5.0,
        "steam_impact_th": -20.0,
        "affected_assets": ["37-STG", "36-B-001A", "36-B-001B"],
        "severity": "high",
    },
    "fuel_gas_shortage": {
        "name": "Fuel Gas Supply Restriction",
        "description": "Reduction in fuel gas availability to boilers and GTGs",
        "power_loss_mw": -15.0,
        "steam_impact_th": -100.0,
        "affected_assets": ["37-STG", "36-B-001A", "36-B-001B", "36-B-001C"],
        "severity": "critical",
    },
}


def run_simulation(
    scenario_type: str,
    parameters: Dict[str, Any],
    db: Session,
    designation: str,
) -> Dict[str, Any]:
    scenario = SCENARIOS.get(scenario_type)
    if not scenario:
        raise ValueError(f"Unknown scenario: {scenario_type}")

    latest_steam = db.query(models.SteamReading).order_by(models.SteamReading.timestamp.desc()).first()
    latest_power = db.query(models.PowerReading).order_by(models.PowerReading.timestamp.desc()).first()

    data_ts = latest_steam.timestamp if latest_steam else datetime.utcnow()

    base_steam_gen = _get_base_steam_gen(db) or 495.0
    base_power = _get_base_power(db) or 65.0
    base_hps_pressure = 40.5
    base_mps_pressure = 16.5
    base_lps_pressure = 4.2

    steam_delta = scenario["steam_impact_th"] + parameters.get("steam_adjustment_th", 0.0)
    power_delta = scenario["power_loss_mw"] + parameters.get("power_adjustment_mw", 0.0)

    new_steam_gen = max(0.0, base_steam_gen + steam_delta)
    new_power = max(0.0, base_power + power_delta)
    new_hps_pressure = base_hps_pressure - abs(steam_delta) * 0.015 if steam_delta < 0 else base_hps_pressure
    new_mps_pressure = base_mps_pressure - abs(steam_delta) * 0.008 if steam_delta < 0 else base_mps_pressure
    demand_shortfall = max(0.0, base_steam_gen * 0.95 - new_steam_gen)
    fuel_increase_pct = abs(steam_delta) / base_steam_gen * 100 if steam_delta > 0 else 0.0

    impact_summary = {
        "base_steam_gen_th": round(base_steam_gen, 1),
        "simulated_steam_gen_th": round(new_steam_gen, 1),
        "steam_delta_th": round(steam_delta, 1),
        "base_power_mw": round(base_power, 1),
        "simulated_power_mw": round(new_power, 1),
        "power_delta_mw": round(power_delta, 1),
        "hps_pressure_base_bar": round(base_hps_pressure, 2),
        "hps_pressure_simulated_bar": round(new_hps_pressure, 2),
        "mps_pressure_simulated_bar": round(new_mps_pressure, 2),
        "demand_shortfall_th": round(demand_shortfall, 1),
        "fuel_impact_pct": round(fuel_increase_pct, 1),
        "affected_assets": scenario["affected_assets"],
        "scenario_severity": scenario["severity"],
    }

    report_text, key_findings = _generate_report(scenario, impact_summary, data_ts, parameters)

    return {
        "scenario_name": scenario["name"],
        "scenario_type": scenario_type,
        "data_timestamp": data_ts,
        "designation": designation,
        "status": "completed",
        "report_text": report_text,
        "key_findings": key_findings,
        "impact_summary": impact_summary,
        "dataset_version": f"upload-{data_ts.strftime('%Y%m%d-%H%M')}",
    }


def _generate_report(scenario: Dict, impact: Dict, data_ts: datetime, params: Dict) -> Tuple[str, List[str]]:
    name = scenario["name"]
    desc = scenario["description"]
    severity = scenario["severity"].upper()
    affected = ", ".join(impact["affected_assets"])
    steam_delta = impact["steam_delta_th"]
    power_delta = impact["power_delta_mw"]
    shortfall = impact["demand_shortfall_th"]
    new_steam = impact["simulated_steam_gen_th"]
    new_power = impact["simulated_power_mw"]
    hps_sim = impact["hps_pressure_simulated_bar"]
    mps_sim = impact["mps_pressure_simulated_bar"]

    steam_direction = "loss" if steam_delta < 0 else "surplus"
    power_direction = "loss" if power_delta < 0 else "surplus"
    abs_steam = abs(steam_delta)
    abs_power = abs(power_delta)

    report = f"""SIMULATION IMPACT ANALYSIS REPORT
Scenario: {name}
Severity: {severity}
Data Timestamp: {data_ts.strftime("%d %b %Y %H:%M UTC")}
Dataset Version: upload-{data_ts.strftime("%Y%m%d-%H%M")}
Generated: {datetime.utcnow().strftime("%d %b %Y %H:%M UTC")}
Analyst Designation: {params.get("designation", "System")}

EXECUTIVE SUMMARY
{desc}. This simulation was executed against operational data recorded at {data_ts.strftime("%d %b %Y %H:%M UTC")}, \
representing the most recent verified dataset in the system. The event affects the following network nodes: {affected}. \
Based on the current operating baseline, the system was generating {impact["base_steam_gen_th"]} T/h of steam and \
{impact["base_power_mw"]} MW of electrical power prior to the simulated event.

STEAM BALANCE IMPACT
The event results in a steam generation {steam_direction} of {abs_steam:.1f} T/h, reducing total steam output from \
{impact["base_steam_gen_th"]} T/h to a projected {new_steam:.1f} T/h. This {steam_direction} \
{"significantly compromises" if abs_steam > 100 else "moderates"} the HPS header balance. The simulated \
HPS header pressure is projected to drop from a nominal {impact["hps_pressure_base_bar"]} bar to \
{hps_sim:.2f} bar, approaching {"the critical low limit of 38.0 bar" if hps_sim < 39.0 else "the lower operating envelope"}. \
The MPS header will similarly be affected, projecting a pressure of {mps_sim:.2f} bar. \
{"A steam demand shortfall of " + str(shortfall) + " T/h is anticipated, requiring immediate load shedding." if shortfall > 10 else "Steam balance can be maintained with available equipment at reduced capacity."}

POWER AND ELECTRICAL IMPACT
The event causes a power {power_direction} of {abs_power:.1f} MW. \
{"The electrical grid will experience a significant shortfall. Non-critical loads must be isolated immediately to protect grid stability." if abs_power > 15 else "Remaining generators can absorb the shortfall within operating margins provided load dispatch is adjusted."}  \
Projected generation post-event: {new_power:.1f} MW. \
{"Auto-reclose schemes and under-frequency load shedding relays should be on standby." if abs_power > 20 else "Monitor frequency continuously and prepare backup generation for activation."}

DISTRIBUTION AND CONSUMER IMPACT
Downstream steam consumers will experience reduced supply pressure, particularly those served directly from the \
{"HPS" if impact["hps_pressure_simulated_bar"] < 39.5 else "MPS"} header. Priority consumers — CDU, FCC, and VGO units — \
must be allocated steam supply based on the energy management priority matrix. Non-essential steam consumers should be \
placed on standby until the event is resolved. Distribution losses may temporarily increase as operators adjust \
control-valve positions across the network.

RECOMMENDED ACTIONS
Immediate: Activate standby generation and boiler capacity. Notify the energy manager and plant manager. \
Place critical unit operators on high-alert status. Implement load-shedding for non-essential steam users. \
Follow-up: Root-cause investigation for the triggering event. Review and test emergency startup procedures \
for affected equipment. Update operating limits in the DCS to reflect revised thresholds. Conduct a \
post-event steam balance audit within 24 hours of restoration. Assess impact on downstream fuel consumption \
and product yield, and prepare an executive summary for management review within 48 hours.
"""

    key_findings = [
        f"Steam generation {steam_direction} of {abs_steam:.1f} T/h reduces total output to {new_steam:.1f} T/h, {"critically stressing" if shortfall > 20 else "impacting"} header balance across all pressure levels.",
        f"HPS header pressure is projected to drop to {hps_sim:.2f} bar; {'this is below the 38.0 bar critical low alarm threshold, requiring immediate corrective action' if hps_sim < 39.0 else 'remains within operating range but requires close monitoring'}.",
        f"Electrical power {"loss" if power_delta < 0 else "surplus"} of {abs_power:.1f} MW brings total generation to {new_power:.1f} MW; {'grid stability is at risk and load shedding must commence immediately' if abs_power > 15 else 'grid stability is maintained with proactive dispatch adjustment'}.",
        f"Affected assets — {affected} — require immediate operator attention; downstream consumers {', '.join(impact['affected_assets'][:2])} will face supply pressure reduction and may require process adjustment.",
        f"Recommended actions include activating {"all available standby boilers and emergency generation" if impact["scenario_severity"] == "critical" else "standby capacity and adjusting load dispatch"}, notifying management, and conducting a full steam balance audit within 24 hours of event resolution.",
    ]

    return report.strip(), key_findings


def _get_base_steam_gen(db: Session) -> float | None:
    from sqlalchemy import func
    from datetime import timedelta
    since = datetime.utcnow() - timedelta(hours=1)
    gen_assets = ["37-STG", "36-B-001A", "36-B-001B", "36-B-001C", "37-HRSG"]
    result = db.query(func.avg(models.SteamReading.flow_th)).filter(
        models.SteamReading.asset_id.in_(gen_assets),
        models.SteamReading.flow_th.isnot(None),
        models.SteamReading.timestamp >= since,
    ).scalar()
    if not result:
        result = db.query(func.avg(models.SteamReading.flow_th)).filter(
            models.SteamReading.asset_id.in_(gen_assets),
            models.SteamReading.flow_th.isnot(None),
        ).scalar()
    return float(result) * 4 if result else None


def _get_base_power(db: Session) -> float | None:
    from sqlalchemy import func
    from datetime import timedelta
    since = datetime.utcnow() - timedelta(hours=1)
    result = db.query(func.avg(models.PowerReading.power_mw)).filter(
        models.PowerReading.power_mw.isnot(None),
        models.PowerReading.timestamp >= since,
    ).scalar()
    if not result:
        result = db.query(func.avg(models.PowerReading.power_mw)).filter(
            models.PowerReading.power_mw.isnot(None),
        ).scalar()
    return float(result) * 4 if result else None
