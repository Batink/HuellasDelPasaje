'use strict';

// Crea en PostgreSQL el usuario y la base definidos en .env. Se puede repetir sin perder datos.
const readline = require('node:readline');
const { Client, escapeIdentifier, escapeLiteral } = require('pg');

const {
  DATABASE_HOST: host,
  DATABASE_PORT: port,
  DATABASE_NAME: base,
  DATABASE_USERNAME: usuario,
  DATABASE_PASSWORD: clave,
  PGPASSWORD,
} = process.env;

function pedirClave(texto) {
  return new Promise((resolve) => {
    const rl = readline.createInterface({ input: process.stdin, output: process.stdout });
    rl.question(texto, (respuesta) => {
      rl.close();
      process.stdout.write('\n');
      resolve(respuesta);
    });
    rl._writeToOutput = () => {}; // no mostrar lo que se escribe
  });
}

async function main() {
  if (!base || !usuario || !clave) throw new Error('Faltan variables DATABASE_* en backend/.env');

  const password =
    PGPASSWORD ?? (await pedirClave('Contraseña del usuario "postgres" (no se verá al escribir): '));
  const client = new Client({ host, port, user: 'postgres', password, database: 'postgres' });
  await client.connect();

  try {
    const rol = await client.query('SELECT 1 FROM pg_roles WHERE rolname = $1', [usuario]);
    await client.query(
      `${rol.rowCount ? 'ALTER' : 'CREATE'} ROLE ${escapeIdentifier(usuario)} LOGIN PASSWORD ${escapeLiteral(clave)}`,
    );
    const existe = await client.query('SELECT 1 FROM pg_database WHERE datname = $1', [base]);
    if (!existe.rowCount) {
      await client.query(
        `CREATE DATABASE ${escapeIdentifier(base)} OWNER ${escapeIdentifier(usuario)} ENCODING 'UTF8' TEMPLATE template0`,
      );
    }
    console.log(`Listo: base "${base}" ${existe.rowCount ? 'ya existía' : 'creada'}, usuario "${usuario}" configurado.`);
  } finally {
    await client.end();
  }
}

const AYUDA = {
  ECONNREFUSED: 'PostgreSQL no responde. ¿Está iniciado el servicio?',
  '28P01': 'la contraseña del usuario "postgres" no es correcta.',
};

main().catch((error) => {
  console.error(`No se pudo preparar la base: ${AYUDA[error.code] ?? error.message}`);
  process.exitCode = 1;
});
