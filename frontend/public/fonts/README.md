# Tipografías locales

Estos son los `.woff2` que usa la página (los nombres deben coincidir con `src/styles/fonts.css`). Todos
están en el repo. De Switzer solo se incluyen los pesos que se cargan.

| Archivo                 | Peso | Uso en el diseño                                                |
| ----------------------- | ---- | --------------------------------------------------------------- |
| `Switzer-Light.woff2`   | 300  | Buscador, fechas y textos del footer                            |
| `Switzer-Regular.woff2` | 400  | Navegación, párrafos y descripciones de tarjetas                |
| `Switzer-Medium.woff2`  | 500  | Botón "Menú", skip-link y página 404                            |
| `Switzer-Bold.woff2`    | 700  | Página activa en la navbar, textos destacados y correo          |
| `Switzer-Black.woff2`   | 900  | Títulos, etiquetas, franja y "Ver todo"                         |
| `Graffiti.woff2`        | 400  | Bomber Urban: "(1984-2008)", "el material", "Mostrar más", flechas del carrusel y franja |

Switzer se descarga desde [Fontshare](https://www.fontshare.com/fonts/switzer).

- Si tu fuente graffiti tiene otro nombre de archivo, renómbrala a `Graffiti.woff2` o cambia la ruta en `src/styles/fonts.css`.
- Si solo tienes `.ttf` u `.otf`, conviértela a `.woff2` (por ejemplo con [Transfonter](https://transfonter.org)) o ajusta el `format()` del `@font-face`.
- Revisa que la licencia de la fuente graffiti permita su uso en web.

Si `Graffiti.woff2` no estuviera, esos textos usarían Switzer (o la fuente del sistema) y `npm run build` mostraría una
advertencia por ese archivo (no es un error).
