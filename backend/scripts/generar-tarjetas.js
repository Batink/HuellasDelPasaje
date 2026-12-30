'use strict';

// Crea la versión `tarjeta` (WebP liviano) de las imágenes que aún no la tienen.
// Uso: npm run images:cards. Se puede repetir: omite las que ya están listas.
const fs = require('node:fs/promises');
const os = require('node:os');
const path = require('node:path');
const { createStrapi, compileStrapi } = require('@strapi/strapi');
const { crearTarjeta } = require('../src/utils/tarjeta');

async function main() {
  const strapi = await createStrapi(await compileStrapi()).load();
  strapi.log.level = 'warn';
  const carpeta = await fs.mkdtemp(path.join(os.tmpdir(), 'huellas-'));

  try {
    const consulta = strapi.db.query('plugin::upload.file');
    const imagenes = await consulta.findMany({ where: { mime: { $startsWith: 'image/' }, provider: 'local' } });
    const pendientes = imagenes.filter(({ formats }) => !formats?.tarjeta);
    console.log(`Imágenes: ${imagenes.length}. Por convertir: ${pendientes.length}.`);

    for (const imagen of pendientes) {
      const filepath = path.join(strapi.dirs.static.public, imagen.url);
      const { key, file } = await crearTarjeta({ ...imagen, filepath, tmpWorkingDirectory: carpeta });
      const temporal = file.filepath; // Strapi lo quita del objeto al guardar
      await strapi.plugin('upload').service('provider').upload(file);
      const { getStream, ...datos } = file;
      await consulta.update({ where: { id: imagen.id }, data: { formats: { ...imagen.formats, [key]: datos } } });
      await fs.rm(temporal, { force: true });
    }
    console.log(`Listo: ${pendientes.length} convertidas.`);
  } finally {
    await fs.rm(carpeta, { recursive: true, force: true });
    await strapi.destroy();
  }
}

main().then(
  () => process.exit(0),
  (error) => {
    console.error(`Error: ${error.message}`);
    process.exit(1);
  },
);
