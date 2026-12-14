const assert = require('node:assert/strict');
const test = require('node:test');

const poolPath = require.resolve('../src/config/db');
const controllerPath = require.resolve('../src/controllers/registro.controller');

async function registrarConPoolSimulado(body, { duplicado = false } = {}) {
  const llamadas = [];
  let commits = 0;
  let rollbacks = 0;
  let liberada = false;
  const connection = {
    async beginTransaction() {},
    async commit() {
      commits += 1;
    },
    async rollback() {
      rollbacks += 1;
    },
    async query(sql, parametros) {
      llamadas.push({ sql, parametros });
      if (sql.includes('SELECT id_cli FROM cliente')) {
        return [duplicado ? [{ id_cli: 9 }] : [], []];
      }
      if (sql.includes('SELECT id_emp FROM empleado')) {
        return [[], []];
      }
      if (sql.includes('SELECT id_fun FROM fundacion')) {
        return [[], []];
      }
      if (sql.includes('INSERT INTO cliente')) {
        return [{ insertId: 12 }, []];
      }
      if (sql.includes('INSERT INTO empleado')) {
        return [{ insertId: 34 }, []];
      }
      if (sql.includes('INSERT INTO fundacion')) {
        return [{ insertId: 56 }, []];
      }
      return [{ insertId: 1 }, []];
    },
    release() {
      liberada = true;
    },
  };

  const poolOriginal = require.cache[poolPath];
  const controllerOriginal = require.cache[controllerPath];
  require.cache[poolPath] = {
    exports: {
      async getConnection() {
        return connection;
      },
    },
  };
  delete require.cache[controllerPath];

  try {
    const { registrar } = require(controllerPath);
    const response = {
      statusCode: 200,
      status(code) {
        this.statusCode = code;
        return this;
      },
      json(data) {
        this.body = data;
        return this;
      },
    };

    await registrar({ body }, response);
    return { response, llamadas, commits, rollbacks, liberada };
  } finally {
    delete require.cache[controllerPath];
    if (controllerOriginal) require.cache[controllerPath] = controllerOriginal;
    if (poolOriginal) require.cache[poolPath] = poolOriginal;
    else delete require.cache[poolPath];
  }
}

const privacidadAceptada = {
  correo: 'persona@correo.com',
  password: 'Clave123*',
  doc: '12345678',
  privacidad: true,
};

test('registra una persona con transacción y datos persistidos en MySQL', async () => {
  const { response, llamadas, commits, rollbacks, liberada } = await registrarConPoolSimulado({
    ...privacidadAceptada,
    rol: 'persona',
    nom: 'Ana',
    ape: 'Pérez',
    localidad: 'Bogotá',
  });

  assert.equal(response.statusCode, 201);
  assert.equal(response.body.usuario.rol, 'persona');
  assert.equal(commits, 1);
  assert.equal(rollbacks, 0);
  assert.equal(liberada, true);
  const insert = llamadas.find(({ sql }) => sql.includes('INSERT INTO cliente'));
  assert.ok(insert);
  assert.equal(insert.parametros[3], 'persona@correo.com');
  assert.match(insert.parametros[7], /^[a-f\d]{64}$/);
  assert.match(insert.parametros[8], /^[a-f\d]{64}$/);
});

test('registra la fundación, su responsable y su sede en la misma transacción', async () => {
  const { response, llamadas, commits, rollbacks } = await registrarConPoolSimulado({
    ...privacidadAceptada,
    rol: 'fundacion',
    nombreFundacion: 'Patitas Felices',
    tipoFundacion: 'Rescate y rehabilitación',
    responsable: 'Ana Pérez',
    nit: '900123456-1',
    tel: '+57 310 000 0000',
    localidad: 'Suba',
  });

  assert.equal(response.statusCode, 201);
  assert.equal(response.body.usuario.rol, 'fundacion');
  assert.equal(commits, 1);
  assert.equal(rollbacks, 0);
  assert.ok(llamadas.some(({ sql }) => sql.includes('INSERT INTO empleado')));
  assert.ok(llamadas.some(({ sql }) => sql.includes('INSERT INTO fundacion')));
  assert.ok(llamadas.some(({ sql }) => sql.includes('INSERT INTO sede')));
});

test('rechaza correo o documento duplicado sin crear una cuenta', async () => {
  const { response, llamadas, commits, rollbacks } = await registrarConPoolSimulado({
    ...privacidadAceptada,
    rol: 'persona',
    nom: 'Ana',
    ape: 'Pérez',
    localidad: 'Bogotá',
  }, { duplicado: true });

  assert.equal(response.statusCode, 409);
  assert.equal(commits, 0);
  assert.equal(rollbacks, 1);
  assert.equal(llamadas.some(({ sql }) => sql.includes('INSERT INTO cliente')), false);
});
