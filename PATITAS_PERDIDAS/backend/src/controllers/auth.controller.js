/**
 * Aquí vive la lógica de negocio del login: recibir email y contraseña,
 * ejecutar los procedimientos almacenados en MySQL (con bloqueo por intentos),
 * consultar los datos públicos del usuario y devolver un token JWT.
 */

const jwt = require('jsonwebtoken');
const pool = require('../config/db');
require('dotenv').config();

// POST /api/auth/login
// Recibe { email, password } y devuelve { token, usuario } si son correctos
async function login(req, res) {
  let connection;

  try {
    const { email, password } = req.body || {};

    if (typeof email !== 'string' || typeof password !== 'string' || !email.trim() || !password) {
      return res.status(400).json({ mensaje: 'El correo y la contraseña son obligatorias' });
    }

    if (!process.env.JWT_SECRET) {
      throw new Error('JWT_SECRET no está configurado');
    }

    const correo = email.trim().toLowerCase();
    connection = await pool.getConnection();

    // 1. Verificar si el correo pertenece a un cliente (persona)
    const [[esCliente]] = await connection.query(
      'SELECT id_cli FROM cliente WHERE LOWER(correo) = ? LIMIT 1',
      [correo]
    );

    if (esCliente) {
      await connection.query('CALL sp_login_cliente(?, ?, @estado, @id_cli)', [correo, password]);
      const [[out]] = await connection.query('SELECT @estado AS estado, @id_cli AS id');

      if (out.estado === 'CUENTA_BLOQUEADA') {
        return res.status(423).json({
          mensaje: 'Cuenta bloqueada por 3 intentos fallidos. Intenta nuevamente en 15 minutos.',
        });
      }

      if (out.estado !== 'OK' || !out.id) {
        return res.status(401).json({ mensaje: 'Correo o contraseña incorrectos' });
      }

      const [[cliente]] = await connection.query(
        `SELECT id_cli AS id, CONCAT(nom, ' ', ape) AS nombre, correo AS email, 'persona' AS rol
         FROM cliente
         WHERE id_cli = ?
         LIMIT 1`,
        [out.id]
      );

      const token = jwt.sign(
        { id: cliente.id, email: cliente.email, rol: cliente.rol },
        process.env.JWT_SECRET,
        { expiresIn: process.env.JWT_EXPIRES_IN || '8h' }
      );

      return res.json({
        token,
        usuario: cliente,
      });
    }

    // 2. Verificar si el correo pertenece a un empleado (fundación / administración)
    const [[esEmpleado]] = await connection.query(
      'SELECT id_emp FROM empleado WHERE LOWER(correo) = ? LIMIT 1',
      [correo]
    );

    if (esEmpleado) {
      await connection.query('CALL sp_login_empleado(?, ?, @estado, @id_emp, @rol_bd)', [
        correo,
        password,
      ]);
      const [[out]] = await connection.query(
        'SELECT @estado AS estado, @id_emp AS id, @rol_bd AS rol_bd'
      );

      if (out.estado === 'CUENTA_BLOQUEADA') {
        return res.status(423).json({
          mensaje: 'Cuenta bloqueada por 3 intentos fallidos. Intenta nuevamente en 15 minutos.',
        });
      }

      if (out.estado !== 'OK' || !out.id) {
        return res.status(401).json({ mensaje: 'Correo o contraseña incorrectos' });
      }

      const rolesPorRolBD = {
        ADMINISTRADOR: 'admin',
        DIRECTOR: 'fundacion',
        EMPLEADO: 'fundacion',
      };
      const rolNormalizado = rolesPorRolBD[String(out.rol_bd || '').trim().toUpperCase()];

      if (!rolNormalizado) {
        return res.status(403).json({ mensaje: 'El rol de esta cuenta no está habilitado para iniciar sesión' });
      }

      const [[empleado]] = await connection.query(
        `SELECT id_emp AS id, CONCAT(nom, ' ', ape) AS nombre, correo AS email, rol AS rol_original
         FROM empleado
         WHERE id_emp = ?
         LIMIT 1`,
        [out.id]
      );

      const usuario = {
        id: empleado.id,
        nombre: empleado.nombre,
        email: empleado.email,
        rol: rolNormalizado,
        rolOriginal: empleado.rol_original,
      };

      const token = jwt.sign(
        { id: usuario.id, email: usuario.email, rol: usuario.rol },
        process.env.JWT_SECRET,
        { expiresIn: process.env.JWT_EXPIRES_IN || '8h' }
      );

      return res.json({
        token,
        usuario,
      });
    }

    return res.status(401).json({ mensaje: 'Correo o contraseña incorrectos' });
  } catch (error) {
    console.error('error en login:', error);
    return res.status(500).json({ mensaje: 'error del servidor al iniciar sesion' });
  } finally {
    if (connection) connection.release();
  }
}

// GET /api/auth/perfil
async function perfil(req, res) {
  return res.json({ usuario: req.usuario });
}

module.exports = { login, perfil };