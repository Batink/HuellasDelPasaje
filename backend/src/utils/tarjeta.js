'use strict';

const fs = require('node:fs');
const path = require('node:path');
const { buffer } = require('node:stream/consumers');
const sharp = require('sharp');

const LADO = 640; // la tarjeta mide unos 281 px: cubre pantallas de doble densidad
const CALIDAD = 75;

// Versión WebP liviana para las tarjetas del sitio. No modifica el original.
async function crearTarjeta(file) {
  const origen = file.filepath ?? (await buffer(file.getStream()));
  const hash = `tarjeta_${file.hash}`;
  const filepath = path.join(file.tmpWorkingDirectory, hash);
  const { width, height, size } = await sharp(origen)
    .rotate() // respeta la orientación de la cámara
    .resize({ width: LADO, height: LADO, fit: 'outside', withoutEnlargement: true })
    .webp({ quality: CALIDAD })
    .toFile(filepath);

  return {
    key: 'tarjeta',
    file: {
      name: `tarjeta_${path.parse(file.name).name}.webp`,
      hash,
      ext: '.webp',
      mime: 'image/webp',
      path: file.path || null,
      filepath,
      getStream: () => fs.createReadStream(filepath),
      width,
      height,
      size: Math.round(size / 10) / 100, // KB, como el resto de los tamaños
      sizeInBytes: size,
    },
  };
}

module.exports = { crearTarjeta };
