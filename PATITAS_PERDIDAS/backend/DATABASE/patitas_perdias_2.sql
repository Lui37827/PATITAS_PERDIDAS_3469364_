USE patitas_perdidas_bd;

-- =========================================================================
-- 1. SEGURIDAD 
-- =========================================================================

ALTER TABLE cliente
    ADD UNIQUE INDEX uq_cliente_correo (correo),
    ADD UNIQUE INDEX uq_cliente_doc (doc),
    ADD COLUMN IF NOT EXISTS password_hash VARCHAR(255) NULL AFTER correo,
    ADD COLUMN IF NOT EXISTS password_salt VARCHAR(255) NULL AFTER password_hash,
    ADD COLUMN IF NOT EXISTS intentos_fallidos TINYINT UNSIGNED NOT NULL DEFAULT 0 AFTER password_salt,
    ADD COLUMN IF NOT EXISTS bloqueado_hasta TIMESTAMP NULL DEFAULT NULL AFTER intentos_fallidos,
    ADD COLUMN IF NOT EXISTS fecha_creacion TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP AFTER fec_na,
    ADD COLUMN IF NOT EXISTS localidad VARCHAR(50) NULL AFTER fec_na,
    ADD COLUMN IF NOT EXISTS fecha_actualizacion TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP AFTER fecha_creacion;

ALTER TABLE empleado
    ADD UNIQUE INDEX uq_empleado_correo (correo),
    ADD UNIQUE INDEX uq_empleado_doc (doc),
    ADD COLUMN IF NOT EXISTS password_hash VARCHAR(255) NULL AFTER correo,
    ADD COLUMN IF NOT EXISTS password_salt VARCHAR(255) NULL AFTER password_hash,
    ADD COLUMN IF NOT EXISTS intentos_fallidos TINYINT UNSIGNED NOT NULL DEFAULT 0 AFTER password_salt,
    ADD COLUMN IF NOT EXISTS bloqueado_hasta TIMESTAMP NULL DEFAULT NULL AFTER intentos_fallidos,
    ADD COLUMN IF NOT EXISTS fecha_creacion TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP AFTER tel,
    ADD COLUMN IF NOT EXISTS fecha_actualizacion TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP AFTER fecha_creacion;

ALTER TABLE fundacion
    ADD UNIQUE INDEX uq_fundacion_nit (nit),
    ADD COLUMN IF NOT EXISTS tipo_fundacion VARCHAR(80) NULL AFTER nom,
    ADD COLUMN IF NOT EXISTS estado VARCHAR(30) NOT NULL DEFAULT 'En revisión' AFTER tipo_fundacion;

DELIMITER $$

DROP TRIGGER IF EXISTS trg_cliente_before_insert$$
CREATE TRIGGER trg_cliente_before_insert
BEFORE INSERT ON cliente
FOR EACH ROW
BEGIN
    IF NEW.password_salt IS NULL THEN
        SET NEW.password_salt = SHA2(CONCAT(UUID(), RAND()), 256);
        SET NEW.password_hash = SHA2(CONCAT(NEW.password_salt, COALESCE(NEW.password_hash, '')), 256);
    END IF;
END$$

DROP TRIGGER IF EXISTS trg_cliente_before_update$$
CREATE TRIGGER trg_cliente_before_update
BEFORE UPDATE ON cliente
FOR EACH ROW
BEGIN
    IF NEW.password_hash IS NOT NULL AND NOT (NEW.password_hash <=> OLD.password_hash) THEN
        IF OLD.password_salt IS NULL
        OR NEW.password_hash <> SHA2(CONCAT(OLD.password_salt, NEW.password_hash), 256) THEN
            SET NEW.password_salt = SHA2(CONCAT(UUID(), RAND()), 256);
            SET NEW.password_hash = SHA2(CONCAT(NEW.password_salt, NEW.password_hash), 256);
        END IF;
    END IF;
END$$

DROP TRIGGER IF EXISTS trg_empleado_before_insert$$
CREATE TRIGGER trg_empleado_before_insert
BEFORE INSERT ON empleado
FOR EACH ROW
BEGIN
    IF NEW.password_salt IS NULL THEN
        SET NEW.password_salt = SHA2(CONCAT(UUID(), RAND()), 256);
        SET NEW.password_hash = SHA2(CONCAT(NEW.password_salt, COALESCE(NEW.password_hash, '')), 256);
    END IF;
END$$

DROP TRIGGER IF EXISTS trg_empleado_before_update$$
CREATE TRIGGER trg_empleado_before_update
BEFORE UPDATE ON empleado
FOR EACH ROW
BEGIN
    IF NEW.password_hash IS NOT NULL AND NOT (NEW.password_hash <=> OLD.password_hash) THEN
        IF OLD.password_salt IS NULL
        OR NEW.password_hash <> SHA2(CONCAT(OLD.password_salt, NEW.password_hash), 256) THEN
            SET NEW.password_salt = SHA2(CONCAT(UUID(), RAND()), 256);
            SET NEW.password_hash = SHA2(CONCAT(NEW.password_salt, NEW.password_hash), 256);
        END IF;
    END IF;
END$$

DROP PROCEDURE IF EXISTS sp_login_cliente$$
CREATE PROCEDURE sp_login_cliente (
    IN p_correo VARCHAR(100),
    IN p_password_plano VARCHAR(255),
    OUT p_estado_login VARCHAR(30),
    OUT p_id_cli SMALLINT
)
BEGIN
    DECLARE v_id SMALLINT DEFAULT NULL;
    DECLARE v_hash VARCHAR(255);
    DECLARE v_salt VARCHAR(255);
    DECLARE v_intentos TINYINT UNSIGNED;
    DECLARE v_bloqueado TIMESTAMP;

    SELECT id_cli, password_hash, password_salt, intentos_fallidos, bloqueado_hasta
    INTO v_id, v_hash, v_salt, v_intentos, v_bloqueado
    FROM cliente
    WHERE correo = p_correo
    LIMIT 1;

    IF v_id IS NULL THEN
        SET p_estado_login = 'CREDENCIALES_INVALIDAS';
        SET p_id_cli = NULL;
    ELSEIF v_bloqueado IS NOT NULL AND v_bloqueado > NOW() THEN
        SET p_estado_login = 'CUENTA_BLOQUEADA';
        SET p_id_cli = v_id;
    ELSEIF SHA2(CONCAT(v_salt, p_password_plano), 256) = v_hash THEN
        UPDATE cliente
        SET intentos_fallidos = 0, bloqueado_hasta = NULL
        WHERE id_cli = v_id;

        SET p_estado_login = 'OK';
        SET p_id_cli = v_id;
    ELSE
        SET v_intentos = v_intentos + 1;
        IF v_intentos >= 3 THEN
            UPDATE cliente
            SET intentos_fallidos = v_intentos,
                bloqueado_hasta = DATE_ADD(NOW(), INTERVAL 15 MINUTE)
            WHERE id_cli = v_id;

            SET p_estado_login = 'CUENTA_BLOQUEADA';
        ELSE
            UPDATE cliente
            SET intentos_fallidos = v_intentos
            WHERE id_cli = v_id;

            SET p_estado_login = 'CREDENCIALES_INVALIDAS';
        END IF;
        SET p_id_cli = NULL;
    END IF;
END$$

DROP PROCEDURE IF EXISTS sp_login_empleado$$
CREATE PROCEDURE sp_login_empleado (
    IN p_correo VARCHAR(100),
    IN p_password_plano VARCHAR(255),
    OUT p_estado_login VARCHAR(30),
    OUT p_id_emp SMALLINT,
    OUT p_rol VARCHAR(20)
)
BEGIN
    DECLARE v_id SMALLINT DEFAULT NULL;
    DECLARE v_rol VARCHAR(20);
    DECLARE v_hash VARCHAR(255);
    DECLARE v_salt VARCHAR(255);
    DECLARE v_intentos TINYINT UNSIGNED;
    DECLARE v_bloqueado TIMESTAMP;

    SELECT id_emp, rol, password_hash, password_salt, intentos_fallidos, bloqueado_hasta
    INTO v_id, v_rol, v_hash, v_salt, v_intentos, v_bloqueado
    FROM empleado
    WHERE correo = p_correo
    LIMIT 1;

    IF v_id IS NULL THEN
        SET p_estado_login = 'CREDENCIALES_INVALIDAS';
        SET p_id_emp = NULL;
        SET p_rol = NULL;
    ELSEIF v_bloqueado IS NOT NULL AND v_bloqueado > NOW() THEN
        SET p_estado_login = 'CUENTA_BLOQUEADA';
        SET p_id_emp = v_id;
        SET p_rol = v_rol;
    ELSEIF SHA2(CONCAT(v_salt, p_password_plano), 256) = v_hash THEN
        UPDATE empleado
        SET intentos_fallidos = 0, bloqueado_hasta = NULL
        WHERE id_emp = v_id;

        SET p_estado_login = 'OK';
        SET p_id_emp = v_id;
        SET p_rol = v_rol;
    ELSE
        SET v_intentos = v_intentos + 1;
        IF v_intentos >= 3 THEN
            UPDATE empleado
            SET intentos_fallidos = v_intentos,
                bloqueado_hasta = DATE_ADD(NOW(), INTERVAL 15 MINUTE)
            WHERE id_emp = v_id;

            SET p_estado_login = 'CUENTA_BLOQUEADA';
        ELSE
            UPDATE empleado
            SET intentos_fallidos = v_intentos
            WHERE id_emp = v_id;

            SET p_estado_login = 'CREDENCIALES_INVALIDAS';
        END IF;
        SET p_id_emp = NULL;
        SET p_rol = NULL;
    END IF;
END$$

DELIMITER ;

CREATE OR REPLACE VIEW vw_clientes_seguros AS
SELECT id_cli, nom, ape, doc, correo, tel, fec_na, intentos_fallidos, bloqueado_hasta, fecha_creacion
FROM cliente;

CREATE OR REPLACE VIEW vw_empleados_seguros AS
SELECT id_emp, nom, ape, doc, rol, correo, tel, intentos_fallidos, bloqueado_hasta, fecha_creacion
FROM empleado;

DROP ROLE IF EXISTS 'rol_admin_bd', 'rol_app_backend', 'rol_auditor_lectura';
CREATE ROLE 'rol_admin_bd', 'rol_app_backend', 'rol_auditor_lectura';

GRANT ALL PRIVILEGES ON patitas_perdidas_bd.* TO 'rol_admin_bd' WITH GRANT OPTION;

GRANT SELECT, INSERT, UPDATE, DELETE ON patitas_perdidas_bd.fundacion TO 'rol_app_backend';
GRANT SELECT, INSERT, UPDATE, DELETE ON patitas_perdidas_bd.sede TO 'rol_app_backend';
GRANT SELECT, INSERT, UPDATE, DELETE ON patitas_perdidas_bd.vacunas TO 'rol_app_backend';
GRANT SELECT, INSERT, UPDATE, DELETE ON patitas_perdidas_bd.mac_pr TO 'rol_app_backend';
GRANT SELECT, INSERT, UPDATE, DELETE ON patitas_perdidas_bd.mac_ad TO 'rol_app_backend';
GRANT SELECT, INSERT, UPDATE, DELETE ON patitas_perdidas_bd.mac_ad_vacunas TO 'rol_app_backend';
GRANT SELECT, INSERT, UPDATE, DELETE ON patitas_perdidas_bd.proc_adp TO 'rol_app_backend';
GRANT SELECT, INSERT, UPDATE, DELETE ON patitas_perdidas_bd.reporte_mascota TO 'rol_app_backend';
GRANT SELECT, INSERT, UPDATE, DELETE ON patitas_perdidas_bd.evento TO 'rol_app_backend';
GRANT SELECT, INSERT, UPDATE, DELETE ON patitas_perdidas_bd.donacion TO 'rol_app_backend';

GRANT SELECT, INSERT, UPDATE ON patitas_perdidas_bd.cliente TO 'rol_app_backend';
GRANT SELECT, INSERT, UPDATE ON patitas_perdidas_bd.empleado TO 'rol_app_backend';
GRANT SELECT ON patitas_perdidas_bd.vw_clientes_seguros TO 'rol_app_backend';
GRANT SELECT ON patitas_perdidas_bd.vw_empleados_seguros TO 'rol_app_backend';
GRANT EXECUTE ON PROCEDURE patitas_perdidas_bd.sp_login_cliente TO 'rol_app_backend';
GRANT EXECUTE ON PROCEDURE patitas_perdidas_bd.sp_login_empleado TO 'rol_app_backend';

GRANT SELECT ON patitas_perdidas_bd.vw_clientes_seguros TO 'rol_auditor_lectura';
GRANT SELECT ON patitas_perdidas_bd.vw_empleados_seguros TO 'rol_auditor_lectura';
GRANT SELECT ON patitas_perdidas_bd.fundacion TO 'rol_auditor_lectura';
GRANT SELECT ON patitas_perdidas_bd.sede TO 'rol_auditor_lectura';
GRANT SELECT ON patitas_perdidas_bd.vacunas TO 'rol_auditor_lectura';
GRANT SELECT ON patitas_perdidas_bd.mac_pr TO 'rol_auditor_lectura';
GRANT SELECT ON patitas_perdidas_bd.mac_ad TO 'rol_auditor_lectura';
GRANT SELECT ON patitas_perdidas_bd.mac_ad_vacunas TO 'rol_auditor_lectura';
GRANT SELECT ON patitas_perdidas_bd.proc_adp TO 'rol_auditor_lectura';
GRANT SELECT ON patitas_perdidas_bd.reporte_mascota TO 'rol_auditor_lectura';
GRANT SELECT ON patitas_perdidas_bd.evento TO 'rol_auditor_lectura';
GRANT SELECT ON patitas_perdidas_bd.donacion TO 'rol_auditor_lectura';


-- =========================================================================
-- 2. DATOS BASE Y DE PRUEBA
-- =========================================================================
INSERT IGNORE INTO vacunas (id_vc, vacuna) VALUES
(1, 'Rabia'),
(2, 'Parvovirus'),
(3, 'Triple Felina');

INSERT IGNORE INTO empleado (id_emp, nom, ape, doc, rol, tel, correo, password_hash) VALUES
(1, 'Laura', 'Sánchez', '2030303030', 'Director', '3104567890', 'contacto@huellitacallejeras.org', 'Admin123*'),
(2, 'Carolina', 'García', '2040404040', 'Director', '3201234567', 'info@proteccionbogota.org', 'Admin123*');

INSERT IGNORE INTO empleado (nom, ape, doc, rol, tel, correo, password_hash) VALUES
('Mariana', 'Administradora', 'DEMO-MARIANA-001', 'Administrador', NULL, 'mariana@huellitacallejeros.org', 'Admin123*');

UPDATE empleado
SET rol = 'Administrador', password_hash = 'Admin123*',
    intentos_fallidos = 0, bloqueado_hasta = NULL
WHERE correo = 'mariana@huellitacallejeros.org';

UPDATE empleado
SET rol = 'Director', password_hash = 'Admin123*',
    intentos_fallidos = 0, bloqueado_hasta = NULL
WHERE correo = 'contacto@huellitacallejeras.org';

INSERT IGNORE INTO fundacion (id_fun, id_emp, nit, tel, correo, nom, red_s, mision, vision) VALUES
(1, 1, '900987123-1', '3104567890', 'contacto@huellitacallejeras.org', 'Fundación Huellitas Callejeras', '@huellitascallejeras', 'Rescate y adopción responsable', 'Cero animales en situación de calle'),
(2, 2, '900654321-9', '3201234567', 'info@proteccionbogota.org', 'Protección Animal Bogotá', '@proteccionbogota', 'Bienestar animal en Bogotá', 'Ciudad protectora de animales');

INSERT IGNORE INTO sede (id_sed, id_fun, nom_se, localidad, barrio, direc, tel) VALUES
(1, 1, 'Sede Chapinero', 'Chapinero', 'Chapinero Central', 'Calle 57 # 13-20', '3104567890'),
(2, 2, 'Sede Teusaquillo', 'Teusaquillo', 'Teusaquillo Centro', 'Calle 39 # 19-15', '3201234567');

INSERT IGNORE INTO cliente (id_cli, id_emp, nom, ape, doc, correo, tel, fec_na, password_hash) VALUES
(1, 1, 'Andrés Felipe', 'Silva', '1030303030', 'andres.silva@correo.com', '3222222222', NULL, 'Cliente123*'),
(2, 2, 'Valentina', 'Ríos', '1040404040', 'valentina.rios@correo.com', '3333333333', NULL, 'Cliente123*');

UPDATE cliente
SET password_hash = 'Cliente123*',
    intentos_fallidos = 0, bloqueado_hasta = NULL
WHERE correo = 'andres.silva@correo.com';

INSERT IGNORE INTO mac_ad (id_adp, id_sed, m_nom, especie, raza, sexo, estado, edad, foto, fh_p_a, fh_a_t, descri, esteril, dpara) VALUES
(1, 1, 'Firulais', 'Perro', 'Criollo / Mestizo', 'Macho', 'Disponible', '2 años', '/uploads/mascotas/firulais.jpg', '2026-10-01 09:00:00', NULL, 'Perro muy activo, cariñoso y de color café claro. Tamaño mediano.', 1, 1),
(2, 1, 'Luna', 'Gato', 'Criollo / Mestizo', 'Hembra', 'Disponible', '8 meses', '/uploads/mascotas/luna.jpg', '2026-10-02 10:30:00', NULL, 'Gatica tricolor juguetona y muy tranquila. Tamaño pequeño.', 1, 1),
(3, 2, 'Max', 'Perro', 'Labrador Retriever', 'Macho', 'Disponible', '1 año', '/uploads/mascotas/max.jpg', '2026-10-03 11:15:00', NULL, 'Labrador noble, le encanta jugar con la pelota. Tamaño grande.', 1, 1);

INSERT IGNORE INTO mac_ad_vacunas (id_adp, id_vc) VALUES
(1, 1),
(2, 3),
(3, 1);

INSERT IGNORE INTO proc_adp (id_pa, id_cli, id_adp, estado, direc, observacion, condicion) VALUES
(1, 1, 1, 'Pendiente', 'Calle 60 # 10-20', 'Visita domiciliaria programada', 'Apartamento - Sin otras mascotas'),
(2, 2, 2, 'En revisión', 'Carrera 15 # 45-12', 'En revisión de documentos', 'Casa - Con otras mascotas');


-- =========================================================================
-- 3. CONSULTAS PARA TODAS LAS TABLAS (12 TABLAS)
-- =========================================================================
SELECT id_emp, nom, ape, doc, rol, correo, tel, intentos_fallidos, bloqueado_hasta, fecha_creacion FROM empleado;
SELECT id_fun, id_emp, nit, tel, correo, nom, red_s, mision, vision FROM fundacion;
SELECT id_cli, id_emp, nom, ape, doc, correo, tel, fec_na, intentos_fallidos, bloqueado_hasta, fecha_creacion FROM cliente;
SELECT id_sed, id_fun, nom_se, localidad, barrio, direc, tel FROM sede;
SELECT id_vc, vacuna FROM vacunas;
SELECT id_mp, id_cli, m_nom, especie, raza, sexo, estado, localidad, barrio, direc, foto, edad, fh_p, descri FROM mac_pr;
SELECT id_adp, id_sed, m_nom, especie, raza, sexo, estado, edad, foto, fh_p_a, fh_a_t, descri, esteril, dpara FROM mac_ad;
SELECT id_adp, id_vc FROM mac_ad_vacunas;
SELECT id_pa, id_cli, id_adp, estado, direc, fh_i, fh_f, observacion, condicion FROM proc_adp;
SELECT id_rm, id_mp, id_cli, tipo_reporte, localidad, barrio, direc, foto, fh_reporte, descr FROM reporte_mascota;
SELECT id_ev, id_sed, ev_nom, estado, foto, descr, direc, fh_i, fh_f FROM evento;
SELECT id_donacion, id_fun, id_sed, id_cli, monto, tipo_donacion, descripcion, fecha_donacion FROM donacion;


-- =========================================================================
-- 4. CONSULTAS JOIN 
-- =========================================================================
SELECT
    f.id_fun,
    f.nom AS fundacion,
    f.nit,
    CONCAT(e.nom, ' ', e.ape) AS empleado_responsable,
    e.rol,
    s.id_sed,
    s.nom_se AS sede,
    s.localidad,
    s.barrio
FROM fundacion f
INNER JOIN empleado e ON f.id_emp = e.id_emp
LEFT JOIN sede s ON s.id_fun = f.id_fun;

SELECT
    ma.id_adp,
    ma.m_nom AS mascota_adopcion,
    ma.especie,
    ma.raza,
    ma.estado AS estado_adopcion,
    s.nom_se AS sede,
    s.localidad,
    f.nom AS fundacion
FROM mac_ad ma
INNER JOIN sede s ON ma.id_sed = s.id_sed
INNER JOIN fundacion f ON s.id_fun = f.id_fun;

SELECT
    pa.id_pa,
    pa.estado AS estado_proceso,
    pa.condicion,
    CONCAT(c.nom, ' ', c.ape) AS cliente,
    c.correo,
    ma.m_nom AS mascota,
    s.nom_se AS sede
FROM proc_adp pa
INNER JOIN cliente c ON pa.id_cli = c.id_cli
INNER JOIN mac_ad ma ON pa.id_adp = ma.id_adp
INNER JOIN sede s ON ma.id_sed = s.id_sed;

SELECT
    rm.id_rm,
    rm.tipo_reporte,
    rm.localidad AS localidad_reporte,
    rm.barrio AS barrio_reporte,
    rm.fh_reporte,
    mp.id_mp,
    mp.m_nom AS mascota_perdida,
    mp.estado AS estado_mascota_perdida,
    CONCAT(c.nom, ' ', c.ape) AS cliente_reportante
FROM reporte_mascota rm
INNER JOIN mac_pr mp ON rm.id_mp = mp.id_mp
LEFT JOIN cliente c ON rm.id_cli = c.id_cli;

SELECT
    ev.id_ev,
    ev.ev_nom AS evento,
    ev.estado,
    ev.fh_i,
    ev.fh_f,
    s.nom_se AS sede,
    s.localidad,
    f.nom AS fundacion
FROM evento ev
INNER JOIN sede s ON ev.id_sed = s.id_sed
INNER JOIN fundacion f ON s.id_fun = f.id_fun;

SELECT
    d.id_donacion,
    d.monto,
    d.tipo_donacion,
    d.fecha_donacion,
    f.nom AS fundacion,
    s.nom_se AS sede,
    CONCAT(c.nom, ' ', c.ape) AS donante
FROM donacion d
INNER JOIN fundacion f ON d.id_fun = f.id_fun
LEFT JOIN sede s ON d.id_sed = s.id_sed
LEFT JOIN cliente c ON d.id_cli = c.id_cli;


-- =========================================================================
-- 5. SENTENCIAS UPDATE 
-- =========================================================================
UPDATE proc_adp
SET
    estado = 'Aceptada',
    fh_f = CURRENT_TIMESTAMP,
    observacion = 'Proceso aceptado tras validación de requisitos'
WHERE id_pa = 1;

UPDATE mac_ad ma
INNER JOIN sede s ON ma.id_sed = s.id_sed
INNER JOIN fundacion f ON s.id_fun = f.id_fun
SET ma.estado = 'En proceso'
WHERE f.id_fun = 1 AND ma.id_adp = 1;

UPDATE sede
SET
    tel = '3159876543',
    direc = 'Carrera 13 # 58-10',
    barrio = 'Chapinero Norte'
WHERE id_sed = 1;

UPDATE mac_pr
SET
    estado = 'Encontrada',
    descri = CONCAT(COALESCE(descri, ''), ' | Mascota encontrada y reportada.')
WHERE id_mp = 1;

UPDATE evento
SET estado = 'Finalizado'
WHERE id_ev = 1;

-- Verificación posterior a los UPDATE
SELECT id_pa, id_cli, id_adp, estado, fh_f, observacion FROM proc_adp WHERE id_pa = 1;
SELECT id_adp, m_nom, estado FROM mac_ad WHERE id_adp = 1;
SELECT id_sed, nom_se, localidad, barrio, direc, tel FROM sede WHERE id_sed = 1;
SELECT id_mp, m_nom, estado, descri FROM mac_pr WHERE id_mp = 1;
SELECT id_ev, ev_nom, estado FROM evento WHERE id_ev = 1;