'use strict';

const { errors } = require('@strapi/utils');

const CAMPOS = ['anio_origen', 'mes_origen', 'dia_origen'];

// La fecha puede ser solo año, año y mes, o completa; nunca un día sin mes ni un mes sin año.
function validarFecha({ anio_origen: anio, mes_origen: mes, dia_origen: dia }) {
  if (mes != null && anio == null) {
    throw new errors.ValidationError('Si indicas el mes de origen, indica también el año.');
  }
  if (dia != null && mes == null) {
    throw new errors.ValidationError('Si indicas el día de origen, indica también el mes.');
  }
  // El día 0 del mes siguiente es el último día de este mes.
  if (dia != null && dia > new Date(anio, mes, 0).getDate()) {
    throw new errors.ValidationError('La fecha de origen no existe en el calendario.');
  }
}

module.exports = {
  beforeCreate({ params }) {
    validarFecha(params.data);
  },

  async beforeUpdate({ params }) {
    if (!CAMPOS.some((campo) => campo in params.data)) return;
    // Una edición parcial se valida junto con lo que ya estaba guardado.
    const actual = await strapi.db.query('api::archivo.archivo').findOne({
      where: params.where,
      select: CAMPOS,
    });
    validarFecha({ ...actual, ...params.data });
  },
};
