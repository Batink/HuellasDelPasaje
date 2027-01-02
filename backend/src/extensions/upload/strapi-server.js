'use strict';

const { crearTarjeta } = require('../../utils/tarjeta');

// Agrega el tamaño `tarjeta` a los que Strapi genera al subir una imagen.
module.exports = (plugin) => {
  const original = plugin.services['image-manipulation'];
  plugin.services['image-manipulation'] = {
    ...original,
    async generateResponsiveFormats(file) {
      return [...(await original.generateResponsiveFormats(file)), await crearTarjeta(file)];
    },
  };
  return plugin;
};
