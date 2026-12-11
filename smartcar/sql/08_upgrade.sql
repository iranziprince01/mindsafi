-- Run once, as the project user (shumbusho), AFTER the Phase V, VI and VII scripts. Folder C:\car_data must exist.
CREATE OR REPLACE DIRECTORY car_data AS 'C:\car_data';

-- 1. New tables and columns (INVISIBLE keeps your old INSERT ... VALUES statements working)
ALTER TABLE car ADD (source VARCHAR2(10) INVISIBLE DEFAULT 'DEALER' NOT NULL, vin VARCHAR2(17) INVISIBLE CONSTRAINT uq_car_vin UNIQUE);
ALTER TABLE fault_report ADD (component VARCHAR2(100) INVISIBLE, source_ref VARCHAR2(20) INVISIBLE CONSTRAINT uq_fault_ref UNIQUE);
CREATE SEQUENCE car_seq START WITH 100000;
CREATE SEQUENCE fault_seq START WITH 100000;
CREATE SEQUENCE insp_seq START WITH 100000;
CREATE TABLE roles (role_id NUMBER CONSTRAINT pk_roles PRIMARY KEY, name VARCHAR2(20) NOT NULL UNIQUE);
CREATE TABLE role_permissions (role_id NUMBER REFERENCES roles, permission VARCHAR2(30), CONSTRAINT pk_perm PRIMARY KEY (role_id, permission));
CREATE TABLE app_users (user_id NUMBER PRIMARY KEY, username VARCHAR2(40) NOT NULL UNIQUE, password_hash VARCHAR2(64) NOT NULL,
  role_id NUMBER NOT NULL REFERENCES roles, mechanic_id NUMBER REFERENCES mechanic,
  status VARCHAR2(10) NOT NULL CHECK (status IN ('ACTIVE','INACTIVE')));
CREATE TABLE fault_alerts (alert_id NUMBER GENERATED ALWAYS AS IDENTITY PRIMARY KEY, car_id NUMBER NOT NULL REFERENCES car,
  message VARCHAR2(200), created_at DATE DEFAULT SYSDATE);
CREATE TABLE fault_predictions (prediction_id NUMBER GENERATED ALWAYS AS IDENTITY PRIMARY KEY, component VARCHAR2(100) NOT NULL,
  moving_avg NUMBER, regression NUMBER, created_on DATE);
CREATE TABLE load_rejects (reject_id NUMBER GENERATED ALWAYS AS IDENTITY PRIMARY KEY, source_ref VARCHAR2(100), reason VARCHAR2(30));
CREATE TABLE stg_complaints (ref VARCHAR2(100), brand VARCHAR2(50), model VARCHAR2(50), yr VARCHAR2(20), vin VARCHAR2(100),
  faildate VARCHAR2(20), component VARCHAR2(100), crash VARCHAR2(5), fire VARCHAR2(5), descr VARCHAR2(800))
ORGANIZATION EXTERNAL (TYPE ORACLE_LOADER DEFAULT DIRECTORY car_data
  ACCESS PARAMETERS (RECORDS DELIMITED BY 0x'0A' CHARACTERSET AL32UTF8 NOBADFILE NOLOGFILE
    FIELDS TERMINATED BY '|' MISSING FIELD VALUES ARE NULL
    (ref, brand, model, yr, vin, faildate, component, crash, fire, descr CHAR(800)))
  LOCATION ('complaints.txt')) REJECT LIMIT UNLIMITED;
INSERT INTO roles VALUES (1,'ADMIN'); INSERT INTO roles VALUES (2,'MANAGER'); INSERT INTO roles VALUES (3,'MECHANIC');
INSERT INTO role_permissions VALUES (1,'LOAD'); INSERT INTO role_permissions VALUES (1,'PREDICT');
INSERT INTO role_permissions VALUES (2,'REGISTER'); INSERT INTO role_permissions VALUES (2,'STATUS'); INSERT INTO role_permissions VALUES (2,'PREDICT');
INSERT INTO role_permissions VALUES (3,'FAULT'); INSERT INTO role_permissions VALUES (3,'INSPECT');
INSERT INTO app_users VALUES (1,'admin',STANDARD_HASH('<demo-password>','SHA256'),1,NULL,'ACTIVE');
INSERT INTO app_users VALUES (2,'manager',STANDARD_HASH('<demo-password>','SHA256'),2,NULL,'ACTIVE');
INSERT INTO app_users VALUES (3,'mechanic',STANDARD_HASH('<demo-password>','SHA256'),3,1,'ACTIVE');
INSERT INTO app_users VALUES (4,'old_mechanic',STANDARD_HASH('<demo-password>','SHA256'),3,2,'INACTIVE');
COMMIT;

-- 2. Rules that can be changed live
CREATE OR REPLACE PACKAGE pkg_rules AS
  c_weekday_rule CONSTANT BOOLEAN := TRUE;  -- Phase VII restriction on/off
  c_repeat_limit CONSTANT NUMBER := 3;      -- faults before a car is flagged
END;
/

-- 3. Fixes to Phase VII: blocked attempts were rolled back, and ORA_SYSEVENT is empty in DML triggers
CREATE OR REPLACE PROCEDURE log_blocked (p_action VARCHAR2, p_table VARCHAR2, p_message VARCHAR2) IS
  PRAGMA AUTONOMOUS_TRANSACTION; -- stays saved when the blocked statement is rolled back
BEGIN
  INSERT INTO audit_log (username, action, table_name, action_date, status, message)
  VALUES (NVL(SYS_CONTEXT('USERENV','CLIENT_IDENTIFIER'),USER), p_action, p_table, SYSDATE, 'BLOCKED', p_message);
  COMMIT;
END;
/
CREATE OR REPLACE PROCEDURE log_audit (p_action VARCHAR2, p_table VARCHAR2, p_status VARCHAR2, p_message VARCHAR2) IS
BEGIN
  IF p_status = 'BLOCKED' THEN log_blocked(p_action, p_table, p_message);
  ELSE
    INSERT INTO audit_log (username, action, table_name, action_date, status, message)
    VALUES (NVL(SYS_CONTEXT('USERENV','CLIENT_IDENTIFIER'),USER), p_action, p_table, SYSDATE, p_status, p_message);
  END IF;
END;
/
CREATE OR REPLACE TRIGGER trg_car_restriction BEFORE INSERT OR UPDATE OR DELETE ON car FOR EACH ROW
WHEN (NVL(NEW.source, OLD.source) = 'DEALER')
DECLARE v_act VARCHAR2(10) := CASE WHEN INSERTING THEN 'INSERT' WHEN UPDATING THEN 'UPDATE' ELSE 'DELETE' END;
BEGIN
  IF pkg_rules.c_weekday_rule AND NOT is_operation_allowed THEN
    log_audit(v_act,'CAR','BLOCKED','Weekday or holiday restriction');
    RAISE_APPLICATION_ERROR(-20050,'DML blocked: weekdays and public holidays are restricted');
  END IF;
  log_audit(v_act,'CAR','SUCCESS','Car '||NVL(:NEW.car_id,:OLD.car_id)||': '||:OLD.status||' -> '||:NEW.status);
END;
/
CREATE OR REPLACE TRIGGER trg_dml_restriction_compound FOR INSERT OR UPDATE OR DELETE ON inspection COMPOUND TRIGGER
  BEFORE EACH ROW IS
  BEGIN
    IF pkg_rules.c_weekday_rule AND NOT is_operation_allowed THEN
      log_audit(CASE WHEN INSERTING THEN 'INSERT' WHEN UPDATING THEN 'UPDATE' ELSE 'DELETE' END,'INSPECTION','BLOCKED','Restricted day');
      RAISE_APPLICATION_ERROR(-20051,'DML blocked by business rule');
    END IF;
  END BEFORE EACH ROW;
  AFTER STATEMENT IS
  BEGIN
    log_audit(CASE WHEN INSERTING THEN 'INSERT' WHEN UPDATING THEN 'UPDATE' ELSE 'DELETE' END,'INSPECTION','SUCCESS','Done');
  END AFTER STATEMENT;
END;
/

-- 4. New triggers: a new fault sends the car to repair; repeated faults raise an alert
CREATE OR REPLACE TRIGGER trg_fault_status AFTER INSERT ON fault_report FOR EACH ROW WHEN (NEW.source_ref IS NULL)
DECLARE v_old car.status%TYPE;
BEGIN
  SELECT status INTO v_old FROM car WHERE car_id = :NEW.car_id;
  IF v_old <> 'IN_REPAIR' THEN
    UPDATE car SET status = 'IN_REPAIR' WHERE car_id = :NEW.car_id;
    INSERT INTO status_history VALUES (status_history_seq.NEXTVAL, :NEW.car_id, v_old, 'IN_REPAIR', SYSDATE);
  END IF;
END;
/
CREATE OR REPLACE TRIGGER trg_fault_repeat FOR INSERT ON fault_report WHEN (NEW.source_ref IS NULL) COMPOUND TRIGGER
  TYPE t_ids IS TABLE OF NUMBER; ids t_ids := t_ids();
  AFTER EACH ROW IS BEGIN ids.EXTEND; ids(ids.COUNT) := :NEW.car_id; END AFTER EACH ROW;
  AFTER STATEMENT IS n NUMBER; -- counting here avoids the mutating-table error
  BEGIN
    FOR i IN 1..ids.COUNT LOOP
      SELECT COUNT(*) INTO n FROM fault_report WHERE car_id = ids(i);
      IF n >= pkg_rules.c_repeat_limit THEN
        INSERT INTO fault_alerts (car_id, message) VALUES (ids(i), 'CRITICAL: car has '||n||' faults');
      END IF;
    END LOOP;
  END AFTER STATEMENT;
END;
/

-- 5. Application package: every action checks access first and raises a clear error
CREATE OR REPLACE PACKAGE pkg_app AS
  PROCEDURE check_access(p_user NUMBER, p_perm VARCHAR2);
  PROCEDURE register_car(p_user NUMBER, p_id NUMBER, p_model VARCHAR2, p_brand VARCHAR2, p_year NUMBER);
  PROCEDURE record_fault(p_user NUMBER, p_car NUMBER, p_component VARCHAR2, p_desc VARCHAR2, p_severity VARCHAR2);
  PROCEDURE inspect(p_user NUMBER, p_car NUMBER, p_result VARCHAR2, p_notes VARCHAR2);
  PROCEDURE set_status(p_user NUMBER, p_car NUMBER, p_status VARCHAR2);
  PROCEDURE load_data(p_user NUMBER);
  PROCEDURE predict(p_user NUMBER);
END;
/
CREATE OR REPLACE PACKAGE BODY pkg_app AS
  PROCEDURE check_access(p_user NUMBER, p_perm VARCHAR2) IS
    u app_users%ROWTYPE; n NUMBER;
  BEGIN
    SELECT * INTO u FROM app_users WHERE user_id = p_user;
    IF u.status <> 'ACTIVE' THEN RAISE_APPLICATION_ERROR(-20001,'Your account is inactive. Contact the admin.'); END IF;
    SELECT COUNT(*) INTO n FROM role_permissions WHERE role_id = u.role_id AND permission = p_perm;
    IF n = 0 THEN RAISE_APPLICATION_ERROR(-20002, u.username||' is not allowed to '||p_perm); END IF;
    DBMS_SESSION.SET_IDENTIFIER(u.username); -- recorded as "who" in audit_log
  END;
  PROCEDURE register_car(p_user NUMBER, p_id NUMBER, p_model VARCHAR2, p_brand VARCHAR2, p_year NUMBER) IS
  BEGIN
    check_access(p_user,'REGISTER');
    IF p_year > EXTRACT(YEAR FROM SYSDATE) THEN RAISE_APPLICATION_ERROR(-20010,'Year cannot be in the future (R1)'); END IF;
    INSERT INTO car VALUES (p_id, p_model, p_brand, p_year, 'ACTIVE', SYSDATE);
  EXCEPTION WHEN DUP_VAL_ON_INDEX THEN RAISE_APPLICATION_ERROR(-20011,'Car ID already exists (R2)');
  END;
  PROCEDURE record_fault(p_user NUMBER, p_car NUMBER, p_component VARCHAR2, p_desc VARCHAR2, p_severity VARCHAR2) IS
  BEGIN
    check_access(p_user,'FAULT');
    INSERT INTO fault_report (fault_id, car_id, fault_desc, severity, date_reported, component)
    VALUES (fault_seq.NEXTVAL, p_car, p_desc, p_severity, SYSDATE, UPPER(p_component));
  END;
  PROCEDURE inspect(p_user NUMBER, p_car NUMBER, p_result VARCHAR2, p_notes VARCHAR2) IS
    v_mech app_users.mechanic_id%TYPE;
  BEGIN
    check_access(p_user,'INSPECT');
    SELECT mechanic_id INTO v_mech FROM app_users WHERE user_id = p_user;
    INSERT INTO inspection VALUES (insp_seq.NEXTVAL, p_car, v_mech, SYSDATE, p_notes, p_result);
    DBMS_OUTPUT.PUT_LINE('Check these parts first (prediction):');
    FOR x IN (SELECT component FROM fault_predictions WHERE created_on = (SELECT MAX(created_on) FROM fault_predictions)
              ORDER BY moving_avg DESC FETCH FIRST 3 ROWS ONLY) LOOP
      DBMS_OUTPUT.PUT_LINE(' - '||x.component);
    END LOOP;
  END;
  PROCEDURE set_status(p_user NUMBER, p_car NUMBER, p_status VARCHAR2) IS
    v_old car.status%TYPE; v_last inspection.result%TYPE;
  BEGIN
    check_access(p_user,'STATUS');
    SELECT status INTO v_old FROM car WHERE car_id = p_car FOR UPDATE;
    IF p_status = 'ACTIVE' THEN
      SELECT MAX(result) KEEP (DENSE_RANK LAST ORDER BY inspection_date, inspection_id) INTO v_last FROM inspection WHERE car_id = p_car;
      IF NVL(v_last,'NONE') <> 'PASS' THEN RAISE_APPLICATION_ERROR(-20012,'Latest inspection must be PASS (R3)'); END IF;
    END IF;
    UPDATE car SET status = p_status WHERE car_id = p_car;
    INSERT INTO status_history VALUES (status_history_seq.NEXTVAL, p_car, v_old, p_status, SYSDATE);
  END;
  PROCEDURE load_data(p_user NUMBER) IS
    TYPE t_rows IS TABLE OF stg_complaints%ROWTYPE;
    TYPE t_txt IS TABLE OF VARCHAR2(100);
    CURSOR c IS SELECT * FROM stg_complaints;
    v t_rows; good t_rows; bad_ref t_txt; bad_why t_txt; why VARCHAR2(30); d DATE;
    n_read NUMBER := 0; n_ok NUMBER := 0; n_bad NUMBER := 0;
    bulk_err EXCEPTION; PRAGMA EXCEPTION_INIT(bulk_err,-24381);
    PROCEDURE reject(p_ref VARCHAR2, p_why VARCHAR2) IS
    BEGIN
      bad_ref.EXTEND; bad_why.EXTEND; bad_ref(bad_ref.COUNT) := p_ref; bad_why(bad_why.COUNT) := p_why;
    END;
  BEGIN
    check_access(p_user,'LOAD');
    OPEN c;
    LOOP
      FETCH c BULK COLLECT INTO v LIMIT 1000;
      EXIT WHEN v.COUNT = 0;
      good := t_rows(); bad_ref := t_txt(); bad_why := t_txt();
      FOR i IN 1..v.COUNT LOOP
        why := CASE
          WHEN v(i).vin IS NULL OR LENGTH(v(i).vin) > 17 THEN 'BAD_VIN'
          WHEN v(i).brand IS NULL OR v(i).model IS NULL THEN 'MISSING_MODEL'
          WHEN NOT REGEXP_LIKE(NVL(v(i).yr,'x'),'^(19[89][0-9]|20[0-2][0-9])$') THEN 'BAD_YEAR'
          WHEN v(i).component IS NULL THEN 'MISSING_COMPONENT'
          WHEN v(i).descr IS NULL THEN 'MISSING_DESCRIPTION'
        END;
        BEGIN d := TO_DATE(v(i).faildate,'FXYYYYMMDD');
        EXCEPTION WHEN OTHERS THEN why := NVL(why,'BAD_DATE');
        END;
        IF why IS NULL THEN good.EXTEND; good(good.COUNT) := v(i); ELSE reject(v(i).ref, why); END IF;
      END LOOP;
      FORALL i IN 1..good.COUNT
        MERGE INTO car x USING (SELECT good(i).vin vin FROM dual) s ON (x.vin = s.vin)
        WHEN NOT MATCHED THEN INSERT (car_id, model, brand, year, status, date_registered, source, vin)
        VALUES (car_seq.NEXTVAL, good(i).model, good(i).brand, TO_NUMBER(good(i).yr), 'ACTIVE', SYSDATE, 'NHTSA', good(i).vin);
      BEGIN
        FORALL i IN 1..good.COUNT SAVE EXCEPTIONS
          INSERT INTO fault_report (fault_id, car_id, fault_desc, severity, date_reported, component, source_ref)
          SELECT fault_seq.NEXTVAL, car_id, SUBSTRB(good(i).descr,1,200),
                 CASE WHEN good(i).crash = 'Y' OR good(i).fire = 'Y' THEN 'CRITICAL' ELSE 'MAJOR' END,
                 TO_DATE(good(i).faildate,'YYYYMMDD'), REGEXP_SUBSTR(good(i).component,'^[^:]+'), good(i).ref
          FROM car WHERE vin = good(i).vin;
        n_ok := n_ok + SQL%ROWCOUNT;
      EXCEPTION WHEN bulk_err THEN
        n_ok := n_ok + SQL%ROWCOUNT;
        FOR j IN 1..SQL%BULK_EXCEPTIONS.COUNT LOOP
          reject(good(SQL%BULK_EXCEPTIONS(j).error_index).ref,
                 CASE SQL%BULK_EXCEPTIONS(j).error_code WHEN 1 THEN 'DUPLICATE_ROW' ELSE 'DB_ERROR' END);
        END LOOP;
      END;
      FORALL i IN 1..bad_ref.COUNT INSERT INTO load_rejects (source_ref, reason) VALUES (bad_ref(i), bad_why(i));
      n_read := n_read + v.COUNT; n_bad := n_bad + bad_ref.COUNT;
      COMMIT;
    END LOOP;
    CLOSE c;
    DBMS_OUTPUT.PUT_LINE('Read '||n_read||' | loaded '||n_ok||' | rejected '||n_bad);
  END;
  PROCEDURE predict(p_user NUMBER) IS v_last DATE; v_now DATE := SYSDATE;
  BEGIN
    check_access(p_user,'PREDICT');
    SELECT TRUNC(MAX(date_reported),'MM') INTO v_last FROM fault_report WHERE source_ref IS NOT NULL;
    INSERT INTO fault_predictions (component, moving_avg, regression, created_on)
    WITH months AS (SELECT LEVEL x, ADD_MONTHS(v_last, LEVEL-13) m FROM dual CONNECT BY LEVEL <= 12),
         parts AS (SELECT DISTINCT component FROM fault_report WHERE source_ref IS NOT NULL),
         counts AS (SELECT p.component, mo.x, COUNT(f.fault_id) y FROM parts p CROSS JOIN months mo
                    LEFT JOIN fault_report f ON f.component = p.component AND TRUNC(f.date_reported,'MM') = mo.m
                    GROUP BY p.component, mo.x)
    SELECT component, ROUND(AVG(CASE WHEN x >= 10 THEN y END),1),
           ROUND(GREATEST(REGR_INTERCEPT(y,x) + REGR_SLOPE(y,x)*13, 0),1), v_now
    FROM counts GROUP BY component;
    COMMIT;
  END;
END;
/

-- 6. Views, and a read-only user for the Ask feature
CREATE OR REPLACE VIEW v_ai_faults AS
  SELECT c.brand, c.model, c.year, f.component, f.severity, f.date_reported FROM fault_report f JOIN car c ON c.car_id = f.car_id;
CREATE OR REPLACE VIEW v_ai_predictions AS
  SELECT component, moving_avg, regression FROM fault_predictions WHERE created_on = (SELECT MAX(created_on) FROM fault_predictions);
CREATE USER ai_reader IDENTIFIED BY "<set-at-deploy-time>";
GRANT CREATE SESSION TO ai_reader;
GRANT SELECT ON v_ai_faults TO ai_reader;
GRANT SELECT ON v_ai_predictions TO ai_reader;
