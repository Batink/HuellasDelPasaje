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
| `imagen` | Una imagen |
| `tipo` | Un tipo de archivo |
| `colecciones` | Una o varias colecciones |

**Tipo de archivo:** `nombre`, `slug`, `etiqueta` (texto corto de la tarjeta) y `orden`. Los cuatro iniciales se crean
al arrancar si la tabla está vacía.

**Colección:** `nombre`, `slug`, `imagen` y `orden`.

Los modelos están en `src/api/*/content-types/*/schema.json`. Si se cambian desde el panel (solo en modo `develop`),
esos archivos se modifican y hay que subirlos al repositorio.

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

## Archivos que no van al repositorio

`.env` y las imágenes de `public/uploads/`. La base de datos tampoco se comparte: cada equipo tiene la suya.
