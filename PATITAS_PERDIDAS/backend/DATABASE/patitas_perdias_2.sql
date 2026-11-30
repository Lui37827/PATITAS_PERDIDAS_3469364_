USE patitas_perdidas_bd;

-- 5. Datos base y de prueba
INSERT INTO vacunas (id_VC, vacuna) VALUES
(1, 'Rabia'),
(2, 'Parvovirus'),
(3, 'Triple Felina');

INSERT INTO director (id_di, nom_Di, ape_di, doc, tel, correo, fec_na) VALUES
(1, 'Mariana', 'Gutiérrez', '1020202020', '3111111111', 'mariana@huellitascallejeras.org', NULL),
(2, 'Carlos', 'Mendoza', '1020202021', '3201234567', 'info@proteccionbogota.org', NULL);

INSERT INTO fundacion (id_Fun, id_Di, nit, tel, correo, nom, red_S, mision, vision) VALUES
(1, 1, '900987123-1', '3104567890', 'contacto@huellitascallejeras.org', 'Fundación Huellitas Callejeras', '@huellitascallejeras', 'Rescate y adopción responsable', 'Cero animales en situación de calle'),
(2, 2, '900654321-9', '3201234567', 'info@proteccionbogota.org', 'Protección Animal Bogotá', '@proteccionbogota', 'Bienestar animal en Bogotá', 'Ciudad protectora de animales');

INSERT INTO sede (id_Sed, id_Fun, nom_Se, localidad, barrio, direc, tel) VALUES
(1, 1, 'Sede Chapinero', 'Chapinero', 'Chapinero Central', 'Calle 57 # 13-20', '3104567890'),
(2, 2, 'Sede Teusaquillo', 'Teusaquillo', 'Teusaquillo Centro', 'Calle 39 # 19-15', '3201234567');

INSERT INTO cliente (id_cli, nom, ape, doc, correo, tel, fec_na) VALUES
(1, 'Andrés Felipe', 'Silva', '1030303030', 'andres.silva@correo.com', '3222222222', NULL),
(2, 'Valentina', 'Ríos', '1040404040', 'valentina.rios@correo.com', '3333333333', NULL);

INSERT INTO mac_ad (id_Adp, id_Sed, m_Nom, especie, raza, sexo, estado, edad, foto, fh_P_A, fh_A_T, descri, esteril, dpara) VALUES
(1, 1, 'Firulais', 'Perro', 'Criollo / Mestizo', 'Macho', 'Disponible', NULL, NULL, '2026-10-01 09:00:00', NULL, 'Perro muy activo, cariñoso y de color café claro. Tamaño mediano.', 1, 1),
(2, 1, 'Luna', 'Gato', 'Criollo / Mestizo', 'Hembra', 'Disponible', NULL, NULL, '2026-10-02 10:30:00', NULL, 'Gatica tricolor juguetona y muy tranquila. Tamaño pequeño.', 1, 1),
(3, 2, 'Max', 'Perro', 'Labrador Retriever', 'Macho', 'Disponible', NULL, NULL, '2026-10-03 11:15:00', NULL, 'Labrador noble, le encanta jugar con la pelota. Tamaño grande.', 1, 1);

INSERT INTO mac_ad_vacunas (Mac_ADid_Adp, Vacunasid_VC) VALUES
(1, 1),
(2, 3),
(3, 1);

INSERT INTO proc_adp (id_PA, id_CL, id_Adp, estado, direc, observacion, condicion) VALUES
(1, 1, 1, 'Pendiente', 'Calle 60 # 10-20', 'Visita domiciliaria programada', 'Apartamento - Sin otras mascotas'),
(2, 2, 2, 'En revisión', 'Carrera 15 # 45-12', 'En revisión de documentos', 'Casa - Con otras mascotas');

ALTER TABLE cliente ADD COLUMN password VARCHAR(255) NOT NULL AFTER correo;
ALTER TABLE director ADD COLUMN password VARCHAR(255) NOT NULL AFTER correo;