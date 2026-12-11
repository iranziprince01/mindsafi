# Smart Car Inventory & Fault Management — HTML console

Web console for the **Smart Car Inventory and Fault Management System** (Oracle / PL/SQL academic project by SHUMBUSHO Benjamin B, AUCA). Primary UI is HTML + CSS + light JavaScript with sample fleet, fault, BI, ask, and SQL explorer surfaces.

## Run locally (static)

```bash
cd smartcar
python3 -m http.server 8765 --bind 127.0.0.1
```

Open `http://127.0.0.1:8765/`.

## Optional Flask API mirror

```bash
cd smartcar
pip install flask
python app/app.py
```

Serves the same HTML and `/api/ask`, `/api/fault` using in-memory sample data. No Oracle DSN or passwords.

## Pages

| Page | Role |
|------|------|
| `index.html` | Brand overview and KPI strip |
| `fleet.html` | Cars, mechanics, inspections |
| `faults.html` | Record faults, alerts, status history |
| `bi.html` | Phase VIII KPIs, charts, audit, findings |
| `ask.html` | Keyword ask (Flask demo steps 12–13) |
| `queries.html` | Analytical SQL explorer |
| `demo.html` | Presentation talk track |

## SQL / docs from the source zip

- `sql/08_upgrade.sql`, `sql/09_demo.sql` — upgrade and demo scripts (credentials redacted)
- `DEMO_GUIDE.md`, `DATA_SOURCE.md` — original setup and NHTSA mapping

## Note on data

Browser state persists in `localStorage` (`smartcar-demo-v1`). Use **Reset sample data** on the Faults page to restore the seed. This console does not connect to a live Oracle PDB.
