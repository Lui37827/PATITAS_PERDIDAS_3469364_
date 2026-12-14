const pool = require('../config/db');
const { hashPassword } = require('../utils/password');

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function texto(valor) {
  return typeof valor === 'string' ? valor.trim() : '';
}

function validarTelefono(valor, obligatorio = false) {
  const telefono = texto(valor).replace(/[\s()-]/g, '');
  if ((!telefono && obligatorio) || (telefono && !/^\+?\d{7,14}$/.test(telefono))) {
    return null;
  }
  return telefono || null;
}

function validarFecha(fecha) {
  if (!fecha) return true;
  if (!/^\d{4}-\d{2}-\d{2}$/.test(fecha)) return false;
  const valor = new Date(`${fecha}T00:00:00Z`);
  return !Number.isNaN(valor.getTime()) && valor.toISOString().slice(0, 10) === fecha;
}

function validarDatos(body) {
  const rol = texto(body?.rol).toLowerCase();
  const correo = texto(body?.correo).toLowerCase();
  const password = typeof body?.password === 'string' ? body.password : '';

  if (!['persona', 'fundacion'].includes(rol)) {
    return { error: 'Selecciona un tipo de cuenta válido.' };
  }
  if (!correo || correo.length > 100 || !EMAIL_PATTERN.test(correo)) {
    return { error: 'Ingresa un correo electrónico válido.' };
  }
  if (password.length < 6 || password.length > 255) {
    return { error: 'La contraseña debe tener entre 6 y 255 caracteres.' };
  }
  if (body?.privacidad !== true) {
    return { error: 'Debes aceptar la política de privacidad y los términos.' };
  }

  const doc = texto(body?.doc);
  if (!doc || doc.length > 20) {
    return { error: 'Ingresa un documento válido (máximo 20 caracteres).' };
  }

  if (rol === 'persona') {
    const nom = texto(body?.nom);
    const ape = texto(body?.ape);
    const tel = validarTelefono(body?.tel);
    const fecNa = texto(body?.fec_na) || null;
    const localidad = texto(body?.localidad);

    if (!nom || nom.length > 50 || !ape || ape.length > 50) {
      return { error: 'Ingresa un nombre y apellido válidos.' };
    }
    if (texto(body?.tel) && !tel) {
      return { error: 'Ingresa un teléfono válido.' };
    }
    if (!validarFecha(fecNa)) {
      return { error: 'La fecha de nacimiento no es válida.' };
    }
    if (!localidad || localidad.length > 50) {
      return { error: 'Selecciona una localidad válida.' };
    }

    return {
      datos: { rol, correo, password, doc, nom, ape, tel, fecNa, localidad },
    };
  }

  const nombreFundacion = texto(body?.nombreFundacion);
  const tipoFundacion = texto(body?.tipoFundacion);
  const responsable = texto(body?.responsable).split(/\s+/);
  const nit = texto(body?.nit);
  const tel = validarTelefono(body?.tel, true);
  const localidad = texto(body?.localidad);

  if (!nombreFundacion || nombreFundacion.length > 80) {
    return { error: 'Ingresa un nombre de fundación válido.' };
  }
  if (!tipoFundacion || tipoFundacion.length > 80) {
    return { error: 'Selecciona un tipo de fundación válido.' };
  }
  if (responsable.length < 2 || responsable[0].length > 50 || responsable.slice(1).join(' ').length > 50) {
    return { error: 'Ingresa el nombre y apellido del responsable.' };
  }
  if (!nit || nit.length > 20) {
    return { error: 'Ingresa un NIT válido (máximo 20 caracteres).' };
  }
  if (!tel) {
    return { error: 'Ingresa un teléfono válido para la fundación.' };
  }
  if (!localidad || localidad.length > 50) {
    return { error: 'Selecciona una localidad válida.' };
  }

  return {
    datos: {
      rol,
      correo,
      password,
      doc,
      nombreFundacion,
      tipoFundacion,
      responsableNom: responsable[0],
      responsableApe: responsable.slice(1).join(' '),
      nit,
      tel,
      localidad,
    },
  };
}

async function correoODocumentoRegistrado(connection, correo, doc, nit) {
  const [[cliente]] = await connection.query(
    'SELECT id_cli FROM cliente WHERE LOWER(correo) = ? OR doc = ? LIMIT 1',
    [correo, doc]
  );
  const [[empleado]] = await connection.query(
    'SELECT id_emp FROM empleado WHERE LOWER(correo) = ? OR doc = ? LIMIT 1',
    [correo, doc]
  );
  const [[fundacion]] = await connection.query(
    'SELECT id_fun FROM fundacion WHERE LOWER(correo) = ? OR (? IS NOT NULL AND nit = ?) LIMIT 1',
    [correo, nit || null, nit || null]
  );
  return Boolean(cliente || empleado || fundacion);
}

async function registrar(req, res) {
  const validacion = validarDatos(req.body || {});
  if (validacion.error) {
    return res.status(400).json({ mensaje: validacion.error });
  }

  const datos = validacion.datos;
  let connection;
  let transaccionIniciada = false;

  try {
    connection = await pool.getConnection();
    await connection.beginTransaction();
    transaccionIniciada = true;

    if (await correoODocumentoRegistrado(connection, datos.correo, datos.doc, datos.nit)) {
      await connection.rollback();
      transaccionIniciada = false;
      return res.status(409).json({ mensaje: 'El correo o documento ya está registrado.' });
    }

    const { salt, hash } = hashPassword(datos.password);
    let usuario;

    if (datos.rol === 'persona') {
      const [resultado] = await connection.query(
        `INSERT INTO cliente
           (nom, ape, doc, correo, tel, fec_na, localidad, password_hash, password_salt)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          datos.nom,
          datos.ape,
          datos.doc,
          datos.correo,
          datos.tel,
          datos.fecNa,
          datos.localidad,
          hash,
          salt,
        ]
      );
      usuario = {
        id: resultado.insertId,
        nombre: `${datos.nom} ${datos.ape}`,
        email: datos.correo,
        rol: 'persona',
      };
    } else {
      const [resultadoEmpleado] = await connection.query(
        `INSERT INTO empleado
           (nom, ape, doc, rol, correo, tel, password_hash, password_salt)
         VALUES (?, ?, ?, 'Director', ?, ?, ?, ?)`,
        [
          datos.responsableNom,
          datos.responsableApe,
          datos.doc,
          datos.correo,
          datos.tel,
          hash,
          salt,
        ]
      );
      const [resultadoFundacion] = await connection.query(
        `INSERT INTO fundacion
           (id_emp, nit, tel, correo, nom, tipo_fundacion, estado)
         VALUES (?, ?, ?, ?, ?, ?, 'En revisión')`,
        [
          resultadoEmpleado.insertId,
          datos.nit,
          datos.tel,
          datos.correo,
          datos.nombreFundacion,
          datos.tipoFundacion,
        ]
      );
      await connection.query(
        `INSERT INTO sede (id_fun, nom_se, localidad, barrio, tel)
         VALUES (?, 'Sede principal', ?, 'Por definir', ?)`,
        [resultadoFundacion.insertId, datos.localidad, datos.tel]
      );
      usuario = {
        id: resultadoEmpleado.insertId,
        nombre: `${datos.responsableNom} ${datos.responsableApe}`,
        email: datos.correo,
        rol: 'fundacion',
      };
    }

    await connection.commit();
    transaccionIniciada = false;
    return res.status(201).json({
      mensaje: datos.rol === 'fundacion'
        ? 'Registro guardado en MySQL. La fundación quedó en revisión; ya puedes iniciar sesión.'
        : 'Registro guardado en MySQL. Ya puedes iniciar sesión.',
      usuario,
    });
  } catch (error) {
    if (connection && transaccionIniciada) {
      try {
        await connection.rollback();
      } catch (rollbackError) {
        console.error('error al revertir el registro:', rollbackError.code || rollbackError.message);
      }
    }
    if (error.code === 'ER_DUP_ENTRY') {
      return res.status(409).json({ mensaje: 'El correo o documento ya está registrado.' });
    }
    console.error('error en registro:', error.code || error.message);
    return res.status(500).json({ mensaje: 'No se pudo guardar el registro en la base de datos.' });
  } finally {
    if (connection) connection.release();
  }
}

module.exports = { registrar };
