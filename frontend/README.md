# Frontend — Huellas del Pasaje

React 19 + Vite 8, JavaScript, CSS nativo y React Router.

## Requisitos

- Node.js 20.19+ o 22.12+ (probado con Node 22)
- npm

## Scripts

```bash
npm install        # instala dependencias
npm run dev        # servidor de desarrollo (http://localhost:5173)
npm run build      # build de producción en dist/
npm run preview    # sirve el build localmente
npm run lint       # oxlint (linter de la plantilla de Vite)
```

> El repositorio aún no tiene tests; esta base no añade un framework de testing a propósito.

## Estructura

```
frontend/
├── public/fonts/            # .woff2 de Switzer y Graffiti (ver su README)
└── src/
    ├── main.jsx             # punto de entrada
    ├── App.jsx              # BrowserRouter + rutas (/, /busqueda-avanzada, categorías, colecciones, archivo y 404)
    ├── layouts/MainLayout/  # skip-link + header + <main> + footer
    ├── pages/               # HomePage, SearchPage, CategoryPage, NotFoundPage
    ├── components/          # SiteHeader, MainNav, SearchBox, Hero, MarqueeBand, CategoryGrid,
    │                        # CategoryCard, DiscoverBanner, ArchiveSection, ArchiveCard,
    │                        # RichText, SiteFooter, BrowsePage, FilterMenu, PeriodRange,
    │                        # Pager, icons/
    ├── api/                 # consultas a Strapi
    ├── hooks/               # carga de datos para los componentes
    ├── utils/               # funciones auxiliares
    ├── data/                # secciones de la portada, categorías, colecciones y menús
    ├── assets/images/       # logo, ilustraciones y fotos
    └── styles/              # tokens, fuentes, reset y estilos globales
```

Cada componente vive en su carpeta con su `.jsx` y su `.css` (clases con prefijo del componente, estilo BEM).

## Sistema de diseño

Los tokens están en [`src/styles/tokens.css`](src/styles/tokens.css). La referencia de diseño es un desktop de **1440 px**.

| Token             | Valor     |
| ----------------- | --------- |
| `--color-ink`     | `#1d1d1b` |
| `--color-red`     | `#e71820` |
| `--color-surface` | `#e8e8e8` |

**Alturas de sección** (a 1440 px valen exactamente la medida del diseño):

| Sección                      | Cómo se define                         | Altura  |
| ---------------------------- | -------------------------------------- | ------- |
| Header                       | `--h-header`                           | 100 px  |
| Navbar                       | `--h-nav`                              | 80 px   |
| Hero                         | `--h-hero`                             | 490 px  |
| Franja negra (marquee)       | `--h-band`                             | 85 px   |
| Colecciones + "Descubre todo" | por su contenido                      | ~1045 px |
| Cada sección de archivo      | por su contenido                       | ~713 px |
| Footer                       | `--h-footer`                           | 410 px  |

Por debajo de 1440 px las alturas y tamaños de texto escalan con el ancho; por encima se detienen en la medida de
referencia y el contenido se centra en un máximo de 90rem. Para cambiar una medida, edita su token.

**Tipografía:**
- Switzer: Light, Regular, Bold y Black. Graffiti es Bomber Urban. El uso de cada peso está en [`public/fonts/README.md`](public/fonts/README.md).
- Los tamaños son los tokens `--fs-*`; cada uno indica en un comentario su valor a 1440 px.

**Bordes redondeados:** cuatro tokens, de menor a mayor: `--radius-xs` (etiquetas, buscador, correo), `--radius-sm` (botones y
flechas), `--radius-md` (imágenes de colecciones) y `--radius-lg` (tarjetas y recuadros).

**Márgenes:** el contenido usa `--gutter` (122,5 px a 1440 px) y la navbar `--gutter-nav` (93 px).

**Responsive:** el diseño original solo existe en desktop; el comportamiento compacto es una inferencia.
Bajo `78rem` (1248 px) la navegación colapsa en un botón "Menú"; bajo `56rem` (896 px) el hero y el banner se apilan,
y las colecciones y el footer pasan a 2 columnas.

**Carruseles:** `ArchiveSection` usa desplazamiento nativo con `scroll-snap`; las flechas avanzan las tarjetas
visibles (4 en escritorio) y se ocultan al llegar a un extremo. El carrusel recorre todos los archivos de su tipo: los carga
de a 8 (`BATCH_SIZE` en `src/hooks/useArchiveCarousel.js`) a medida que se acerca al final.

**Marquee:** `MarqueeBand` es CSS puro (sin dependencias). Se pausa al pasar el mouse, se desactiva con
`prefers-reduced-motion` y su texto va en `aria-hidden` (la sección tiene un `h2` accesible oculto). Velocidad:
`--marquee-duration` (60 s por vuelta por defecto).

**Páginas de categoría:** `/fotografias`, `/flyers`, `/material-musical`, `/revistas` y `/recortes-de-prensa` son una versión
simple de la búsqueda avanzada (orden, vista y período). Ambas comparten la lógica (`src/hooks/useArchiveBrowser.js`) y la
estructura (`BrowsePage`). La foto y el personaje de cada una se definen en `src/data/categoryPages.js`.

**Página de archivo:** todas las tarjetas enlazan a `/archivo/<slug>`. Muestra la imagen con zoom (100 % a 400 %), su descarga
en calidad original y la ficha que viene de Strapi; los campos vacíos se omiten. Si el archivo tiene varias imágenes, aparecen
miniaturas para elegir. Al volver, la lista o el carrusel siguen donde estaban.

**Páginas de colección:** las 4 colecciones destacadas de la portada enlazan a `/colecciones/<slug>`, que usa la misma
`CategoryPage`. Para sumar otra, agrégala en `src/data/collectionPages.js` con el slug que tiene en Strapi.

**Búsqueda avanzada:** `SearchPage`, `CategoryPage` y sus componentes usan `--u`, que vale 1 px del mockup a 1440 px y se reduce con la
pantalla hasta 1248 px; más abajo los filtros pasan a varias filas.
- Los filtros viven en la URL (`q`, `tipo`, `subcategoria`, `desde`, `hasta`, `orden`, `vista`, `pagina`), así que una búsqueda se puede compartir.
- Al entrar se descarga un índice liviano de todos los archivos y se filtra en el navegador (`src/utils/search.js`): responde al
  instante e ignora tildes y mayúsculas. Las imágenes se piden solo para la página visible. Con varios miles de archivos
  convendría pasar el filtrado al backend.
- El texto se busca en el nombre, la descripción y el lugar.

## Contenido

- **Tarjetas de archivo:** vienen de Strapi, que debe estar corriendo. Cada carrusel muestra todos los publicados de su tipo:
  primero los marcados como `destacado` y luego el resto, siempre al azar. El orden es el mismo para todos los visitantes
  y cambia cada día (`ROTATION_MS` en `src/api/archives.js`). Las secciones se definen en `src/data/archiveSections.js`.
- **Dirección de Strapi:** `http://127.0.0.1:1337` por defecto. Para cambiarla, copia `.env.example` como `.env`.
- **Imágenes:** están en `src/assets/images/` como WebP al doble de su tamaño en pantalla (640 px las cuadradas, 1284 px la
  del hero). `composicion-descubre.webp` va a 1632 px y calidad 95 porque su textura pierde detalle con más compresión.
  Los originales pesan hasta 4 MB: conviene reducirlos antes de agregarlos.
- Las fotos de `archive/` eran del mockup y ya no se usan.

## Pendientes conocidos

- Recortes de prensa no tiene mockup: su foto y su personaje son provisionales.
- "Iniciar sesión" no tiene lógica.
- `huellas-lupa.webp` se recortó del mockup: falta reemplazarlo por la ilustración original.
- Los comentarios de la página de archivo son un espacio reservado (`CommentsPlaceholder`), sin datos reales.
- Grandes encuentros, Vieja escuela, Conexión internacional y Escena de regiones no tienen página propia (falta su diseño):
  se ven desde la búsqueda avanzada.
- "Sobre nosotros" y "Preguntas frecuentes" aún no tienen página.
