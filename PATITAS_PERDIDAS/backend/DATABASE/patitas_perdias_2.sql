USE patitas_perdidas_bd;

-- 1. Asegurar columna password antes de insertar usuarios (evita error de NOT NULL tras INSERT)
ALTER TABLE cliente
    ADD COLUMN IF NOT EXISTS password VARCHAR(255) NOT NULL AFTER correo;

ALTER TABLE director
    ADD COLUMN IF NOT EXISTS password VARCHAR(255) NOT NULL AFTER correo;

ALTER TABLE fundacion
    ADD COLUMN IF NOT EXISTS password VARCHAR(255) NULL AFTER correo;

CREATE TABLE IF NOT EXISTS administrador (
    id_di SMALLINT NOT NULL AUTO_INCREMENT,
    nom_di VARCHAR(50) NOT NULL,
    ape_di VARCHAR(50) NOT NULL,
    doc VARCHAR(20) NOT NULL,
    tel VARCHAR(15),
    correo VARCHAR(100) NOT NULL,
    password VARCHAR(255) NOT NULL,
    fec_na DATE NULL,
    PRIMARY KEY (id_di)
) ENGINE=InnoDB;

-- Asegurar tablas complementarias presentes en la base (empleado y reporte_mascota)
CREATE TABLE IF NOT EXISTS empleado (
    id_emp SMALLINT NOT NULL AUTO_INCREMENT,
    id_sed SMALLINT NOT NULL,
    nom VARCHAR(50) NOT NULL,
    ape VARCHAR(50) NOT NULL,
    doc VARCHAR(20) NOT NULL,
    cargo VARCHAR(60) NULL,
    tel VARCHAR(15) NULL,
    correo VARCHAR(100) NULL,
    PRIMARY KEY (id_emp),
    CONSTRAINT fk_empleado_sede
        FOREIGN KEY (id_sed) REFERENCES sede(id_sed)
        ON UPDATE CASCADE ON DELETE RESTRICT
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS reporte_mascota (
    id_rm SMALLINT NOT NULL AUTO_INCREMENT,
    id_mp SMALLINT NOT NULL,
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
        ON UPDATE CASCADE ON DELETE CASCADE
) ENGINE=InnoDB;

-- 2. Datos base y de prueba (nombres en minúsculas y foto válida en mac_ad)
INSERT IGNORE INTO vacunas (id_vc, vacuna) VALUES
(1, 'Rabia'),
(2, 'Parvovirus'),
(3, 'Triple Felina');

INSERT IGNORE INTO administrador (id_di, nom_di, ape_di, doc, tel, correo, password, fec_na) VALUES
(1, 'Mariana', 'Gutiérrez', '1020202020', '3111111111', 'mariana@huellitascallejeros.org', 'Director2026*', NULL),
(2, 'Carlos', 'Mendoza', '1020202021', '3201234567', 'carlos.mendoza@proteccionbogota.org', 'Director2026*', NULL);

UPDATE administrador
SET password = 'Director2026*'
WHERE correo = 'mariana@huellitascallejeros.org';

INSERT IGNORE INTO director (id_di, nom_di, ape_di, doc, tel, correo, password, fec_na) VALUES
(1, 'Laura', 'Sánchez', '2030303030', '3104567890', 'contacto@huellitacallejeras.org', 'huellitas123', NULL),
(2, 'Carolina', 'García', '2040404040', '3201234567', 'info@proteccionbogota.org', 'Director2026*', NULL);

INSERT IGNORE INTO fundacion (id_fun, id_di, nit, tel, correo, password, nom, red_s, mision, vision) VALUES
(1, 1, '900987123-1', '3104567890', 'contacto@huellitacallejeras.org', 'huellitas123', 'Fundación Huellitas Callejeras', '@huellitascallejeras', 'Rescate y adopción responsable', 'Cero animales en situación de calle'),
(2, 2, '900654321-9', '3201234567', 'info@proteccionbogota.org', 'Director2026*', 'Protección Animal Bogotá', '@proteccionbogota', 'Bienestar animal en Bogotá', 'Ciudad protectora de animales');

UPDATE fundacion
SET password = 'huellitas123'
WHERE correo = 'contacto@huellitacallejeras.org';

INSERT IGNORE INTO sede (id_sed, id_fun, nom_se, localidad, barrio, direc, tel) VALUES
(1, 1, 'Sede Chapinero', 'Chapinero', 'Chapinero Central', 'Calle 57 # 13-20', '3104567890'),
(2, 2, 'Sede Teusaquillo', 'Teusaquillo', 'Teusaquillo Centro', 'Calle 39 # 19-15', '3201234567');

INSERT IGNORE INTO cliente (id_cli, nom, ape, doc, correo, password, tel, fec_na) VALUES
(1, 'Andrés Felipe', 'Silva', '1030303030', 'andres.silva@correo.com', 'Cliente2026*', '3222222222', NULL),
(2, 'Valentina', 'Ríos', '1040404040', 'valentina.rios@correo.com', 'Cliente2026*', '3333333333', NULL);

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