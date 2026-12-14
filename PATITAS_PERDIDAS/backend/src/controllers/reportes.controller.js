const { URL } = require('url');
const pool = require('../config/db');

const SEXOS_PERMITIDOS = new Set(['Hembra', 'Macho', 'Desconocido']);

function texto(valor) {
  return typeof valor === 'string' ? valor.trim() : '';
}

async function listarMascotasPerdidas(req, res) {
  try {
    const [reportes] = await pool.query(
      `SELECT id_mp AS id, m_nom AS titulo, especie, raza, sexo,
              'Activa' AS estado, localidad, barrio,
              CONCAT_WS(', ', barrio, localidad) AS lugar,
              direc AS direccion, foto, edad, fh_p AS fecha,
              descri AS descripcion
       FROM mac_pr
       WHERE estado = 'Perdida'
       ORDER BY fh_p DESC, id_mp DESC`
    );

    return res.json({ reportes });
  } catch (error) {
    console.error('Error consultando mascotas perdidas:', error);
    return res.status(500).json({ mensaje: 'No se pudieron cargar los reportes de mascotas perdidas.' });
  }
}

async function crearReporteMascotaPerdida(req, res) {
  const datos = {
    nombre: texto(req.body?.nombre),
    especie: texto(req.body?.especie),
    raza: texto(req.body?.raza),
    sexo: texto(req.body?.sexo),
    localidad: texto(req.body?.localidad),
    barrio: texto(req.body?.barrio),
    direccion: texto(req.body?.direccion),
    foto: texto(req.body?.foto),
    edad: texto(req.body?.edad),
    descripcion: texto(req.body?.descripcion),
  };

  if (!datos.nombre || !datos.especie || !datos.raza || !datos.localidad || !datos.barrio || !datos.foto) {
    return res.status(400).json({ mensaje: 'Completa el nombre, especie, raza, localidad, barrio y foto.' });
  }

  if (!SEXOS_PERMITIDOS.has(datos.sexo)) {
    return res.status(400).json({ mensaje: 'Selecciona un sexo válido para la mascota.' });
  }

  const limites = [
    ['nombre', 50],
    ['especie', 30],
    ['raza', 100],
    ['localidad', 50],
    ['barrio', 60],
    ['direccion', 150],
    ['foto', 255],
    ['edad', 30],
  ];
  const campoFueraDeLimite = limites.find(([campo, limite]) => datos[campo].length > limite);
  if (campoFueraDeLimite) {
    return res.status(400).json({
      mensaje: `El campo ${campoFueraDeLimite[0]} supera el máximo de ${campoFueraDeLimite[1]} caracteres.`,
    });
  }

  let urlFoto;
  try {
    urlFoto = new URL(datos.foto);
  } catch {
    return res.status(400).json({ mensaje: 'Ingresa una URL válida para la foto.' });
  }
  if (!['http:', 'https:'].includes(urlFoto.protocol)) {
    return res.status(400).json({ mensaje: 'La foto debe tener una URL HTTP o HTTPS.' });
  }

  try {
    const [resultado] = await pool.query(
      `INSERT INTO mac_pr
        (id_cli, m_nom, especie, raza, sexo, estado, localidad, barrio, direc, foto, edad, descri)
       VALUES (?, ?, ?, ?, ?, 'Perdida', ?, ?, ?, ?, ?, ?)`,
      [
        req.usuario.id,
        datos.nombre,
        datos.especie,
        datos.raza,
        datos.sexo,
        datos.localidad,
        datos.barrio,
        datos.direccion || null,
        datos.foto,
        datos.edad || null,
        datos.descripcion || null,
      ]
    );

    return res.status(201).json({
      mensaje: 'El reporte de mascota perdida se publicó correctamente.',
      id: resultado.insertId,
    });
  } catch (error) {
    console.error('Error publicando reporte de mascota perdida:', error);
    return res.status(500).json({ mensaje: 'No se pudo publicar el reporte.' });
  }
}

module.exports = { listarMascotasPerdidas, crearReporteMascotaPerdida };
