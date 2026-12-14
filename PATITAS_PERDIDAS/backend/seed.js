const pool = require('./src/config/db');
const { hashPassword } = require('./src/utils/password');

const CUENTAS_DEMO = [
  {
    tabla: 'cliente',
    idColumna: 'id_cli',
    correo: 'andres.silva@correo.com',
    password: 'Cliente123*',
    insert: {
      idEmp: null,
      nombre: 'Andrés',
      apellido: 'Silva',
      documento: 'DEMO-CLIENTE-001',
      telefono: null,
      fechaNacimiento: null,
    },
  },
  {
    tabla: 'empleado',
    idColumna: 'id_emp',
    correo: 'contacto@huellitacallejeras.org',
    password: 'Admin123*',
    rol: 'Director',
    insert: {
      nombre: 'Laura',
      apellido: 'Sánchez',
      documento: '2030303030',
      telefono: '3104567890',
    },
  },
  {
    tabla: 'empleado',
    idColumna: 'id_emp',
    correo: 'mariana@huellitacallejeros.org',
    password: 'Admin123*',
    rol: 'Administrador',
    insert: {
      nombre: 'Mariana',
      apellido: 'Administradora',
      documento: 'DEMO-MARIANA-001',
      telefono: null,
    },
  },
];

async function verificarCredenciales(connection, cuenta) {
  const [[resultado]] = await connection.query(
    `SELECT password_salt IS NOT NULL AS tiene_sal,
            SHA2(CONCAT(password_salt, ?), 256) = password_hash AS password_matches
     FROM ${cuenta.tabla}
     WHERE LOWER(correo) = LOWER(?)
     LIMIT 1`,
    [cuenta.password, cuenta.correo]
  );

  if (!resultado || Number(resultado.tiene_sal) !== 1 || Number(resultado.password_matches) !== 1) {
    throw new Error(`No se pudo verificar el hash demo de ${cuenta.correo}.`);
  }
}

async function guardarCuenta(connection, cuenta, usaTriggers) {
  const [[existente]] = await connection.query(
    `SELECT ${cuenta.idColumna} AS id
     FROM ${cuenta.tabla}
     WHERE LOWER(correo) = LOWER(?)
     LIMIT 1`,
    [cuenta.correo]
  );
  const { salt, hash } = hashPassword(cuenta.password);
  const passwordGuardado = usaTriggers ? cuenta.password : hash;

  if (existente) {
    const campos = ['password_hash = ?'];
    const parametros = [passwordGuardado];
    if (cuenta.rol) {
      campos.push('rol = ?');
      parametros.push(cuenta.rol);
    }
    if (!usaTriggers) {
      campos.push('password_salt = ?');
      parametros.push(salt);
    }
    campos.push('intentos_fallidos = 0', 'bloqueado_hasta = NULL');
    parametros.push(existente.id);

    await connection.query(
      `UPDATE ${cuenta.tabla}
       SET ${campos.join(', ')}
       WHERE ${cuenta.idColumna} = ?`,
      parametros
    );
    return;
  }

  if (cuenta.tabla === 'cliente') {
    const columnas = ['id_emp', 'nom', 'ape', 'doc', 'correo', 'tel', 'fec_na', 'password_hash'];
    const valores = [
      cuenta.insert.idEmp,
      cuenta.insert.nombre,
      cuenta.insert.apellido,
      cuenta.insert.documento,
      cuenta.correo,
      cuenta.insert.telefono,
      cuenta.insert.fechaNacimiento,
      passwordGuardado,
    ];
    if (!usaTriggers) {
      columnas.push('password_salt');
      valores.push(salt);
    }
    await connection.query(
      `INSERT INTO cliente (${columnas.join(', ')}) VALUES (${columnas.map(() => '?').join(', ')})`,
      valores
    );
    return;
  }

  const columnas = ['nom', 'ape', 'doc', 'rol', 'tel', 'correo', 'password_hash'];
  const valores = [
    cuenta.insert.nombre,
    cuenta.insert.apellido,
    cuenta.insert.documento,
    cuenta.rol,
    cuenta.insert.telefono,
    cuenta.correo,
    passwordGuardado,
  ];
  if (!usaTriggers) {
    columnas.push('password_salt');
    valores.push(salt);
  }
  await connection.query(
    `INSERT INTO empleado (${columnas.join(', ')}) VALUES (${columnas.map(() => '?').join(', ')})`,
    valores
  );
}

async function prepararCuentasDemo() {
  let connection;
  let transaccionIniciada = false;

  try {
    connection = await pool.getConnection();
    await connection.beginTransaction();
    transaccionIniciada = true;
    const [triggers] = await connection.query('SHOW TRIGGERS');
    const triggersPorNombre = new Map(triggers.map(({ Trigger, Statement }) => [
      Trigger,
      String(Statement).toLowerCase(),
    ]));
    const usaTriggers = ['cliente', 'empleado'].map((tabla) => {
      const prefijo = `trg_${tabla}_before_`;
      const insert = triggersPorNombre.has(`${prefijo}insert`);
      const update = triggersPorNombre.has(`${prefijo}update`);

      if (insert !== update) {
        throw new Error(`Los triggers de contraseña de ${tabla} están incompletos.`);
      }

      const sentenciaUpdate = triggersPorNombre.get(`${prefijo}update`) || '';
      if (insert && (!sentenciaUpdate.includes('new.password_salt') || !sentenciaUpdate.includes('old.password_salt'))) {
        throw new Error(`Reaplica el trigger de actualización de contraseña para ${tabla}.`);
      }

      return [tabla, insert];
    });
    const triggersPorTabla = Object.fromEntries(usaTriggers);

    for (const cuenta of CUENTAS_DEMO) {
      await guardarCuenta(connection, cuenta, triggersPorTabla[cuenta.tabla]);
      await verificarCredenciales(connection, cuenta);
    }

    await connection.commit();
    transaccionIniciada = false;
    console.log('Las cuentas demo de persona, fundación y administrador están listas.');
  } catch (error) {
    if (connection && transaccionIniciada) await connection.rollback();
    throw error;
  } finally {
    if (connection) connection.release();
    await pool.end();
  }
}

prepararCuentasDemo().catch((error) => {
  console.error('Error preparando las cuentas demo:', error.message);
  process.exitCode = 1;
});
