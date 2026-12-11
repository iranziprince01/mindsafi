SET SERVEROUTPUT ON
-- Step 4
SELECT table_name, constraint_type, COUNT(*) FROM user_constraints GROUP BY table_name, constraint_type ORDER BY 1,2;
-- Step 5
EXEC pkg_app.load_data(1);
SELECT reason, COUNT(*) FROM load_rejects GROUP BY reason;
EXEC pkg_app.predict(2);
-- Step 6 (on Mon-Fri the first line shows the weekday rule, ORA-20050)
EXEC pkg_app.register_car(2, 9500, 'Corolla', 'Toyota', 2020);
-- Then in 08_upgrade.sql set c_weekday_rule to FALSE, run the pkg_rules block, and continue
EXEC pkg_app.register_car(2, 9500, 'Corolla', 'Toyota', 2020);
EXEC pkg_app.register_car(2, 9500, 'Corolla', 'Toyota', 2020);
EXEC pkg_app.register_car(2, 9501, 'Corolla', 'Toyota', 2099);
-- Step 7
EXEC pkg_app.inspect(4, 9500, 'PASS', 'test');
EXEC pkg_app.register_car(3, 9502, 'Civic', 'Honda', 2020);
-- Step 8
EXEC pkg_app.record_fault(3, 9500, 'Service brakes', 'Brake noise', 'MAJOR');
EXEC pkg_app.record_fault(3, 9500, 'Engine', 'Overheating', 'CRITICAL');
EXEC pkg_app.record_fault(3, 9500, 'Electrical system', 'Battery drain', 'MINOR');
SELECT status FROM car WHERE car_id = 9500;
SELECT * FROM fault_alerts;
EXEC pkg_app.set_status(2, 9500, 'ACTIVE');
EXEC pkg_app.inspect(3, 9500, 'PASS', 'Repairs checked');
EXEC pkg_app.set_status(2, 9500, 'ACTIVE');
COMMIT;
-- Step 9
SELECT username who, action, table_name, status, message what, TO_CHAR(action_date,'YYYY-MM-DD HH24:MI:SS') happened FROM audit_log ORDER BY audit_id;
SELECT * FROM status_history WHERE car_id = 9500;
-- Step 11
SELECT * FROM v_ai_predictions ORDER BY moving_avg DESC FETCH FIRST 5 ROWS ONLY;
-- Step 14: set c_repeat_limit to 2, run the pkg_rules block, then:
EXEC pkg_app.register_car(2, 9600, 'Pajero', 'Mitsubishi', 2019);
EXEC pkg_app.record_fault(3, 9600, 'Engine', 'First fault', 'MINOR');
EXEC pkg_app.record_fault(3, 9600, 'Engine', 'Second fault', 'MINOR');
SELECT * FROM fault_alerts WHERE car_id = 9600;
