'use strict';

// Importa como borradores los archivos de un export de Notion ("Markdown y CSV", en .zip).
// Uso: npm run import:notion -- <ruta.zip> [--revisar]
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
      imagenes,
      campos: {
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

async function importarArchivo(strapi, archivo, tipos, carpeta) {
  const { campos, imagenes, tipo } = archivo;
  const subidas = [];
  try {
    for (const [i, entrada] of imagenes.entries()) {
      const base = `${campos.slug.slice(0, 80)}-${i + 1}`;
      subidas.push(await subirImagen(strapi, entrada, carpeta, base, campos.nombre));
    }
    await strapi.documents('api::archivo.archivo').create({
      data: { ...campos, tipo: tipos.get(tipo), imagenes: subidas.map(({ id }) => id) },
      status: 'draft',
    });
  } catch (error) {
    // Sin el archivo, sus imágenes quedarían sueltas en la biblioteca.
    for (const subida of subidas) await strapi.plugin('upload').service('upload').remove(subida);
    throw error;
  }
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
    const existentes = new Set(
      (await strapi.db.query('api::archivo.archivo').findMany({ select: ['slug'] })).map((a) => a.slug),
    );
    const pendientes = archivos.filter(({ campos }) => !existentes.has(campos.slug));
    console.log(`Ya existían: ${archivos.length - pendientes.length}. Por importar: ${pendientes.length}.`);

    // De a uno y deteniéndose al primer error: al repetir, continúa donde quedó.
    for (const [i, archivo] of pendientes.entries()) {
      try {
        await importarArchivo(strapi, archivo, tipos, carpeta);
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
