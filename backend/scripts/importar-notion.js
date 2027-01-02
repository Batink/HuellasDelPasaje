'use strict';

// Importa como borradores los archivos de un export de Notion ("Markdown y CSV", en .zip).
// Uso: npm run import:notion -- <ruta.zip> [--revisar] [--actualizar]
const fs = require('node:fs/promises');
const os = require('node:os');
const path = require('node:path');
const AdmZip = require('adm-zip');
const sharp = require('sharp');

const TIPOS = {
  Fotografía: 'fotografias',
  'Flyer/Afiche': 'flyers',
  'Material musical': 'material-musical',
  Revista: 'revistas',
  'Recorte de prensa': 'recortes-de-prensa',
};
// "Subcategoría" en Notion. El orden de la lista es el que tendrán al crearse.
const COLECCIONES = [
  'Kultura Hip Hop y Kalimba Records',
  'Industria musical',
  'Cultura b-boy',
  'Cultura graffiti',
  'Grandes encuentros',
  'Vieja escuela',
  'Conexión internacional',
  'Escena de regiones',
];
const LUGARES_VACIOS = ['', 'Sin lugar', 'Desconocido'];
const ESPACIO_MINIMO_GB = 2;

sharp.cache(false); // menos memoria: el proceso ya mantiene el .zip abierto

const crearSlug = (texto) =>
  texto
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');

function leerFecha(texto) {
  const partes = /^(?:(?:(\d{1,2})\/)?(\d{1,2})\/)?(\d{4})$/.exec(texto);
  if (!partes) throw new Error(`fecha no reconocida: "${texto}"`);
  const [, dia, mes, anio] = partes.map((n) => (n ? Number(n) : null));
  return { anio_origen: anio, mes_origen: mes, dia_origen: dia };
}

// Cada página trae: "# Título", líneas "Propiedad: valor" y luego una imagen por línea.
function leerPagina(entrada, entradas) {
  const [titulo, propiedades = '', ...cuerpo] = entrada
    .getData()
    .toString('utf8')
    .replace(/\r\n/g, '\n')
    .split('\n\n');
  const nombre = titulo.replace(/^# /, '').trim();

  try {
    const datos = Object.fromEntries(
      propiedades.split('\n').map((linea) => {
        const corte = linea.indexOf(': ');
        if (corte < 0) throw new Error(`línea inesperada: "${linea}"`);
        return [linea.slice(0, corte), linea.slice(corte + 2).trim()];
      }),
    );
    const tipo = TIPOS[datos['Tipo de archivo']];
    if (!tipo) throw new Error(`tipo no reconocido: "${datos['Tipo de archivo']}"`);

    const colecciones = (datos['Subcategoría'] ?? '').split(', ').filter(Boolean);
    const desconocida = colecciones.find((coleccion) => !COLECCIONES.includes(coleccion));
    if (desconocida) throw new Error(`subcategoría no reconocida: "${desconocida}"`);

    const notionId = /([0-9a-f]{32})\.md$/.exec(entrada.entryName)?.[1];
    if (!notionId) throw new Error('el archivo no trae el identificador de Notion');

    const imagenes = cuerpo
      .join('\n')
      .split('\n')
      .filter((linea) => linea.trim())
      .map((linea) => {
        const enlace = /^!?\[.*\]\((.+)\)$/.exec(linea.trim());
        if (!enlace) throw new Error(`contenido no reconocido: "${linea}"`);
        const ruta = path.posix.join(path.posix.dirname(entrada.entryName), decodeURIComponent(enlace[1]));
        const imagen = entradas.get(ruta.normalize('NFC'));
        if (!imagen) throw new Error(`falta la imagen: ${ruta}`);
        return imagen;
      });
    if (!imagenes.length) throw new Error('no tiene imágenes');

    return {
      tipo,
      colecciones: colecciones.map(crearSlug),
      imagenes,
      campos: {
        notion_id: notionId,
        nombre,
        slug: crearSlug(nombre),
        ...leerFecha(datos.Fecha ?? ''),
        descripcion: datos['Descripción histórica'] || null,
        procedencia: datos.Procedencia || null,
        lugar: LUGARES_VACIOS.includes(datos.Lugar ?? '') ? null : datos.Lugar,
      },
    };
  } catch (error) {
    throw new Error(`${nombre}: ${error.message}`);
  }
}

function leerExport(ruta) {
  const entradas = new Map(new AdmZip(ruta).getEntries().map((e) => [e.entryName.normalize('NFC'), e]));
  const archivos = [];
  const errores = [];

  for (const [nombre, entrada] of entradas) {
    // Las páginas de la base están dentro de su carpeta; el .md de la raíz es solo el índice.
    if (!nombre.endsWith('.md') || nombre.split('/').length < 3) continue;
    try {
      archivos.push(leerPagina(entrada, entradas));
    } catch (error) {
      errores.push(error.message);
    }
  }

  const vistos = new Set();
  for (const { campos } of archivos) {
    if (vistos.has(campos.slug)) errores.push(`${campos.nombre}: slug repetido "${campos.slug}"`);
    vistos.add(campos.slug);
  }
  return { archivos, errores };
}

// El formato se toma del contenido: varias imágenes del export tienen la extensión equivocada.
async function subirImagen(strapi, entrada, carpeta, nombreBase, textoAlternativo) {
  const contenido = entrada.getData();
  const { format, compression } = await sharp(contenido).metadata();
  const extension = { jpeg: 'jpg', heif: compression === 'av1' ? 'avif' : 'heic' }[format] ?? format;
  const mimetype = `image/${extension === 'jpg' ? 'jpeg' : extension}`;
  const filepath = path.join(carpeta, `${nombreBase}.${extension}`);
  await fs.writeFile(filepath, contenido);

  const [subida] = await strapi.plugin('upload').service('upload').upload({
    data: { fileInfo: { name: path.basename(filepath), alternativeText: textoAlternativo } },
    files: { filepath, originalFilename: path.basename(filepath), mimetype, size: contenido.length },
  });
  await fs.rm(filepath, { force: true });
  return subida;
}

async function importarArchivo(strapi, archivo, relaciones, carpeta) {
  const { campos, imagenes } = archivo;
  const subidas = [];
  try {
    for (const [i, entrada] of imagenes.entries()) {
      const base = `${campos.slug.slice(0, 80)}-${i + 1}`;
      subidas.push(await subirImagen(strapi, entrada, carpeta, base, campos.nombre));
    }
    await strapi.documents('api::archivo.archivo').create({
      data: { ...campos, ...relaciones, imagenes: subidas.map(({ id }) => id) },
      status: 'draft',
    });
  } catch (error) {
    // Sin el archivo, sus imágenes quedarían sueltas en la biblioteca.
    for (const subida of subidas) await strapi.plugin('upload').service('upload').remove(subida);
    throw error;
  }
}

// Crea las colecciones que falten y devuelve el documentId de cada slug.
async function prepararColecciones(strapi) {
  const documentos = strapi.documents('api::coleccion.coleccion');
  const ids = new Map((await documentos.findMany()).map((c) => [c.slug, c.documentId]));
  for (const [i, nombre] of COLECCIONES.entries()) {
    const slug = crearSlug(nombre);
    if (ids.has(slug)) continue;
    const creada = await documentos.create({ data: { nombre, slug, orden: i + 1 } });
    ids.set(slug, creada.documentId);
  }
  return ids;
}

// Deja los textos, el tipo y las colecciones como en Notion. No toca imágenes ni `destacado`.
// Devuelve los campos que cambiaron.
async function actualizarArchivo(strapi, existente, { campos }, relaciones) {
  const cambios = Object.keys(campos).filter((campo) => (existente[campo] ?? null) !== campos[campo]);
  if (existente.tipo?.documentId !== relaciones.tipo) cambios.push('tipo');
  const ordenados = (ids) => [...ids].sort().join();
  if (ordenados(existente.colecciones.map((c) => c.documentId)) !== ordenados(relaciones.colecciones)) {
    cambios.push('colecciones');
  }
  if (!cambios.length) return cambios;

  const documentos = strapi.documents('api::archivo.archivo');
  const { documentId } = existente;
  const publicado = await documentos.findOne({ documentId, status: 'published', fields: ['slug'] });
  await documentos.update({ documentId, data: { ...campos, ...relaciones } });
  if (publicado) await documentos.publish({ documentId });
  return cambios;
}

async function main() {
  const argumentos = process.argv.slice(2);
  const ruta = argumentos.find((a) => !a.startsWith('--'));
  if (!ruta) throw new Error('indica la ruta del .zip exportado desde Notion');

  const { archivos, errores } = leerExport(path.resolve(ruta));
  const totalImagenes = archivos.reduce((total, { imagenes }) => total + imagenes.length, 0);
  console.log(`Export: ${archivos.length} archivos, ${totalImagenes} imágenes, ${errores.length} con problemas.`);
  if (errores.length) throw new Error(`no se importó nada:\n- ${errores.join('\n- ')}`);
  if (argumentos.includes('--revisar')) return;

  const disco = await fs.statfs(process.cwd());
  const libresGB = (disco.bavail * disco.bsize) / 1024 ** 3;
  if (libresGB < ESPACIO_MINIMO_GB) {
    throw new Error(`quedan ${libresGB.toFixed(1)} GB libres en el disco; libera al menos ${ESPACIO_MINIMO_GB} GB.`);
  }

  const { createStrapi, compileStrapi } = require('@strapi/strapi');
  const strapi = await createStrapi(await compileStrapi()).load();
  strapi.log.level = 'warn';
  const carpeta = await fs.mkdtemp(path.join(os.tmpdir(), 'huellas-'));

  try {
    const tipos = new Map(
      (await strapi.documents('api::tipo.tipo').findMany()).map((t) => [t.slug, t.documentId]),
    );
    const colecciones = await prepararColecciones(strapi);
    const relacionesDe = (archivo) => ({
      tipo: tipos.get(archivo.tipo),
      colecciones: archivo.colecciones.map((slug) => colecciones.get(slug)),
    });

    // Por identificador de Notion, que no cambia aunque cambie el nombre; si no lo tiene, por slug.
    const guardados = await strapi
      .documents('api::archivo.archivo')
      .findMany({ status: 'draft', populate: ['tipo', 'colecciones'], limit: -1 });
    const porNotionId = new Map(guardados.filter((a) => a.notion_id).map((a) => [a.notion_id, a]));
    const porSlug = new Map(guardados.filter((a) => !a.notion_id).map((a) => [a.slug, a]));
    const buscar = ({ campos }) => porNotionId.get(campos.notion_id) ?? porSlug.get(campos.slug);

    const pendientes = archivos.filter((archivo) => !buscar(archivo));
    const existentes = archivos.filter(buscar);
    console.log(`Ya existían: ${existentes.length}. Por importar: ${pendientes.length}.`);

    if (argumentos.includes('--actualizar')) {
      const resumen = {};
      for (const archivo of existentes) {
        const cambios = await actualizarArchivo(strapi, buscar(archivo), archivo, relacionesDe(archivo));
        for (const campo of cambios) resumen[campo] = (resumen[campo] ?? 0) + 1;
      }
      console.log('Cambios por campo:', resumen);
    }

    // De a uno y deteniéndose al primer error: al repetir, continúa donde quedó.
    for (const [i, archivo] of pendientes.entries()) {
      try {
        await importarArchivo(strapi, archivo, relacionesDe(archivo), carpeta);
      } catch (error) {
        throw new Error(`se detuvo en "${archivo.campos.nombre}": ${error.message}`);
      }
      console.log(`${i + 1}/${pendientes.length}`);
    }
    console.log(`Listo: ${pendientes.length} importados.`);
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
