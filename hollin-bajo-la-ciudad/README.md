# Hollín: bajo la ciudad

Ficción interactiva breve en español. Bajas a lo que queda bajo la ciudad, gestionas vida, hambre y cordura, y decides si el Umbral te deja pasar… o te guarda entre sus nombres.

Es un sitio **estático**: no hay servidor, base de datos ni paso de compilación.

## Jugar

- Abre `index.html` directamente, o sirve la carpeta con `python -m http.server 8080` y entra en `http://localhost:8080`.
- Elige con el ratón o con las teclas `1`–`9`.
- `↺` (arriba a la derecha) empieza una partida nueva. Al terminar, también puedes pulsar `R`.
- La partida se guarda sola en `localStorage`; al volver, continúas donde la dejaste. Algunos navegadores descartan `localStorage` en `file://`; para que persista, sirve la carpeta por HTTP.

Las decisiones importan: comer baja el hambre, moverse la sube, pelear desgasta la mente y algunos golpes cuestan un miembro. Hay varios finales.

## Estructura

```text
.
├── index.html          # entrada y carga de scripts en orden
├── css/
│   └── styles.css      # tema, HUD, botones, responsive y reduced-motion
├── js/
│   ├── data.js         # constantes: miembros, enemigos, objetos, frases
│   ├── state.js        # estado, reglas y guardado local
│   ├── ui.js           # DOM: HUD, relato, opciones y finales
│   ├── atmosphere.js   # fondo Three.js (ceniza y columnas) con fallback
│   ├── combat.js       # turnos, golpes, huida y heridas
│   ├── scenes.js       # las siete estancias y sus opciones
│   ├── engine.js       # bucle de juego, turnos y finales
│   └── main.js         # arranque y atajos de teclado
├── assets/
│   └── favicon.svg
├── netlify.toml        # publicación y cabeceras de seguridad
├── LICENSE             # MIT
└── .gitignore
```

## Subir a GitHub

```powershell
cd C:\hollin-bajo-la-ciudad
git init
git add .
git commit -m "Hollín: bajo la ciudad"
git remote add origin https://github.com/TU-USUARIO/TU-REPO.git
git push -u origin main
```

Si usas GitHub Desktop: **File → Add Local Repository…**, selecciona la carpeta y publica el repositorio.

## Publicar en Netlify

Opción rápida: arrastra la carpeta a <https://app.netlify.com/drop>.

Opción desde repositorio: **Add new site → Import an existing project**, elige el repo de GitHub y deja los valores que ya trae `netlify.toml` (`publish = "."`, sin comando de build).

`netlify.toml` añade cabeceras de seguridad y una CSP que permite únicamente los scripts de cdnjs (Three.js) y las fuentes de Google. Si cambias de CDN, actualiza `script-src` / `style-src` en ese archivo.

## Accesibilidad y detalles

- El relato usa `role="log"` con `aria-live`, y el HUD barras `<progress>` etiquetadas.
- Los botones se pueden recorrer con teclado y muestran su número de atajo.
- `prefers-reduced-motion` detiene la animación del fondo y los desplazamientos suaves.
- Si Three.js no carga o no hay WebGL, el fondo CSS sigue funcionando.
- Sin conexión se pierden la fuente y el fondo animado; el juego en sí funciona igual.

## Licencia

MIT. Consulta `LICENSE`.
