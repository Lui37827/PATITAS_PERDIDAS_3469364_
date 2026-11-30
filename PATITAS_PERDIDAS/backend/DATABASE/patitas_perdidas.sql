DROP DATABASE IF EXISTS patitas_perdidas_bd;

CREATE DATABASE patitas_perdidas_bd
CHARACTER SET utf8mb4
COLLATE utf8mb4_unicode_ci;

USE patitas_perdidas_bd;

-- 1. Actores principales
CREATE TABLE director (
    id_di SMALLINT NOT NULL AUTO_INCREMENT,
    nom_Di VARCHAR(50) NOT NULL,
    ape_di VARCHAR(50) NOT NULL,
    doc VARCHAR(20) NOT NULL,
    tel VARCHAR(15),
    correo VARCHAR(100) NOT NULL,
    fec_na DATE NULL,
    PRIMARY KEY (id_di)
) ENGINE=InnoDB;

CREATE TABLE fundacion (
    id_Fun SMALLINT NOT NULL AUTO_INCREMENT,
    id_Di SMALLINT NOT NULL,
    nit VARCHAR(20) NOT NULL,
    tel VARCHAR(15),
    correo VARCHAR(100),
    nom VARCHAR(80) NOT NULL,
    red_S VARCHAR(255),
    mision VARCHAR(255),
    vision VARCHAR(255),
    PRIMARY KEY (id_Fun),
    CONSTRAINT fk_fundacion_director
        FOREIGN KEY (id_Di) REFERENCES director(id_di)
        ON UPDATE CASCADE ON DELETE RESTRICT
) ENGINE=InnoDB;

CREATE TABLE cliente (
    id_cli SMALLINT NOT NULL AUTO_INCREMENT,
    nom VARCHAR(50) NOT NULL,
    ape VARCHAR(50) NOT NULL,
    doc VARCHAR(20) NOT NULL,
    correo VARCHAR(100) NOT NULL,
    tel VARCHAR(15),
    fec_na DATE NULL,
    PRIMARY KEY (id_cli)
) ENGINE=InnoDB;

-- 2. Sedes (con localidad y barrio integrados)
CREATE TABLE sede (
    id_Sed SMALLINT NOT NULL AUTO_INCREMENT,
    id_Fun SMALLINT NOT NULL,
    nom_Se VARCHAR(60) NOT NULL,
    localidad VARCHAR(50) NOT NULL,
    barrio VARCHAR(60) NOT NULL,
    direc VARCHAR(100) NULL,
    tel VARCHAR(15),
    PRIMARY KEY (id_Sed),
    CONSTRAINT fk_sede_fundacion
        FOREIGN KEY (id_Fun) REFERENCES fundacion(id_Fun)
        ON UPDATE CASCADE ON DELETE RESTRICT
) ENGINE=InnoDB;

-- 3. Mascotas y vacunas
CREATE TABLE vacunas (
    id_VC SMALLINT NOT NULL AUTO_INCREMENT,
    vacuna VARCHAR(50) NOT NULL,
    PRIMARY KEY (id_VC)
) ENGINE=InnoDB;

CREATE TABLE mac_pr (
    id_MP SMALLINT NOT NULL AUTO_INCREMENT,
    id_Cli SMALLINT NOT NULL,
    m_Nom VARCHAR(50),
    especie VARCHAR(30) NOT NULL,
    raza VARCHAR(100) NOT NULL DEFAULT 'Criollo / Mestizo',
    sexo ENUM('Hembra', 'Macho', 'Desconocido') NOT NULL DEFAULT 'Desconocido',
    estado ENUM('Perdida', 'Encontrada', 'Cancelado') NOT NULL DEFAULT 'Perdida',
    localidad VARCHAR(50) NOT NULL,
    barrio VARCHAR(60) NOT NULL,
    direc VARCHAR(100),
    foto VARBINARY(2000),
    edad DATE NULL,
    fh_p TIMESTAMP NULL DEFAULT CURRENT_TIMESTAMP,
    descri VARCHAR(255),
    PRIMARY KEY (id_MP),
    CONSTRAINT fk_macpr_cliente
        FOREIGN KEY (id_Cli) REFERENCES cliente(id_cli)
        ON UPDATE CASCADE ON DELETE RESTRICT
) ENGINE=InnoDB;

CREATE TABLE mac_ad (
    id_Adp SMALLINT NOT NULL AUTO_INCREMENT,
    id_Sed SMALLINT NOT NULL,
    m_Nom VARCHAR(50) NOT NULL,
    especie VARCHAR(30) NOT NULL,
    raza VARCHAR(100) NOT NULL DEFAULT 'Criollo / Mestizo',
    sexo ENUM('Hembra', 'Macho', 'Desconocido') NOT NULL DEFAULT 'Desconocido',
    estado ENUM('Disponible', 'En proceso', 'Adoptada') NOT NULL DEFAULT 'Disponible',
    edad DATE NULL,
    foto VARBINARY(2000),
    fh_P_A TIMESTAMP NULL DEFAULT CURRENT_TIMESTAMP,
    fh_A_T TIMESTAMP NULL DEFAULT NULL,
    descri VARCHAR(255),
    esteril SMALLINT DEFAULT 0,
    dpara SMALLINT DEFAULT 0,
    PRIMARY KEY (id_Adp),
    CONSTRAINT fk_macad_sede
        FOREIGN KEY (id_Sed) REFERENCES sede(id_Sed)
        ON UPDATE CASCADE ON DELETE RESTRICT
) ENGINE=InnoDB;

CREATE TABLE mac_ad_vacunas (
    Mac_ADid_Adp SMALLINT NOT NULL,
    Vacunasid_VC SMALLINT NOT NULL,
    PRIMARY KEY (Mac_ADid_Adp, Vacunasid_VC),
    CONSTRAINT fk_madv_macad
        FOREIGN KEY (Mac_ADid_Adp) REFERENCES mac_ad(id_Adp)
        ON DELETE CASCADE,
    CONSTRAINT fk_madv_vacuna
        FOREIGN KEY (Vacunasid_VC) REFERENCES vacunas(id_VC)
        ON DELETE CASCADE
) ENGINE=InnoDB;

-- 4. Procesos, reportes / avistamientos, eventos y donaciones
CREATE TABLE proc_adp (
    id_PA SMALLINT NOT NULL AUTO_INCREMENT,
    id_CL SMALLINT NOT NULL,
    id_Adp SMALLINT NOT NULL,
    estado ENUM('Pendiente', 'En revisión', 'Aceptada', 'Rechazada') NOT NULL DEFAULT 'Pendiente',
    direc VARCHAR(100),
    fh_I TIMESTAMP NULL DEFAULT CURRENT_TIMESTAMP,
    fh_F TIMESTAMP NULL DEFAULT NULL,
    observacion VARCHAR(100) NULL DEFAULT NULL,
    condicion VARCHAR(100) NULL DEFAULT NULL,
    PRIMARY KEY (id_PA),
    CONSTRAINT fk_proc_cliente
        FOREIGN KEY (id_CL) REFERENCES cliente(id_cli)
        ON UPDATE CASCADE ON DELETE RESTRICT,
    CONSTRAINT fk_proc_macad
        FOREIGN KEY (id_Adp) REFERENCES mac_ad(id_Adp)
        ON UPDATE CASCADE ON DELETE RESTRICT
) ENGINE=InnoDB;

CREATE TABLE reporte_mascota (
    id_RM SMALLINT NOT NULL AUTO_INCREMENT,
    id_MP SMALLINT NOT NULL,
    tipo_reporte ENUM('Avistamiento', 'En resguardo') NOT NULL DEFAULT 'Avistamiento',
    localidad VARCHAR(50) NULL,
    barrio VARCHAR(60) NULL,
    direc VARCHAR(255),
    foto VARBINARY(2000),
    fh_reporte TIMESTAMP NULL DEFAULT CURRENT_TIMESTAMP,
    descr VARCHAR(255),
    PRIMARY KEY (id_RM),
    CONSTRAINT fk_reporte_macpr
        FOREIGN KEY (id_MP) REFERENCES mac_pr(id_MP)
        ON UPDATE CASCADE ON DELETE CASCADE
) ENGINE=InnoDB;

CREATE TABLE evento (
    id_EV SMALLINT NOT NULL AUTO_INCREMENT,
    id_Sed SMALLINT NOT NULL,
    ev_Nom VARCHAR(60) NOT NULL,
    estado ENUM('Activo', 'Finalizado', 'Cancelado') NOT NULL DEFAULT 'Activo',
    foto VARBINARY(2000),
    descr VARCHAR(255),
    direc VARCHAR(100),
    fh_I TIMESTAMP NULL DEFAULT NULL,
    fh_F TIMESTAMP NULL DEFAULT NULL,
    PRIMARY KEY (id_EV),
    CONSTRAINT fk_evento_sede
        FOREIGN KEY (id_Sed) REFERENCES sede(id_Sed)
        ON UPDATE CASCADE ON DELETE RESTRICT
) ENGINE=InnoDB;

CREATE TABLE donacion (
    id_Donacion SMALLINT NOT NULL AUTO_INCREMENT,
    id_Fun SMALLINT NOT NULL,
    id_Sed SMALLINT NULL,
    id_cli SMALLINT NULL,
    monto DECIMAL(12,2) NOT NULL DEFAULT 0.00,
    tipo_donacion VARCHAR(50) NOT NULL,
    descripcion VARCHAR(255),
    fecha_donacion TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (id_Donacion),
    CONSTRAINT fk_donacion_fundacion
        FOREIGN KEY (id_Fun) REFERENCES fundacion(id_Fun)
        ON UPDATE CASCADE ON DELETE RESTRICT,
    CONSTRAINT fk_donacion_sede
        FOREIGN KEY (id_Sed) REFERENCES sede(id_Sed)
        ON UPDATE CASCADE ON DELETE SET NULL,
    CONSTRAINT fk_donacion_cliente
        FOREIGN KEY (id_cli) REFERENCES cliente(id_cli)
        ON UPDATE CASCADE ON DELETE SET NULL
) ENGINE=InnoDB;