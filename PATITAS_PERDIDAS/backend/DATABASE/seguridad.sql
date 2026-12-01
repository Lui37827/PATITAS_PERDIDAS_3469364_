USE patitas_perdidas_bd;

-- 1. COLUMNAS DE SEGURIDAD, BLOQUEO Y AUDITORÍA EN USUARIOS (CLIENTE Y DIRECTOR)

ALTER TABLE cliente
    ADD UNIQUE INDEX uq_cliente_correo (correo),
    ADD UNIQUE INDEX uq_cliente_doc (doc),
    ADD COLUMN password_salt VARCHAR(64) NULL AFTER password,
    ADD COLUMN intentos_fallidos TINYINT UNSIGNED NOT NULL DEFAULT 0 AFTER password_salt,
    ADD COLUMN bloqueado_hasta TIMESTAMP NULL DEFAULT NULL AFTER intentos_fallidos,
    ADD COLUMN fecha_creacion TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP AFTER fec_na,
    ADD COLUMN fecha_actualizacion TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP AFTER fecha_creacion;

ALTER TABLE director
    ADD UNIQUE INDEX uq_director_correo (correo),
    ADD UNIQUE INDEX uq_director_doc (doc),
    ADD COLUMN password_salt VARCHAR(64) NULL AFTER password,
    ADD COLUMN intentos_fallidos TINYINT UNSIGNED NOT NULL DEFAULT 0 AFTER password_salt,
    ADD COLUMN bloqueado_hasta TIMESTAMP NULL DEFAULT NULL AFTER intentos_fallidos,
    ADD COLUMN fecha_creacion TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP AFTER fec_na,
    ADD COLUMN fecha_actualizacion TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP AFTER fecha_creacion;

-- 2. TABLA DE AUDITORÍA DE SEGURIDAD Y MOVIMIENTOS CRÍTICOS

CREATE TABLE auditoria_seguridad (
    id_auditoria INT UNSIGNED NOT NULL AUTO_INCREMENT,
    tabla_afectada VARCHAR(50) NOT NULL,
    id_registro VARCHAR(30) NOT NULL,
    accion ENUM('INSERT', 'UPDATE', 'DELETE', 'LOGIN_OK', 'LOGIN_FAIL', 'LOCKOUT') NOT NULL,
    usuario_bd VARCHAR(100) NOT NULL,
    detalle VARCHAR(255) NULL,
    fecha_evento TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (id_auditoria),
    INDEX idx_auditoria_tabla_fecha (tabla_afectada, fecha_evento)
) ENGINE=InnoDB;

-- 3. ENCRIPTACIÓN DE CONTRASEÑAS EXISTENTES (SALT + SHA2-256)

UPDATE cliente
SET
    password_salt = SHA2(CONCAT(UUID(), RAND()), 256),
    password = SHA2(CONCAT(password_salt, password), 256)
WHERE password_salt IS NULL;

UPDATE director
SET
    password_salt = SHA2(CONCAT(UUID(), RAND()), 256),
    password = SHA2(CONCAT(password_salt, password), 256)
WHERE password_salt IS NULL;

ALTER TABLE cliente
    MODIFY COLUMN password_salt VARCHAR(64) NOT NULL;

ALTER TABLE director
    MODIFY COLUMN password_salt VARCHAR(64) NOT NULL;

-- 4. TRIGGERS DE ENCRIPTACIÓN AUTOMÁTICA Y AUDITORÍA

DELIMITER $$

-- 4.1 Triggers para CLIENTE
CREATE TRIGGER trg_cliente_before_insert
BEFORE INSERT ON cliente
FOR EACH ROW
BEGIN
    SET NEW.password_salt = SHA2(CONCAT(UUID(), RAND()), 256);
    SET NEW.password = SHA2(CONCAT(NEW.password_salt, NEW.password), 256);
END$$

-- Nota: Si el backend envía una contraseña nueva en texto plano (distinta al hash actual),
-- se genera un nuevo salt y se calcula su SHA2-256.
CREATE TRIGGER trg_cliente_before_update
BEFORE UPDATE ON cliente
FOR EACH ROW
BEGIN
    IF NEW.password <> OLD.password
       AND NEW.password <> SHA2(CONCAT(OLD.password_salt, OLD.password), 256) THEN
        SET NEW.password_salt = SHA2(CONCAT(UUID(), RAND()), 256);
        SET NEW.password = SHA2(CONCAT(NEW.password_salt, NEW.password), 256);
    END IF;
END$$

CREATE TRIGGER trg_cliente_after_insert
AFTER INSERT ON cliente
FOR EACH ROW
BEGIN
    INSERT INTO auditoria_seguridad (tabla_afectada, id_registro, accion, usuario_bd, detalle)
    VALUES ('cliente', NEW.id_cli, 'INSERT', CURRENT_USER(), CONCAT('Registro de cliente: ', NEW.correo));
END$$

CREATE TRIGGER trg_cliente_after_update
AFTER UPDATE ON cliente
FOR EACH ROW
BEGIN
    IF NEW.password <> OLD.password THEN
        INSERT INTO auditoria_seguridad (tabla_afectada, id_registro, accion, usuario_bd, detalle)
        VALUES ('cliente', NEW.id_cli, 'UPDATE', CURRENT_USER(), CONCAT('Cambio de contraseña cliente: ', NEW.correo));
    END IF;
END$$

CREATE TRIGGER trg_cliente_after_delete
AFTER DELETE ON cliente
FOR EACH ROW
BEGIN
    INSERT INTO auditoria_seguridad (tabla_afectada, id_registro, accion, usuario_bd, detalle)
    VALUES ('cliente', OLD.id_cli, 'DELETE', CURRENT_USER(), CONCAT('Eliminación de cliente: ', OLD.correo));
END$$

-- 4.2 Triggers para DIRECTOR
CREATE TRIGGER trg_director_before_insert
BEFORE INSERT ON director
FOR EACH ROW
BEGIN
    SET NEW.password_salt = SHA2(CONCAT(UUID(), RAND()), 256);
    SET NEW.password = SHA2(CONCAT(NEW.password_salt, NEW.password), 256);
END$$

CREATE TRIGGER trg_director_before_update
BEFORE UPDATE ON director
FOR EACH ROW
BEGIN
    IF NEW.password <> OLD.password
       AND NEW.password <> SHA2(CONCAT(OLD.password_salt, OLD.password), 256) THEN
        SET NEW.password_salt = SHA2(CONCAT(UUID(), RAND()), 256);
        SET NEW.password = SHA2(CONCAT(NEW.password_salt, NEW.password), 256);
    END IF;
END$$

CREATE TRIGGER trg_director_after_insert
AFTER INSERT ON director
FOR EACH ROW
BEGIN
    INSERT INTO auditoria_seguridad (tabla_afectada, id_registro, accion, usuario_bd, detalle)
    VALUES ('director', NEW.id_di, 'INSERT', CURRENT_USER(), CONCAT('Registro de director: ', NEW.correo));
END$$

CREATE TRIGGER trg_director_after_update
AFTER UPDATE ON director
FOR EACH ROW
BEGIN
    IF NEW.password <> OLD.password THEN
        INSERT INTO auditoria_seguridad (tabla_afectada, id_registro, accion, usuario_bd, detalle)
        VALUES ('director', NEW.id_di, 'UPDATE', CURRENT_USER(), CONCAT('Cambio de contraseña director: ', NEW.correo));
    END IF;
END$$

CREATE TRIGGER trg_director_after_delete
AFTER DELETE ON director
FOR EACH ROW
BEGIN
    INSERT INTO auditoria_seguridad (tabla_afectada, id_registro, accion, usuario_bd, detalle)
    VALUES ('director', OLD.id_di, 'DELETE', CURRENT_USER(), CONCAT('Eliminación de director: ', OLD.correo));
END$$

-- 4.3 Triggers de auditoría para tablas críticas (ADOPCIONES Y DONACIONES)
CREATE TRIGGER trg_proc_adp_after_update
AFTER UPDATE ON proc_adp
FOR EACH ROW
BEGIN
    IF NEW.estado <> OLD.estado THEN
        INSERT INTO auditoria_seguridad (tabla_afectada, id_registro, accion, usuario_bd, detalle)
        VALUES ('proc_adp', NEW.id_PA, 'UPDATE', CURRENT_USER(), CONCAT('Cambio estado adopción: ', OLD.estado, ' -> ', NEW.estado));
    END IF;
END$$

CREATE TRIGGER trg_donacion_after_insert
AFTER INSERT ON donacion
FOR EACH ROW
BEGIN
    INSERT INTO auditoria_seguridad (tabla_afectada, id_registro, accion, usuario_bd, detalle)
    VALUES ('donacion', NEW.id_Donacion, 'INSERT', CURRENT_USER(), CONCAT('Nueva donación registrada por monto: ', NEW.monto));
END$$

-- 5. PROCEDIMIENTOS ALMACENADOS DE AUTENTICACIÓN Y BLOQUEO POR FUERZA BRUTA

CREATE PROCEDURE sp_login_cliente (
    IN p_correo VARCHAR(100),
    IN p_password_plano VARCHAR(255),
    OUT p_estado_login VARCHAR(30),
    OUT p_id_cli SMALLINT
)
BEGIN
    DECLARE v_id SMALLINT DEFAULT NULL;
    DECLARE v_hash VARCHAR(255);
    DECLARE v_salt VARCHAR(64);
    DECLARE v_intentos TINYINT UNSIGNED;
    DECLARE v_bloqueado TIMESTAMP;

    SELECT id_cli, password, password_salt, intentos_fallidos, bloqueado_hasta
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

        INSERT INTO auditoria_seguridad (tabla_afectada, id_registro, accion, usuario_bd, detalle)
        VALUES ('cliente', v_id, 'LOGIN_OK', CURRENT_USER(), CONCAT('Inicio de sesión exitoso: ', p_correo));

        SET p_estado_login = 'OK';
        SET p_id_cli = v_id;
    ELSE
        SET v_intentos = v_intentos + 1;
        IF v_intentos >= 3 THEN
            UPDATE cliente
            SET intentos_fallidos = v_intentos,
                bloqueado_hasta = DATE_ADD(NOW(), INTERVAL 15 MINUTE)
            WHERE id_cli = v_id;

            INSERT INTO auditoria_seguridad (tabla_afectada, id_registro, accion, usuario_bd, detalle)
            VALUES ('cliente', v_id, 'LOCKOUT', CURRENT_USER(), CONCAT('Cuenta bloqueada por 3 intentos fallidos: ', p_correo));

            SET p_estado_login = 'CUENTA_BLOQUEADA';
        ELSE
            UPDATE cliente
            SET intentos_fallidos = v_intentos
            WHERE id_cli = v_id;

            INSERT INTO auditoria_seguridad (tabla_afectada, id_registro, accion, usuario_bd, detalle)
            VALUES ('cliente', v_id, 'LOGIN_FAIL', CURRENT_USER(), CONCAT('Intento fallido #', v_intentos, ': ', p_correo));

            SET p_estado_login = 'CREDENCIALES_INVALIDAS';
        END IF;
        SET p_id_cli = NULL;
    END IF;
END$$

CREATE PROCEDURE sp_login_director (
    IN p_correo VARCHAR(100),
    IN p_password_plano VARCHAR(255),
    OUT p_estado_login VARCHAR(30),
    OUT p_id_di SMALLINT
)
BEGIN
    DECLARE v_id SMALLINT DEFAULT NULL;
    DECLARE v_hash VARCHAR(255);
    DECLARE v_salt VARCHAR(64);
    DECLARE v_intentos TINYINT UNSIGNED;
    DECLARE v_bloqueado TIMESTAMP;

    SELECT id_di, password, password_salt, intentos_fallidos, bloqueado_hasta
    INTO v_id, v_hash, v_salt, v_intentos, v_bloqueado
    FROM director
    WHERE correo = p_correo
    LIMIT 1;

    IF v_id IS NULL THEN
        SET p_estado_login = 'CREDENCIALES_INVALIDAS';
        SET p_id_di = NULL;
    ELSEIF v_bloqueado IS NOT NULL AND v_bloqueado > NOW() THEN
        SET p_estado_login = 'CUENTA_BLOQUEADA';
        SET p_id_di = v_id;
    ELSEIF SHA2(CONCAT(v_salt, p_password_plano), 256) = v_hash THEN
        UPDATE director
        SET intentos_fallidos = 0, bloqueado_hasta = NULL
        WHERE id_di = v_id;

        INSERT INTO auditoria_seguridad (tabla_afectada, id_registro, accion, usuario_bd, detalle)
        VALUES ('director', v_id, 'LOGIN_OK', CURRENT_USER(), CONCAT('Inicio de sesión exitoso: ', p_correo));

        SET p_estado_login = 'OK';
        SET p_id_di = v_id;
    ELSE
        SET v_intentos = v_intentos + 1;
        IF v_intentos >= 3 THEN
            UPDATE director
            SET intentos_fallidos = v_intentos,
                bloqueado_hasta = DATE_ADD(NOW(), INTERVAL 15 MINUTE)
            WHERE id_di = v_id;

            INSERT INTO auditoria_seguridad (tabla_afectada, id_registro, accion, usuario_bd, detalle)
            VALUES ('director', v_id, 'LOCKOUT', CURRENT_USER(), CONCAT('Cuenta bloqueada por 3 intentos fallidos: ', p_correo));

            SET p_estado_login = 'CUENTA_BLOQUEADA';
        ELSE
            UPDATE director
            SET intentos_fallidos = v_intentos
            WHERE id_di = v_id;

            INSERT INTO auditoria_seguridad (tabla_afectada, id_registro, accion, usuario_bd, detalle)
            VALUES ('director', v_id, 'LOGIN_FAIL', CURRENT_USER(), CONCAT('Intento fallido #', v_intentos, ': ', p_correo));

            SET p_estado_login = 'CREDENCIALES_INVALIDAS';
        END IF;
        SET p_id_di = NULL;
    END IF;
END$$

DELIMITER ;

-- 6. VISTAS SEGURAS (Ocultan password y salt para consultas del backend)

CREATE OR REPLACE VIEW vw_clientes_seguros AS
SELECT id_cli, nom, ape, doc, correo, tel, fec_na, intentos_fallidos, bloqueado_hasta, fecha_creacion
FROM cliente;

CREATE OR REPLACE VIEW vw_directores_seguros AS
SELECT id_di, nom_Di, ape_di, doc, tel, correo, fec_na, intentos_fallidos, bloqueado_hasta, fecha_creacion
FROM director;

-- 7. ROLES, USUARIOS DE BASE DE DATOS Y PRIVILEGIOS (PRINCIPIO DE MÍNIMO PRIVILEGIO)

DROP ROLE IF EXISTS 'rol_admin_bd', 'rol_app_backend', 'rol_auditor_lectura';

CREATE ROLE 'rol_admin_bd', 'rol_app_backend', 'rol_auditor_lectura';

-- Rol Administrador: control total sobre patitas_perdidas_bd
GRANT ALL PRIVILEGES ON patitas_perdidas_bd.* TO 'rol_admin_bd' WITH GRANT OPTION;

-- Rol Backend: operaciones CRUD sobre tablas operativas y vistas seguras, sin acceso directo a columnas sensibles vía vistas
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

-- Permisos de registro/actualización en usuarios y uso de vistas/procedimientos de login
GRANT SELECT, INSERT, UPDATE ON patitas_perdidas_bd.cliente TO 'rol_app_backend';
GRANT SELECT, INSERT, UPDATE ON patitas_perdidas_bd.director TO 'rol_app_backend';
GRANT SELECT ON patitas_perdidas_bd.vw_clientes_seguros TO 'rol_app_backend';
GRANT SELECT ON patitas_perdidas_bd.vw_directores_seguros TO 'rol_app_backend';
GRANT EXECUTE ON PROCEDURE patitas_perdidas_bd.sp_login_cliente TO 'rol_app_backend';
GRANT EXECUTE ON PROCEDURE patitas_perdidas_bd.sp_login_director TO 'rol_app_backend';

-- Rol Auditor: solo lectura en tablas y vistas (excluyendo columnas password/password_salt si se consulta por vistas)
GRANT SELECT ON patitas_perdidas_bd.auditoria_seguridad TO 'rol_auditor_lectura';
GRANT SELECT ON patitas_perdidas_bd.vw_clientes_seguros TO 'rol_auditor_lectura';
GRANT SELECT ON patitas_perdidas_bd.vw_directores_seguros TO 'rol_auditor_lectura';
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
