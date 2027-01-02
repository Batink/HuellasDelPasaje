# Backend — Huellas del Pasaje

Strapi 5 (JavaScript) con PostgreSQL. Incluye el panel de administración y la API REST.

## Requisitos

- Node.js 22 o superior
- PostgreSQL 14 o superior, con el servicio iniciado

## Primera vez

1. `npm install`
2. Crear `.env` a partir de `.env.example` y reemplazar cada `cambiar` por un valor aleatorio distinto:

   ```bash
   node -e "console.log(require('crypto').randomBytes(24).toString('hex'))"
   ```

3. `npm run db:create`: pide la contraseña del usuario `postgres` y crea la base y el usuario definidos en `.env`.
4. `npm run develop` y abrir <http://localhost:1337/admin> para registrar al primer administrador.

El panel se puede ver en español desde el perfil de cada usuario.

## Modelo de datos

**Archivo** (tiene borrador y publicado)

| Campo | Contenido |
| --- | --- |
| `nombre` | Nombre del archivo (obligatorio) |
| `slug` | Identificador para la URL, se genera desde el nombre |
| `anio_origen`, `mes_origen`, `dia_origen` | Fecha de origen; se llena solo lo que se conoce: año, mes y año, o fecha completa |
| `descripcion` | Markdown; la negrita es opcional, con `**texto**` |
| `procedencia` | Fuente |
| `lugar` | Lugar de origen; vacío si no se conoce |
| `destacado` | Si está marcado, sale en la portada antes que los demás de su tipo |
| `notion_id` | Lo usa el importador para reconocer el archivo; no se edita ni sale en la API |
| `imagenes` | Una o varias imágenes; la primera es la principal |
| `tipo` | Un tipo de archivo |
| `colecciones` | Una o varias colecciones |

**Tipo de archivo:** `nombre`, `slug`, `etiqueta` (texto corto de la tarjeta) y `orden`. Los cinco iniciales se crean
al arrancar si falta alguno (se reconocen por su `slug`).

**Colección:** `nombre`, `slug`, `imagen` y `orden`.

Los modelos están en `src/api/*/content-types/*/schema.json`. Si se cambian desde el panel (solo en modo `develop`),
esos archivos se modifican y hay que subirlos al repositorio.

## Importar desde Notion

Con el export en `importacion/` (formato "Markdown y CSV", sin descomprimir) y Strapi detenido:

```bash
npm run import:notion -- "../importacion/export.zip" --revisar   # solo revisa, no guarda
npm run import:notion -- "../importacion/export.zip"             # importa los que faltan
npm run import:notion -- "../importacion/export.zip" --actualizar # además actualiza los que ya están
```

Los archivos nuevos entran como **borrador**. Se puede repetir: los que ya existen se omiten, salvo con `--actualizar`, que
**reemplaza lo editado en el panel** (nombre, fecha, descripción, procedencia, lugar, tipo y colecciones) por lo que diga
Notion. No modifica las imágenes ni `destacado`, no borra archivos y vuelve a publicar los que estaban publicados.

La "Subcategoría" de Notion se guarda en `colecciones`, que se crean si faltan.

## Imágenes livianas

Al subir una imagen, además de los tamaños de Strapi se crea `tarjeta`: un WebP de unos 640 px que usa el sitio
(`src/utils/tarjeta.js`). El original no se modifica. Para crearla en imágenes que no la tengan:

```bash
npm run images:cards
```

## API

Los visitantes solo pueden leer, y solo lo publicado. El permiso se asegura en cada arranque desde
`src/index.js`, y `src/middlewares/solo-publicado.js` impide pedir borradores con `?status=draft`.

```
GET /api/archivos?populate=*
GET /api/archivos?filters[tipo][slug][$eq]=flyers&sort[0]=anio_origen
GET /api/archivos?filters[colecciones][slug][$eq]=cultura-graffiti
GET /api/archivos?filters[anio_origen][$gte]=1990&filters[anio_origen][$lte]=1999
GET /api/tipos?sort=orden
GET /api/colecciones?sort=orden&populate=imagen
```

## Compartir los datos

Crea un paquete con el contenido y las imágenes, sin los administradores ni las claves. Con Strapi detenido:

```bash
npm run strapi -- export --no-encrypt --file ../respaldos/huellas-datos
```

Para cargarlo en otro equipo, ver la [guía de instalación](../GUIA-INSTALACION.md).

## Archivos que no van al repositorio

`.env` y las imágenes de `public/uploads/`. La base de datos tampoco se comparte: cada equipo tiene la suya.
