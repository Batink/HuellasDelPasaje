'use strict';

// Strapi entrega borradores a cualquiera que pida ?status=draft en un contenido que puede leer.
// Aquí se ignora ese parámetro en la API, salvo que la petición traiga credenciales.
module.exports = () => async (ctx, next) => {
  if (ctx.path.toLowerCase().startsWith('/api/') && !ctx.get('authorization')) {
    delete ctx.query.status;
  }
  await next();
};
