DROP DATABASE IF EXISTS patitas_perdidas_bd;

CREATE DATABASE patitas_perdidas_bd
CHARACTER SET utf8mb4
COLLATE utf8mb4_unicode_ci;

USE patitas_perdidas_bd;

-- 1. Actores principales
CREATE TABLE empleado (
    id_emp SMALLINT NOT NULL AUTO_INCREMENT,
    nom VARCHAR(50) NOT NULL,
    ape VARCHAR(50) NOT NULL,
    doc VARCHAR(20) NOT NULL,
    rol ENUM('Director', 'Administrador', 'Empleado') NOT NULL DEFAULT 'Director',
    correo VARCHAR(100),
    tel VARCHAR(15),
    PRIMARY KEY (id_emp)
) ENGINE=InnoDB;

CREATE TABLE fundacion (
    id_fun SMALLINT NOT NULL AUTO_INCREMENT,
    id_emp SMALLINT NOT NULL,
    nit VARCHAR(20) NOT NULL,
    tel VARCHAR(15),
    correo VARCHAR(100),
    nom VARCHAR(80) NOT NULL,
    tipo_fundacion VARCHAR(80),
    estado VARCHAR(30) NOT NULL DEFAULT 'En revisión',
    red_s VARCHAR(255),
    mision VARCHAR(500),
    vision VARCHAR(500),
    PRIMARY KEY (id_fun),
    UNIQUE KEY uq_fundacion_nit (nit),
    CONSTRAINT fk_fundacion_empleado
        FOREIGN KEY (id_emp) REFERENCES empleado(id_emp)
        ON UPDATE CASCADE ON DELETE RESTRICT
) ENGINE=InnoDB;

CREATE TABLE cliente (
    id_cli SMALLINT NOT NULL AUTO_INCREMENT,
    id_emp SMALLINT NULL,
    nom VARCHAR(50) NOT NULL,
    ape VARCHAR(50) NOT NULL,
    doc VARCHAR(20) NOT NULL,
    correo VARCHAR(100) NOT NULL,
    tel VARCHAR(15),
    fec_na DATE NULL,
    localidad VARCHAR(50),
    PRIMARY KEY (id_cli),
    CONSTRAINT fk_cliente_empleado
        FOREIGN KEY (id_emp) REFERENCES empleado(id_emp)
        ON UPDATE CASCADE ON DELETE SET NULL
) ENGINE=InnoDB;

-- 2. Sedes (con localidad y barrio integrados)
CREATE TABLE sede (
    id_sed SMALLINT NOT NULL AUTO_INCREMENT,
    id_fun SMALLINT NOT NULL,
    nom_se VARCHAR(60) NOT NULL,
    localidad VARCHAR(50) NOT NULL,
    barrio VARCHAR(60) NOT NULL,
    direc VARCHAR(150) NULL,
    tel VARCHAR(15),
    PRIMARY KEY (id_sed),
    CONSTRAINT fk_sede_fundacion
        FOREIGN KEY (id_fun) REFERENCES fundacion(id_fun)
        ON UPDATE CASCADE ON DELETE RESTRICT
) ENGINE=InnoDB;

-- 3. Mascotas y vacunas
CREATE TABLE vacunas (
    id_vc SMALLINT NOT NULL AUTO_INCREMENT,
    vacuna VARCHAR(50) NOT NULL,
    PRIMARY KEY (id_vc)
) ENGINE=InnoDB;

CREATE TABLE mac_pr (
    id_mp SMALLINT NOT NULL AUTO_INCREMENT,
    id_cli SMALLINT NOT NULL,
    m_nom VARCHAR(50),
    especie VARCHAR(30) NOT NULL,
    raza VARCHAR(100) NOT NULL DEFAULT 'Criollo / Mestizo',
    sexo ENUM('Hembra', 'Macho', 'Desconocido') NOT NULL DEFAULT 'Desconocido',
    estado ENUM('Perdida', 'Encontrada', 'Cancelado') NOT NULL DEFAULT 'Perdida',
    localidad VARCHAR(50) NOT NULL,
    barrio VARCHAR(60) NOT NULL,
    direc VARCHAR(150),
    foto VARCHAR(255) NOT NULL,
    edad VARCHAR(30) NULL,
    fh_p TIMESTAMP NULL DEFAULT CURRENT_TIMESTAMP,
    descri TEXT,
    PRIMARY KEY (id_mp),
    CONSTRAINT fk_macpr_cliente
        FOREIGN KEY (id_cli) REFERENCES cliente(id_cli)
        ON UPDATE CASCADE ON DELETE RESTRICT
) ENGINE=InnoDB;

CREATE TABLE mac_ad (
    id_adp SMALLINT NOT NULL AUTO_INCREMENT,
    id_sed SMALLINT NOT NULL,
    m_nom VARCHAR(50) NOT NULL,
    especie VARCHAR(30) NOT NULL,
    raza VARCHAR(100) NOT NULL DEFAULT 'Criollo / Mestizo',
    sexo ENUM('Hembra', 'Macho', 'Desconocido') NOT NULL DEFAULT 'Desconocido',
    estado ENUM('Disponible', 'En proceso', 'Adoptada') NOT NULL DEFAULT 'Disponible',
    edad VARCHAR(30) NULL,
    foto VARCHAR(255) NOT NULL,
    fh_p_a TIMESTAMP NULL DEFAULT CURRENT_TIMESTAMP,
    fh_a_t TIMESTAMP NULL DEFAULT NULL,
    descri TEXT,
    esteril TINYINT(1) DEFAULT 0,
    dpara TINYINT(1) DEFAULT 0,
    PRIMARY KEY (id_adp),
    CONSTRAINT fk_macad_sede
        FOREIGN KEY (id_sed) REFERENCES sede(id_sed)
        ON UPDATE CASCADE ON DELETE RESTRICT
) ENGINE=InnoDB;

CREATE TABLE mac_ad_vacunas (
    id_adp SMALLINT NOT NULL,
    id_vc SMALLINT NOT NULL,
    PRIMARY KEY (id_adp, id_vc),
    CONSTRAINT fk_madv_macad
        FOREIGN KEY (id_adp) REFERENCES mac_ad(id_adp)
        ON DELETE CASCADE,
    CONSTRAINT fk_madv_vacuna
        FOREIGN KEY (id_vc) REFERENCES vacunas(id_vc)
        ON DELETE CASCADE
) ENGINE=InnoDB;

-- 4. Procesos, reportes / avistamientos, eventos y donaciones
CREATE TABLE proc_adp (
    id_pa SMALLINT NOT NULL AUTO_INCREMENT,
    id_cli SMALLINT NOT NULL,
    id_adp SMALLINT NOT NULL,
    estado ENUM('Pendiente', 'En revisión', 'Aceptada', 'Rechazada') NOT NULL DEFAULT 'Pendiente',
    direc VARCHAR(150),
    fh_i TIMESTAMP NULL DEFAULT CURRENT_TIMESTAMP,
    fh_f TIMESTAMP NULL DEFAULT NULL,
    observacion VARCHAR(255) NULL DEFAULT NULL,
    condicion VARCHAR(255) NULL DEFAULT NULL,
    PRIMARY KEY (id_pa),
    CONSTRAINT fk_proc_cliente
        FOREIGN KEY (id_cli) REFERENCES cliente(id_cli)
        ON UPDATE CASCADE ON DELETE RESTRICT,
    CONSTRAINT fk_proc_macad
        FOREIGN KEY (id_adp) REFERENCES mac_ad(id_adp)
        ON UPDATE CASCADE ON DELETE RESTRICT
) ENGINE=InnoDB;

CREATE TABLE reporte_mascota (
    id_rm SMALLINT NOT NULL AUTO_INCREMENT,
    id_mp SMALLINT NOT NULL,
    id_cli SMALLINT NULL,
    tipo_reporte ENUM('Avistamiento', 'En resguardo') NOT NULL DEFAULT 'Avistamiento',
    localidad VARCHAR(50) NULL,
    barrio VARCHAR(60) NULL,
    direc VARCHAR(255),
    foto VARCHAR(255) NOT NULL,
    fh_reporte TIMESTAMP NULL DEFAULT CURRENT_TIMESTAMP,
    descr TEXT,
    PRIMARY KEY (id_rm),
    CONSTRAINT fk_reporte_macpr
        FOREIGN KEY (id_mp) REFERENCES mac_pr(id_mp)
        ON UPDATE CASCADE ON DELETE CASCADE,
    CONSTRAINT fk_reporte_mascota_cliente
        FOREIGN KEY (id_cli) REFERENCES cliente(id_cli)
        ON UPDATE CASCADE ON DELETE SET NULL
) ENGINE=InnoDB;

CREATE TABLE evento (
    id_ev SMALLINT NOT NULL AUTO_INCREMENT,
    id_sed SMALLINT NOT NULL,
    ev_nom VARCHAR(60) NOT NULL,
    estado ENUM('Activo', 'Finalizado', 'Cancelado') NOT NULL DEFAULT 'Activo',
    foto VARCHAR(255) NULL,
    descr TEXT,
    direc VARCHAR(150),
    fh_i TIMESTAMP NULL DEFAULT NULL,
    fh_f TIMESTAMP NULL DEFAULT NULL,
    PRIMARY KEY (id_ev),
    CONSTRAINT fk_evento_sede
        FOREIGN KEY (id_sed) REFERENCES sede(id_sed)
        ON UPDATE CASCADE ON DELETE RESTRICT
) ENGINE=InnoDB;

CREATE TABLE donacion (
    id_donacion SMALLINT NOT NULL AUTO_INCREMENT,
    id_fun SMALLINT NOT NULL,
    id_sed SMALLINT NULL,
    id_cli SMALLINT NULL,
    monto DECIMAL(12,2) NOT NULL DEFAULT 0.00,
    tipo_donacion VARCHAR(50) NOT NULL,
    descripcion VARCHAR(500),
    fecha_donacion TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (id_donacion),
    CONSTRAINT fk_donacion_fundacion
        FOREIGN KEY (id_fun) REFERENCES fundacion(id_fun)
        ON UPDATE CASCADE ON DELETE RESTRICT,
    CONSTRAINT fk_donacion_sede
        FOREIGN KEY (id_sed) REFERENCES sede(id_sed)
        ON UPDATE CASCADE ON DELETE SET NULL,
    CONSTRAINT fk_donacion_cliente
        FOREIGN KEY (id_cli) REFERENCES cliente(id_cli)
        ON UPDATE CASCADE ON DELETE SET NULL
) ENGINE=InnoDB;