/**
 * Demo dataset derived from Phase V inserts, DEMO_GUIDE scenarios,
 * BI KPIs, and NHTSA-style complaint patterns (sample data — not live Oracle).
 */
window.SmartcarData = (() => {
  const STORAGE_KEY = "smartcar-demo-v1";

  const seed = {
    cars: [
      { car_id: 101, model: "Corolla", brand: "Toyota", year: 2018, status: "ACTIVE", date_registered: "2024-01-05", source: "DEALER", vin: "JTDBR32E7" },
      { car_id: 102, model: "Civic", brand: "Honda", year: 2020, status: "IN_REPAIR", date_registered: "2024-01-12", source: "DEALER", vin: "2HGFC2F59" },
      { car_id: 103, model: "Pajero", brand: "Mitsubishi", year: 1985, status: "DISABLED", date_registered: "2024-02-01", source: "DEALER", vin: "JMYLRV9W5" },
      { car_id: 104, model: "Model S", brand: "Tesla", year: 2021, status: "ACTIVE", date_registered: "2024-02-14", source: "DEALER", vin: "5YJSA1E26" },
      { car_id: 105, model: "A4", brand: "Audi", year: 2019, status: "IN_REPAIR", date_registered: null, source: "DEALER", vin: "WAUENAF48" },
      { car_id: 201, model: "Camry", brand: "Toyota", year: 2017, status: "ACTIVE", date_registered: "2024-03-02", source: "NHTSA", vin: "4T1BF1FK5" },
      { car_id: 202, model: "F-150", brand: "Ford", year: 2016, status: "ACTIVE", date_registered: "2024-03-03", source: "NHTSA", vin: "1FTEW1EP5" },
      { car_id: 203, model: "Silverado", brand: "Chevrolet", year: 2015, status: "IN_REPAIR", date_registered: "2024-03-04", source: "NHTSA", vin: "1GCVKREC5" },
      { car_id: 204, model: "Outback", brand: "Subaru", year: 2019, status: "ACTIVE", date_registered: "2024-03-05", source: "NHTSA", vin: "4S4BSANC5" },
      { car_id: 205, model: "Altima", brand: "Nissan", year: 2018, status: "ACTIVE", date_registered: "2024-03-06", source: "NHTSA", vin: "1N4AL3AP5" },
    ],
    mechanics: [
      { mechanic_id: 1, name: "John Mukasa", specialization: "Engine" },
      { mechanic_id: 2, name: "Alice Karemera", specialization: "Electrical" },
      { mechanic_id: 3, name: "Samuel Mugenzi", specialization: "Bodywork" },
      { mechanic_id: 4, name: "Fiona Uwase", specialization: "Diagnostics" },
      { mechanic_id: 5, name: "Patrick Nshuti", specialization: null },
    ],
    inspections: [
      { inspection_id: 1001, car_id: 101, mechanic_id: 1, inspection_date: "2024-01-10", notes: "Routine engine check", result: "PASS" },
      { inspection_id: 1002, car_id: 102, mechanic_id: 2, inspection_date: "2024-02-15", notes: "Electrical diagnostics", result: "FAIL" },
      { inspection_id: 1003, car_id: 103, mechanic_id: 3, inspection_date: "2024-03-05", notes: null, result: "FAIL" },
      { inspection_id: 1004, car_id: 104, mechanic_id: 4, inspection_date: "2024-03-20", notes: "Full scan – no issues found", result: "PASS" },
      { inspection_id: 1005, car_id: 105, mechanic_id: 5, inspection_date: "2025-01-10", notes: "Pre-scheduled annual inspection", result: "PASS" },
      { inspection_id: 1006, car_id: 201, mechanic_id: 1, inspection_date: "2024-04-02", notes: "Brake and engine review", result: "PASS" },
      { inspection_id: 1007, car_id: 203, mechanic_id: 2, inspection_date: "2024-04-08", notes: "Airbag wiring concern", result: "FAIL" },
      { inspection_id: 1008, car_id: 204, mechanic_id: 4, inspection_date: "2024-05-01", notes: "Diagnostics clear", result: "PASS" },
    ],
    faults: [
      { fault_id: 5001, car_id: 102, fault_desc: "Alternator failure", severity: "MAJOR", date_reported: "2024-02-16", component: "ELECTRICAL SYSTEM", source_ref: null },
      { fault_id: 5002, car_id: 103, fault_desc: "Front bumper dent", severity: "MINOR", date_reported: "2024-03-06", component: "STRUCTURE", source_ref: null },
      { fault_id: 5003, car_id: 104, fault_desc: "Brake system malfunction", severity: "CRITICAL", date_reported: "2024-03-21", component: "SERVICE BRAKES", source_ref: null },
      { fault_id: 5004, car_id: 105, fault_desc: "Battery voltage irregularities detected overnight", severity: "MAJOR", date_reported: "2024-03-22", component: "ELECTRICAL SYSTEM", source_ref: null },
      { fault_id: 5005, car_id: 101, fault_desc: "Oil leak under engine bay", severity: "MINOR", date_reported: "2024-01-18", component: "ENGINE", source_ref: null },
      { fault_id: 6001, car_id: 201, fault_desc: "Brake pedal soft after highway stop", severity: "MAJOR", date_reported: "2023-11-12", component: "SERVICE BRAKES", source_ref: "NHTSA-1001" },
      { fault_id: 6002, car_id: 201, fault_desc: "Engine stalls at idle", severity: "MAJOR", date_reported: "2023-12-02", component: "ENGINE", source_ref: "NHTSA-1002" },
      { fault_id: 6003, car_id: 202, fault_desc: "Airbag light intermittent", severity: "CRITICAL", date_reported: "2024-01-09", component: "AIR BAGS", source_ref: "NHTSA-1003" },
      { fault_id: 6004, car_id: 203, fault_desc: "Steering vibration above 60 mph", severity: "MAJOR", date_reported: "2024-01-20", component: "STEERING", source_ref: "NHTSA-1004" },
      { fault_id: 6005, car_id: 204, fault_desc: "Fuel smell after fill-up", severity: "CRITICAL", date_reported: "2024-02-03", component: "FUEL SYSTEM", source_ref: "NHTSA-1005" },
      { fault_id: 6006, car_id: 205, fault_desc: "Transmission hesitation", severity: "MAJOR", date_reported: "2024-02-18", component: "POWER TRAIN", source_ref: "NHTSA-1006" },
      { fault_id: 6007, car_id: 202, fault_desc: "Electrical short near console", severity: "MAJOR", date_reported: "2024-03-01", component: "ELECTRICAL SYSTEM", source_ref: "NHTSA-1007" },
      { fault_id: 6008, car_id: 203, fault_desc: "Service brakes grinding", severity: "CRITICAL", date_reported: "2024-03-11", component: "SERVICE BRAKES", source_ref: "NHTSA-1008" },
      { fault_id: 6009, car_id: 201, fault_desc: "Engine overheating on incline", severity: "CRITICAL", date_reported: "2024-04-04", component: "ENGINE", source_ref: "NHTSA-1009" },
      { fault_id: 6010, car_id: 205, fault_desc: "Electrical system battery drain", severity: "MAJOR", date_reported: "2024-04-15", component: "ELECTRICAL SYSTEM", source_ref: "NHTSA-1010" },
    ],
    status_history: [
      { history_id: 7001, car_id: 102, old_status: "ACTIVE", new_status: "IN_REPAIR", change_date: "2024-02-16" },
      { history_id: 7002, car_id: 103, old_status: "IN_REPAIR", new_status: "DISABLED", change_date: "2024-03-07" },
      { history_id: 7003, car_id: 104, old_status: "ACTIVE", new_status: "ACTIVE", change_date: "2024-03-20" },
      { history_id: 7004, car_id: 105, old_status: "IN_REPAIR", new_status: "ACTIVE", change_date: "2024-03-25" },
      { history_id: 7005, car_id: 101, old_status: "ACTIVE", new_status: "IN_REPAIR", change_date: "2024-01-18" },
      { history_id: 7006, car_id: 101, old_status: "IN_REPAIR", new_status: "ACTIVE", change_date: "2024-01-22" },
      { history_id: 7007, car_id: 203, old_status: "ACTIVE", new_status: "IN_REPAIR", change_date: "2024-03-11" },
    ],
    alerts: [
      { alert_id: 1, car_id: 201, message: "CRITICAL: car has 3 faults", created_at: "2024-04-04" },
    ],
    predictions: [
      { component: "SERVICE BRAKES", moving_avg: 4.2, regression: 4.8 },
      { component: "ENGINE", moving_avg: 3.7, regression: 3.1 },
      { component: "ELECTRICAL SYSTEM", moving_avg: 3.3, regression: 3.9 },
      { component: "AIR BAGS", moving_avg: 2.1, regression: 1.8 },
      { component: "POWER TRAIN", moving_avg: 1.9, regression: 2.2 },
      { component: "FUEL SYSTEM", moving_avg: 1.4, regression: 1.1 },
      { component: "STEERING", moving_avg: 1.2, regression: 1.5 },
    ],
    audit_log: [
      { audit_id: 1, username: "manager", action: "INSERT", table_name: "CAR", status: "SUCCESS", message: "Car 101 registered", action_date: "2024-01-05 09:12:00" },
      { audit_id: 2, username: "mechanic", action: "INSERT", table_name: "FAULT_REPORT", status: "SUCCESS", message: "Fault on car 102", action_date: "2024-02-16 14:03:00" },
      { audit_id: 3, username: "old_mechanic", action: "INSERT", table_name: "INSPECTION", status: "BLOCKED", message: "Account inactive", action_date: "2024-03-01 10:00:00" },
      { audit_id: 4, username: "manager", action: "INSERT", table_name: "CAR", status: "BLOCKED", message: "Weekday or holiday restriction", action_date: "2024-03-04 11:20:00" },
      { audit_id: 5, username: "admin", action: "LOAD", table_name: "STG_COMPLAINTS", status: "SUCCESS", message: "NHTSA batch loaded", action_date: "2024-03-10 16:40:00" },
      { audit_id: 6, username: "mechanic", action: "INSERT", table_name: "FAULT_REPORT", status: "SUCCESS", message: "Fault on car 201", action_date: "2024-04-04 08:55:00" },
      { audit_id: 7, username: "manager", action: "UPDATE", table_name: "CAR", status: "BLOCKED", message: "Latest inspection must be PASS (R3)", action_date: "2024-04-09 13:10:00" },
    ],
    users: [
      { user_id: 1, username: "admin", role: "ADMIN", status: "ACTIVE", permissions: ["LOAD", "PREDICT"] },
      { user_id: 2, username: "manager", role: "MANAGER", status: "ACTIVE", permissions: ["REGISTER", "STATUS", "PREDICT"] },
      { user_id: 3, username: "mechanic", role: "MECHANIC", status: "ACTIVE", permissions: ["FAULT", "INSPECT"], mechanic_id: 1 },
      { user_id: 4, username: "old_mechanic", role: "MECHANIC", status: "INACTIVE", permissions: ["FAULT", "INSPECT"], mechanic_id: 2 },
    ],
    rules: { repeat_limit: 3, weekday_rule: true },
    findings: [
      "Peak month: 2024-03 with elevated complaint volume across electrical and brake components.",
      "Most reported component: SERVICE BRAKES (highest count in sample + NHTSA-style rows).",
      "Highest critical share: Ford and Chevrolet rows show elevated CRITICAL severity from crash/fire mapping.",
    ],
    nextIds: { car: 9600, fault: 7000, inspection: 1100, history: 8000, alert: 2, audit: 8 },
  };

  function clone(v) {
    return JSON.parse(JSON.stringify(v));
  }

  function load() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) return JSON.parse(raw);
    } catch (_) {
      /* ignore */
    }
    return clone(seed);
  }

  function save(state) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  }

  let state = load();

  function reset() {
    state = clone(seed);
    save(state);
    return state;
  }

  function get() {
    return state;
  }

  function carById(id) {
    return state.cars.find((c) => c.car_id === Number(id));
  }

  function userById(id) {
    return state.users.find((u) => u.user_id === Number(id));
  }

  function checkAccess(userId, perm) {
    const u = userById(userId);
    if (!u) throw new Error("Unknown user.");
    if (u.status !== "ACTIVE") throw new Error("Your account is inactive. Contact the admin.");
    if (!u.permissions.includes(perm)) throw new Error(`${u.username} is not allowed to ${perm}`);
    return u;
  }

  function logAudit(username, action, table, status, message) {
    state.audit_log.unshift({
      audit_id: state.nextIds.audit++,
      username,
      action,
      table_name: table,
      status,
      message,
      action_date: new Date().toISOString().slice(0, 19).replace("T", " "),
    });
  }

  function recordFault({ userId, carId, part, desc, severity }) {
    const u = checkAccess(userId, "FAULT");
    const car = carById(carId);
    if (!car) throw new Error("Car not found.");
    const sev = String(severity || "").toUpperCase();
    if (!["MINOR", "MAJOR", "CRITICAL"].includes(sev)) {
      throw new Error("Severity must be MINOR, MAJOR or CRITICAL.");
    }
    const fault = {
      fault_id: state.nextIds.fault++,
      car_id: Number(carId),
      fault_desc: desc,
      severity: sev,
      date_reported: new Date().toISOString().slice(0, 10),
      component: String(part || "").toUpperCase(),
      source_ref: null,
    };
    state.faults.unshift(fault);

    if (car.status !== "IN_REPAIR") {
      const old = car.status;
      car.status = "IN_REPAIR";
      state.status_history.unshift({
        history_id: state.nextIds.history++,
        car_id: car.car_id,
        old_status: old,
        new_status: "IN_REPAIR",
        change_date: new Date().toISOString().slice(0, 10),
      });
    }

    const count = state.faults.filter((f) => f.car_id === car.car_id).length;
    if (count >= state.rules.repeat_limit) {
      state.alerts.unshift({
        alert_id: state.nextIds.alert++,
        car_id: car.car_id,
        message: `CRITICAL: car has ${count} faults`,
        created_at: new Date().toISOString().slice(0, 10),
      });
    }

    logAudit(u.username, "INSERT", "FAULT_REPORT", "SUCCESS", `Fault on car ${car.car_id}`);
    save(state);
    return { message: "Fault saved", fault, alert: count >= state.rules.repeat_limit };
  }

  function ask(question) {
    const q = String(question || "").toLowerCase();
    const brands = [...new Set(state.cars.map((c) => c.brand))];
    const brand = brands.find((b) => q.includes(b.toLowerCase())) || null;

    if (q.includes("league") || q.includes("win")) {
      return "I don't have that data. Ask about common faults, components, or next-month predictions.";
    }

    if (q.includes("predict") || q.includes("next month")) {
      return state.predictions
        .slice()
        .sort((a, b) => b.moving_avg - a.moving_avg)
        .slice(0, 3)
        .map((p) => `${p.component}: ${p.moving_avg}`)
        .join("\n");
    }

    if (q.includes("common") || q.includes("component") || q.includes("fault")) {
      const counts = {};
      for (const f of state.faults) {
        if (!f.component) continue;
        const car = carById(f.car_id);
        if (brand && (!car || car.brand !== brand)) continue;
        counts[f.component] = (counts[f.component] || 0) + 1;
      }
      const rows = Object.entries(counts)
        .sort((a, b) => b[1] - a[1])
        .slice(0, 3);
      return rows.length
        ? rows.map(([c, n]) => `${c}: ${n}`).join("\n")
        : "I don't have that data.";
    }

    return "I don't have that data. Try: “Common faults for Toyota?” or “Predict next month”.";
  }

  function kpis() {
    const totalCars = state.cars.length;
    const underRepair = state.cars.filter((c) => c.status === "IN_REPAIR").length;
    const inspections = state.inspections;
    const passRate = inspections.length
      ? Math.round((inspections.filter((i) => i.result === "PASS").length / inspections.length) * 1000) / 10
      : 0;
    const critical = state.faults.filter((f) => f.severity === "CRITICAL").length;
    const blocked = state.audit_log.filter((a) => a.status === "BLOCKED").length;
    return { totalCars, underRepair, passRate, critical, blocked, totalFaults: state.faults.length, totalInspections: inspections.length };
  }

  function componentCounts() {
    const counts = {};
    for (const f of state.faults) {
      if (!f.component) continue;
      counts[f.component] = (counts[f.component] || 0) + 1;
    }
    return Object.entries(counts)
      .map(([name, n]) => ({ name, n }))
      .sort((a, b) => b.n - a.n);
  }

  function severityCounts() {
    const order = ["CRITICAL", "MAJOR", "MINOR"];
    return order.map((s) => ({ name: s, n: state.faults.filter((f) => f.severity === s).length }));
  }

  function inspectionsPerMechanic() {
    return state.mechanics.map((m) => ({
      name: m.name,
      n: state.inspections.filter((i) => i.mechanic_id === m.mechanic_id).length,
    }));
  }

  function statusDistribution() {
    const keys = ["ACTIVE", "IN_REPAIR", "DISABLED"];
    return keys.map((s) => ({ name: s, n: state.cars.filter((c) => c.status === s).length }));
  }

  const queries = [
    {
      id: "total-cars",
      title: "Total registered cars",
      blurb: "KPI 1 — inventory planning",
      sql: "SELECT COUNT(*) AS total_cars FROM car;",
      run: () => [{ total_cars: state.cars.length }],
    },
    {
      id: "under-repair",
      title: "Cars currently under repair",
      blurb: "KPI 2 — resource allocation",
      sql: "SELECT COUNT(*) AS cars_under_repair\nFROM car\nWHERE status = 'IN_REPAIR';",
      run: () => [{ cars_under_repair: state.cars.filter((c) => c.status === "IN_REPAIR").length }],
    },
    {
      id: "pass-rate",
      title: "Inspection pass rate",
      blurb: "KPI 3 — quality assurance",
      sql: "SELECT ROUND(\n  (SUM(CASE WHEN result = 'PASS' THEN 1 ELSE 0 END) / COUNT(*)) * 100, 2\n) AS pass_rate_percentage\nFROM inspection;",
      run: () => {
        const k = kpis();
        return [{ pass_rate_percentage: k.passRate }];
      },
    },
    {
      id: "critical",
      title: "High severity faults",
      blurb: "KPI 4 — risk management",
      sql: "SELECT COUNT(*) AS high_severity_faults\nFROM fault_report\nWHERE severity = 'CRITICAL';",
      run: () => [{ high_severity_faults: state.faults.filter((f) => f.severity === "CRITICAL").length }],
    },
    {
      id: "mechanic-insp",
      title: "Inspections per mechanic",
      blurb: "KPI 6 — performance evaluation",
      sql: "SELECT mechanic_id, COUNT(*) AS total_inspections\nFROM inspection\nGROUP BY mechanic_id;",
      run: () =>
        state.mechanics.map((m) => ({
          mechanic_id: m.mechanic_id,
          name: m.name,
          total_inspections: state.inspections.filter((i) => i.mechanic_id === m.mechanic_id).length,
        })),
    },
    {
      id: "audit-blocked",
      title: "Audit violations",
      blurb: "KPI 5 — policy compliance",
      sql: "SELECT COUNT(*) AS total_violations\nFROM audit_log\nWHERE status = 'BLOCKED';",
      run: () => [{ total_violations: state.audit_log.filter((a) => a.status === "BLOCKED").length }],
    },
    {
      id: "join-insp",
      title: "Cars with inspections (join)",
      blurb: "Phase V multi-table retrieval",
      sql: "SELECT c.car_id, c.model, c.brand, i.inspection_date, i.result\nFROM car c\nJOIN inspection i ON c.car_id = i.car_id;",
      run: () =>
        state.inspections.map((i) => {
          const c = carById(i.car_id);
          return {
            car_id: i.car_id,
            model: c?.model,
            brand: c?.brand,
            inspection_date: i.inspection_date,
            result: i.result,
          };
        }),
    },
    {
      id: "predictions",
      title: "AI prediction view",
      blurb: "v_ai_predictions — 3-month moving average",
      sql: "SELECT component, moving_avg, regression\nFROM v_ai_predictions\nORDER BY moving_avg DESC\nFETCH FIRST 5 ROWS ONLY;",
      run: () => state.predictions.slice(0, 5),
    },
  ];

  return {
    get,
    reset,
    save: () => save(state),
    recordFault,
    ask,
    kpis,
    componentCounts,
    severityCounts,
    inspectionsPerMechanic,
    statusDistribution,
    queries,
    carById,
    userById,
  };
})();
