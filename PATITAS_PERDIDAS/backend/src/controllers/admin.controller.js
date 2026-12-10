const pool = require('../config/db');

async function dashboard(req, res) {
  try {
    const [
      [clientes],
      [fundaciones],
      [mascotasPerdidas],
      [adopciones],
      [eventos],
      [reportes],
    ] = await Promise.all([
      pool.query(
        `SELECT id_cli AS id, CONCAT(nom, ' ', ape) AS nombre, correo,
                tel AS telefono, doc AS documento, fec_na AS fechaNacimiento
         FROM cliente
         ORDER BY id_cli DESC`
      ),
      pool.query(
        `SELECT f.id_fun AS id, f.nom AS nombre, f.nit, f.correo,
                f.tel AS telefono, f.mision,
                CONCAT_WS(' ', e.nom, e.ape) AS responsable,
                COUNT(DISTINCT s.id_sed) AS sedes,
                COALESCE(GROUP_CONCAT(DISTINCT s.localidad ORDER BY s.localidad SEPARATOR ', '), '') AS localidades
         FROM fundacion f
         LEFT JOIN empleado e ON e.id_emp = f.id_emp
         LEFT JOIN sede s ON s.id_fun = f.id_fun
         GROUP BY f.id_fun, f.nom, f.nit, f.correo, f.tel, f.mision, e.nom, e.ape
         ORDER BY f.nom`
      ),
      pool.query(
        `SELECT m.id_mp AS id, COALESCE(NULLIF(m.m_nom, ''), CONCAT(m.especie, ' sin nombre')) AS mascota,
                m.especie, m.raza, m.estado, m.localidad, m.barrio,
                CONCAT_WS(' ', c.nom, c.ape) AS reportadoPor, m.fh_p AS fecha
         FROM mac_pr m
         LEFT JOIN cliente c ON c.id_cli = m.id_cli
         ORDER BY m.fh_p DESC, m.id_mp DESC`
      ),
      pool.query(
        `SELECT p.id_pa AS id, m.m_nom AS mascota, m.especie,
                CONCAT_WS(' ', c.nom, c.ape) AS solicitante,
                COALESCE(f.nom, 'Sin fundación asignada') AS fundacion,
                p.estado, p.fh_i AS fecha, p.observacion
         FROM proc_adp p
         INNER JOIN mac_ad m ON m.id_adp = p.id_adp
         INNER JOIN cliente c ON c.id_cli = p.id_cli
         LEFT JOIN sede s ON s.id_sed = m.id_sed
         LEFT JOIN fundacion f ON f.id_fun = s.id_fun
         ORDER BY p.fh_i DESC, p.id_pa DESC`
      ),
      pool.query(
        `SELECT e.id_ev AS id, e.ev_nom AS nombre, e.estado, e.direc AS direccion,
                e.fh_i AS fechaInicio, e.fh_f AS fechaFin,
                s.nom_se AS sede, s.localidad, f.nom AS fundacion
         FROM evento e
         INNER JOIN sede s ON s.id_sed = e.id_sed
         INNER JOIN fundacion f ON f.id_fun = s.id_fun
         ORDER BY e.fh_i DESC, e.id_ev DESC`
      ),
      pool.query(
        `SELECT r.id_rm AS id, r.tipo_reporte AS tipo, m.m_nom AS mascota,
                m.especie, r.localidad, r.barrio,
                CONCAT_WS(' ', c.nom, c.ape) AS reportadoPor,
                r.fh_reporte AS fecha
         FROM reporte_mascota r
         INNER JOIN mac_pr m ON m.id_mp = r.id_mp
         LEFT JOIN cliente c ON c.id_cli = r.id_cli
         ORDER BY r.fh_reporte DESC, r.id_rm DESC`
      ),
    ]);

    const reactivaciones = [];
    const resumen = {
      clientes: clientes.length,
      fundaciones: fundaciones.length,
      mascotasPerdidas: mascotasPerdidas.filter((mascota) => mascota.estado === 'Perdida').length,
      mascotasEncontradas: mascotasPerdidas.filter((mascota) => mascota.estado === 'Encontrada').length,
      solicitudesAdopcion: adopciones.length,
      adopcionesAprobadas: adopciones.filter((solicitud) => solicitud.estado === 'Aceptada').length,
      eventosActivos: eventos.filter((evento) => evento.estado === 'Activo').length,
      reportes: reportes.length,
      reactivaciones: reactivaciones.length,
    };

    return res.json({
      resumen,
      clientes,
      fundaciones,
      mascotasPerdidas,
      adopciones,
      eventos,
      reportes,
      reactivaciones,
    });
  } catch (error) {
    console.error('Error cargando datos del panel administrativo:', error);
    return res.status(500).json({ mensaje: 'No se pudieron cargar los datos del panel administrativo.' });
  }
}

module.exports = { dashboard };
