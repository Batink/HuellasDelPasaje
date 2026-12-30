'use strict';

const TIPOS_INICIALES = [
  { nombre: 'Fotografías', slug: 'fotografias', etiqueta: 'Fotografía', orden: 1 },
  { nombre: 'Flyers', slug: 'flyers', etiqueta: 'Flyer', orden: 2 },
  { nombre: 'Material Musical', slug: 'material-musical', etiqueta: 'M.Musical', orden: 3 },
  { nombre: 'Revistas', slug: 'revistas', etiqueta: 'Revista', orden: 4 },
];

// Lo único que puede hacer un visitante sin sesión: leer contenido publicado.
const LECTURA_PUBLICA = ['archivo', 'tipo', 'coleccion'].flatMap((nombre) => [
  `api::${nombre}.${nombre}.find`,
  `api::${nombre}.${nombre}.findOne`,
]);

async function crearTiposIniciales(strapi) {
  const tipos = strapi.documents('api::tipo.tipo');
  if ((await tipos.count()) > 0) return;
  for (const data of TIPOS_INICIALES) await tipos.create({ data });
}

async function permitirLecturaPublica(strapi) {
  const rol = await strapi.db
    .query('plugin::users-permissions.role')
    .findOne({ where: { type: 'public' }, populate: ['permissions'] });
  const actuales = new Set(rol.permissions.map(({ action }) => action));

  for (const action of LECTURA_PUBLICA) {
    if (actuales.has(action)) continue;
    await strapi.db
      .query('plugin::users-permissions.permission')
      .create({ data: { action, role: rol.id } });
  }
}

module.exports = {
  register() {},

  async bootstrap({ strapi }) {
    await crearTiposIniciales(strapi);
    await permitirLecturaPublica(strapi);
  },
};
