"""
Local Flask mirror of the original Smart Car ask / fault demo.
Uses in-memory sample data — no Oracle connection and no embedded credentials.

Run from the smartcar/ directory:
  pip install flask
  python app/app.py
Then open http://127.0.0.1:5000/
"""
from __future__ import annotations

import json
from pathlib import Path

from flask import Flask, jsonify, redirect, request, send_from_directory

ROOT = Path(__file__).resolve().parents[1]
app = Flask(__name__, static_folder=str(ROOT), static_url_path="")

# Minimal server-side mirror of js/data.js fault + ask rules
STATE_PATH = ROOT / "data" / "runtime_state.json"
SEED = {
    "cars": [
        {"car_id": 101, "brand": "Toyota", "model": "Corolla", "status": "ACTIVE"},
        {"car_id": 102, "brand": "Honda", "model": "Civic", "status": "IN_REPAIR"},
        {"car_id": 201, "brand": "Toyota", "model": "Camry", "status": "ACTIVE"},
    ],
    "faults": [
        {"car_id": 201, "component": "SERVICE BRAKES", "brand": "Toyota"},
        {"car_id": 201, "component": "ENGINE", "brand": "Toyota"},
        {"car_id": 102, "component": "ELECTRICAL SYSTEM", "brand": "Honda"},
        {"car_id": 201, "component": "ENGINE", "brand": "Toyota"},
    ],
    "predictions": [
        {"component": "SERVICE BRAKES", "moving_avg": 4.2},
        {"component": "ENGINE", "moving_avg": 3.7},
        {"component": "ELECTRICAL SYSTEM", "moving_avg": 3.3},
    ],
    "users": {
        "1": {"username": "admin", "status": "ACTIVE", "permissions": ["LOAD", "PREDICT"]},
        "2": {"username": "manager", "status": "ACTIVE", "permissions": ["REGISTER", "STATUS", "PREDICT"]},
        "3": {"username": "mechanic", "status": "ACTIVE", "permissions": ["FAULT", "INSPECT"]},
        "4": {"username": "old_mechanic", "status": "INACTIVE", "permissions": ["FAULT", "INSPECT"]},
    },
    "repeat_limit": 3,
    "alerts": [],
}


def load_state():
    if STATE_PATH.exists():
        return json.loads(STATE_PATH.read_text(encoding="utf-8"))
    return json.loads(json.dumps(SEED))


def save_state(state):
    STATE_PATH.parent.mkdir(parents=True, exist_ok=True)
    STATE_PATH.write_text(json.dumps(state, indent=2), encoding="utf-8")


@app.get("/")
def home():
    return send_from_directory(ROOT, "index.html")


@app.get("/api/health")
def health():
    return jsonify({"ok": True, "mode": "sample-data"})


@app.post("/api/ask")
def ask_api():
    q = (request.json or {}).get("q") or request.form.get("q", "")
    q = q.lower()
    state = load_state()
    brands = {c["brand"] for c in state["cars"]}
    brand = next((b for b in brands if b.lower() in q), None)

    if "league" in q or "win" in q:
        return jsonify({"msg": "I don't have that data."})

    if "predict" in q or "next month" in q:
        rows = sorted(state["predictions"], key=lambda r: r["moving_avg"], reverse=True)[:3]
        return jsonify({"msg": "\n".join(f"{r['component']}: {r['moving_avg']}" for r in rows)})

    if "common" in q or "component" in q or "fault" in q:
        counts = {}
        for f in state["faults"]:
            if brand and f.get("brand") != brand:
                continue
            c = f.get("component")
            if not c:
                continue
            counts[c] = counts.get(c, 0) + 1
        rows = sorted(counts.items(), key=lambda x: x[1], reverse=True)[:3]
        return jsonify({"msg": "\n".join(f"{a}: {b}" for a, b in rows) or "I don't have that data."})

    return jsonify({"msg": "I don't have that data."})


@app.post("/api/fault")
def fault_api():
    data = request.json or request.form
    try:
        user_id = str(data.get("user"))
        car_id = int(data.get("car"))
        part = str(data.get("part", "")).upper()
        desc = str(data.get("desc", ""))
        sev = str(data.get("sev", "")).upper()
    except (TypeError, ValueError):
        return jsonify({"ok": False, "msg": "Invalid input"}), 400

    state = load_state()
    user = state["users"].get(user_id)
    if not user:
        return jsonify({"ok": False, "msg": "Unknown user."}), 400
    if user["status"] != "ACTIVE":
        return jsonify({"ok": False, "msg": "Your account is inactive. Contact the admin."}), 403
    if "FAULT" not in user["permissions"]:
        return jsonify({"ok": False, "msg": f"{user['username']} is not allowed to FAULT"}), 403
    if sev not in {"MINOR", "MAJOR", "CRITICAL"}:
        return jsonify({"ok": False, "msg": "Severity must be MINOR, MAJOR or CRITICAL."}), 400

    car = next((c for c in state["cars"] if c["car_id"] == car_id), None)
    if not car:
        return jsonify({"ok": False, "msg": "Car not found."}), 404

    state["faults"].append({"car_id": car_id, "component": part, "brand": car["brand"], "desc": desc, "severity": sev})
    if car["status"] != "IN_REPAIR":
        car["status"] = "IN_REPAIR"
    count = sum(1 for f in state["faults"] if f["car_id"] == car_id)
    alert = False
    if count >= state["repeat_limit"]:
        state["alerts"].append({"car_id": car_id, "message": f"CRITICAL: car has {count} faults"})
        alert = True
    save_state(state)
    return jsonify({"ok": True, "msg": "Fault saved" + (" — alert raised" if alert else "")})


@app.get("/<path:path>")
def static_proxy(path):
    return send_from_directory(ROOT, path)


if __name__ == "__main__":
    app.run(host="127.0.0.1", port=5000, debug=False)
