const assert = require('node:assert/strict');
const test = require('node:test');

const poolPath = require.resolve('../src/config/db');
const controllerPath = require.resolve('../src/controllers/auth.controller');
const mensajeBloqueo = 'Cuenta bloqueada por 3 intentos fallidos. Intenta nuevamente en 15 minutos.';

async function probarCuentaBloqueada(tipoCuenta) {
  const llamadas = [];
  let conexionesAdquiridas = 0;
  let conexionLiberada = false;

  const connection = {
    async query(sql) {
      llamadas.push(sql);

      if (sql.includes('SELECT id_cli FROM cliente')) {
        return tipoCuenta === 'cliente' ? [[{ id_cli: 17 }], []] : [[], []];
      }
      if (sql.includes('SELECT id_emp FROM empleado')) {
        return tipoCuenta === 'empleado' ? [[{ id_emp: 24 }], []] : [[], []];
      }
      if (sql.includes('SELECT @estado AS estado, @id_cli AS id')) {
        return [[{ estado: 'CUENTA_BLOQUEADA', id: 17 }], []];
      }
      if (sql.includes('SELECT @estado AS estado, @id_emp AS id')) {
        return [[{ estado: 'CUENTA_BLOQUEADA', id: 24, rol_bd: 'Administrador' }], []];
      }

      return [[], []];
    },
    release() {
      conexionLiberada = true;
    },
  };

  const poolOriginal = require.cache[poolPath];
  const controllerOriginal = require.cache[controllerPath];
  const jwtSecretOriginal = process.env.JWT_SECRET;
  require.cache[poolPath] = {
    exports: {
      async getConnection() {
        conexionesAdquiridas += 1;
        return connection;
      },
    },
  };
  delete require.cache[controllerPath];
  process.env.JWT_SECRET = 'test-secret';

  try {
    const { login } = require(controllerPath);
    const response = {
      statusCode: 200,
      status(code) {
        this.statusCode = code;
        return this;
      },
      json(body) {
        this.body = body;
        return this;
      },
    };

    await login({ body: { email: 'demo@example.com', password: 'bad-password' } }, response);

    assert.equal(response.statusCode, 423);
    assert.deepEqual(response.body, { mensaje: mensajeBloqueo });
    assert.equal(conexionesAdquiridas, 1);
    assert.equal(conexionLiberada, true);
    assert.ok(llamadas.some((sql) => sql.includes(`CALL sp_login_${tipoCuenta}`)));
  } finally {
    delete require.cache[controllerPath];
    if (controllerOriginal) require.cache[controllerPath] = controllerOriginal;
    if (poolOriginal) require.cache[poolPath] = poolOriginal;
    else delete require.cache[poolPath];
    if (jwtSecretOriginal === undefined) delete process.env.JWT_SECRET;
    else process.env.JWT_SECRET = jwtSecretOriginal;
  }
}

test('cliente bloqueado recibe el mensaje exacto y libera su conexión MySQL', async () => {
  await probarCuentaBloqueada('cliente');
});

test('empleado bloqueado recibe el mensaje exacto y libera su conexión MySQL', async () => {
  await probarCuentaBloqueada('empleado');
});
