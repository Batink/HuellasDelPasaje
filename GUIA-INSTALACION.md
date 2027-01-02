# Probar Huellas del Pasaje en tu computador

Al terminar tendrás el sitio y el panel funcionando en tu equipo, con los 220 archivos, sus imágenes y las colecciones.
Es una copia independiente: lo que cambies ahí no afecta a nadie más.

## 1. Lo que necesitas

- [Git](https://git-scm.com/downloads)
- [Node.js](https://nodejs.org) 22 o 24 (versión LTS)
- [PostgreSQL](https://www.postgresql.org/download/) 14 o superior. **Anota la contraseña** que pide al instalarlo: es la
  del usuario `postgres` y la usarás una vez.
- Unos 4 GB libres en el disco
- El archivo **`huellas-datos.tar.gz`** (471 MB), que te tienen que pasar aparte. No lo descomprimas.

## 2. Descargar el proyecto

Abre una terminal en la carpeta donde quieras guardarlo:

```bash
git clone https://github.com/Batink/HuellasDelPasaje.git
cd HuellasDelPasaje
```

Si ya lo tenías descargado, entra a la carpeta y actualízalo:

```bash
git fetch
git switch main
git pull
```

Crea dentro del proyecto una carpeta llamada `importacion` y copia ahí `huellas-datos.tar.gz`.

## 3. Preparar el backend

```bash
cd backend
npm install
```

Crea el archivo de configuración `.env`, con claves aleatorias. Si ya tenías uno, este comando no lo toca y avisa con un
error: sáltate este paso.

```bash
node -e "const fs=require('fs'),c=require('crypto');if(fs.existsSync('.env'))throw Error('.env ya existe');fs.writeFileSync('.env',fs.readFileSync('.env.example','utf8').replace(/cambiar\d*/g,()=>c.randomBytes(24).toString('hex')))"
```

Crea la base de datos. Pide la contraseña del usuario `postgres`; no se ve mientras la escribes:

```bash
npm run db:create
```

## 4. Cargar los datos

> **Cuidado:** este paso borra los archivos, las colecciones y las imágenes que ya tengas en tu Strapi local y los
> reemplaza por los del paquete.

Con Strapi detenido:

```bash
npm run strapi -- import -f ../importacion/huellas-datos.tar.gz
```

Cuando pregunte si quieres continuar, responde `y`. Tarda uno o dos minutos y termina con
`Import process has been completed successfully!`.

## 5. Iniciar todo

Necesitas dos terminales abiertas a la vez.

**Terminal 1**, en la carpeta `backend`:

```bash
npm run develop
```

**Terminal 2**, en la carpeta `frontend`:

```bash
npm install
npm run dev
```

- **Sitio:** <http://localhost:5173>
- **Panel:** <http://localhost:1337/admin>. La primera vez te pide crear tu propio usuario administrador.

Las próximas veces basta con este paso, sin `npm install`. Para detenerlos, pulsa `Ctrl + C` en cada terminal.

## 6. Qué revisar

- [ ] La portada muestra cinco carruseles: Fotografías, Flyers, Material Musical, Revistas y Recortes de prensa.
- [ ] Cada carrusel avanza con las flechas y sigue cargando archivos hasta el último.
- [ ] En el celular, o con la ventana angosta, los carruseles se deslizan con el dedo y nada se sale de la pantalla.
- [ ] En el panel, **Content Manager → Archivo** muestra 220 archivos y **Colección** muestra 8.
- [ ] Al marcar `destacado` en un archivo y pulsar **Publish**, ese archivo pasa al principio de su carrusel al recargar.

**Todavía no funciona, y es normal:** "Mostrar más", "Ver todo" (solo baja a Fotografías), el buscador, "Iniciar sesión" y
abrir un archivo o una colección. Las 4 colecciones de la portada son fijas.

## Si algo falla

| Problema | Solución |
| --- | --- |
| `PostgreSQL no responde` | Inicia el servicio de PostgreSQL. En Windows: aplicación **Servicios** → `postgresql` → Iniciar |
| `la contraseña del usuario "postgres" no es correcta` | Es la que elegiste al instalar PostgreSQL, no la de `.env` |
| La portada dice "No pudimos cargar estos archivos" | Revisa que la terminal 1 siga abierta y sin errores, y pulsa **Reintentar** |
| La portada dice "Aún no hay archivos publicados" | Falta cargar los datos: repite el paso 4 |
| Strapi se abre en otro puerto o dice que el 1337 está ocupado | Ya hay otro Strapi abierto: ciérralo y vuelve a iniciar |
| PowerShell dice que "la ejecución de scripts está deshabilitada" | Usa la terminal **Símbolo del sistema** (cmd) o Git Bash |
