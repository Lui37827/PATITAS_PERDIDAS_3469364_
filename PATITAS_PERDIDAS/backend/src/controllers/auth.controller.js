/**
 * Aqui vive la logica de negocio del login recibir email
 * y contraseña, buscar el usuario en mysql, comparar la contraseña
 * encriptada y devolver un token JWT si todo es correcto
 * las rutas (auth.routes.js)solo dicen cuando llegue tal data
 * peticion, llama a esta funcion la logica en si va aca (CRUD)
 */

// Libreria para encriptar y comparar la contraseña
const bcrypt = require('bcryptjs');
const { createHash, timingSafeEqual } = require('crypto');
//Libreria para crear (firmar) tokens JWT se sesion
const jwt = require('jsonwebtoken');
//pool para conexiones mysql condigurado en config/db.js
const pool = require('../config/db');
//Carga las variables de .env (JWT_SECRET, JWT_EXPIRES_IN )
require('dotenv').config();

async function verificarPassword(password, usuario) {
  const passwordGuardada = usuario.password;
  if (typeof passwordGuardada !== 'string' || !passwordGuardada) {
    return false;
  }

  if (usuario.password_salt) {
    if (!/^[a-f0-9]{64}$/i.test(passwordGuardada)) {
      return false;
    }

    const hashEsperado = createHash('sha256')
      .update(`${usuario.password_salt}${password}`)
      .digest();
    return timingSafeEqual(hashEsperado, Buffer.from(passwordGuardada, 'hex'));
  }

  if (/^\$2[aby]\$/.test(passwordGuardada)) {
    return bcrypt.compare(password, passwordGuardada);
  }

  const passwordIngresada = Buffer.from(password);
  const passwordAlmacenada = Buffer.from(passwordGuardada);
  return passwordIngresada.length === passwordAlmacenada.length
    && timingSafeEqual(passwordIngresada, passwordAlmacenada);
}

// post /api/auth/login
//Recibe {email, password} y devuelve {token, usuario}si son correctos
async function login(req, res) {
  try {
    //Extraemos el email y password de cuerpo (body) de la peticion,
    // que express.json() ya convirtio de JSON a objeto de javascript
    const { email, password } = req.body || {};

    // 1 validacion basica que no llegue al formulario vacio
    if (typeof email !== 'string' || typeof password !== 'string' || !email || !password) {
      return res.status(400).json({mensaje: 'El correo y la contraseña son obligatorias'});
    }

    const correo = email.trim().toLowerCase();
    const [columnasCuenta] = await pool.query(
      `SELECT TABLE_NAME, COLUMN_NAME FROM INFORMATION_SCHEMA.COLUMNS
       WHERE TABLE_SCHEMA = DATABASE()
         AND TABLE_NAME IN ('cliente', 'empleado')
         AND COLUMN_NAME IN ('password', 'password_hash', 'password_salt')`
    );
    const columnasPorTabla = new Map();
    for (const columna of columnasCuenta) {
      if (!columnasPorTabla.has(columna.TABLE_NAME)) {
        columnasPorTabla.set(columna.TABLE_NAME, new Set());
      }
      columnasPorTabla.get(columna.TABLE_NAME).add(columna.COLUMN_NAME);
    }

    const cuentas = [
      {
        tabla: 'cliente',
        id: 'id_cli',
        nombre: "CONCAT(nom, ' ', ape)",
        rol: "'persona'",
      },
      {
        tabla: 'empleado',
        id: 'id_emp',
        nombre: "CONCAT(nom, ' ', ape)",
        rol: "CASE WHEN UPPER(rol) = 'ADMINISTRADOR' THEN 'admin' ELSE 'fundacion' END",
      },
    ];

    const consultasCuenta = cuentas
      .filter((cuenta) => {
        const columnas = columnasPorTabla.get(cuenta.tabla);
        return columnas?.has('password_hash') || columnas?.has('password');
      })
      .map((cuenta) => {
        const columnas = columnasPorTabla.get(cuenta.tabla);
        const password = columnas.has('password_hash') ? 'password_hash' : 'password';
        const salt = columnas.has('password_salt') ? 'password_salt' : 'NULL';
        return `SELECT ${cuenta.id} AS id, ${cuenta.nombre} AS nombre,
                       correo AS email, ${password} AS password, ${salt} AS password_salt,
                       ${cuenta.rol} AS rol
                FROM ${cuenta.tabla} WHERE LOWER(correo) = ?`;
      });

    if (consultasCuenta.length === 0) {
      return res.status(503).json({
        mensaje: 'La base de datos aún no tiene configuradas las contraseñas. Ejecuta backend/DATABASE/seguridad.sql.',
      });
    }

    const [filas] = await pool.query(
      `${consultasCuenta.join(' UNION ALL ')} LIMIT 1`,
      consultasCuenta.map(() => correo)
    );

    // Si no encuentro ninguna fila, el correo no existe
    if (filas.length === 0) {
      return res.status(401).json ({mensaje: "Correo o contraseña incorrectos" });
    }

    // pool.query con SELECT siempre delvuelve un arreglo de filas; como
    // buscamos por email (unico), nos quedamos con la primera fila y unica fila
    const usuario = filas[0];

    // Compara con el formato de contraseña usado por la tabla del usuario.
    const passwordCorrecta = await verificarPassword(password, usuario);
    if (!passwordCorrecta) {
      return res.status(401).json({
        mensaje: 'Correo o contraseña incorrectos'
      });
    }

    /**
     * generar el token JWT que el frontend guardara para
     * demostrar, en cada peticion futura que ya inicio sesion
     */
    if (!process.env.JWT_SECRET) {
      throw new Error('JWT_SECRET no está configurado');
    }

    const token = jwt.sign(
      { id: usuario.id, email: usuario.email, rol: usuario.rol },
      process.env.JWT_SECRET,
      { expiresIn: process.env.JWT_EXPIRES_IN || '8h'}
    );

    /**
     * Responder token con los datos publicos del usuario
     * NUNCA se devuelve el hash de la contraseña al frontend 
     */
    return res.json ({
      token,
      usuario:{
          id: usuario.id,
          nombre:usuario.nombre,
          email:usuario.email,
          rol:usuario.rol,
      },
    });

  } catch (error){
    // cualquier error inesperado (por ejemplo el mysql este apagado)
    // cae aqui en vez de tumbar el servidor
    console.error('error en login:',error);
    return res.status(500).json({mensaje:'error del servidor al iniciar sesion'});
  }
}

// GET /api/auth/perfil
// Ruta protegida de ejemplo solo responde a personas si el middleware
// verificartoken confirmo que el token es valido
async function perfil(req,res){
  // Req.usuario fue puesto por el middleware verificar token
  return res.json({usuario: req.usuario})
}

//Exportamos ambas funciones para
//authroutes.js pueda conectarlas
//con las urls correspondientes
module.exports = { login, perfil };


