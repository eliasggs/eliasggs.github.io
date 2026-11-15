# Hábitat ORION · demo de monitoreo gamificado de salud

Demo estática (sin backend, sin base de datos, sin build) de un panel de monitoreo de salud
con estética de los menús de **The Sims 2**: un avatar con estados de ánimo, seis gauges
clínicos, notificaciones que cambian según la severidad, misiones gamificadas, un sudoku de
recreo y una bitácora escrita o grabada.

Pensada para publicarse tal cual en **GitHub Pages**.

![Pantalla principal](docs/screenshots/home.webp)

<p align="center">
  <img src="docs/screenshots/estados.webp" width="49%" alt="Selector de estados abierto desde el botón (!)" />
  <img src="docs/screenshots/detalle.webp" width="49%" alt="Detalle de un indicador: umbrales y acción recomendada" />
</p>
<p align="center">
  <img src="docs/screenshots/recreacion.webp" width="49%" alt="Actividades de recreación con el sudoku resuelto" />
  <img src="docs/screenshots/critico.webp" width="49%" alt="Escenario crítico con alarma visual" />
</p>
<p align="center">
  <img src="docs/screenshots/mobile.webp" width="26%" alt="Vista móvil" />
</p>

---

## Qué muestra

| Pieza | Detalle |
| --- | --- |
| **Avatar** | Dos poses 2D (despierto / cansado) con respiración, balanceo, gota de sudor, resplandor de fiebre y temblor en estado crítico. Burbuja de pensamiento y emojis flotantes según el ánimo. |
| **Gauges** | Seis indicadores: presión arterial, FC/HRV, glucosa, temperatura, sueño y humor (PANAS). Cada uno con valor, chip de severidad y barra coloreada con los 6 niveles de la planilla de umbrales. |
| **Botón (!)** | Abre el selector de estados. También se puede usar el teclado `1`–`6`. |
| **Estados** | 6 escenarios: `16 amaneceres` (predeterminado), `Reposo en órbita`, `Carga moderada`, `Fatiga temprana`, `Sobrecarga` y `Emergencia`. |
| **Notificación** | Ventana estilo Sims con retrato circular. Si el indicador más comprometido está en **Precaución o peor** es una **advertencia (!)** con acciones inmediatas; si está en **Leve u Óptimo** es **informativa (i)** con un consejo. Ninguna de las dos busca generar alarma. Al hacer click en el cuerpo se abre el detalle. |
| **Detalle** | Al tocar un gauge: lectura grande, escala de 6 umbrales con el dato activo, "por qué importa" y acción recomendada. El botón *Anotar en bitácora* abre el compositor con el dato precargado. |
| **Bienestar + misiones** | Puntaje 0–100 (base según indicadores + bonus por misiones), insignia NASA con halo del color del riesgo, riesgo global, peor indicador y racha. Al lado, **5 misiones** con recompensa en puntos. |
| **Sudoku** | El botón dorado del extremo derecho abre **Actividades de recreación**: sudoku 4×4 jugable (mouse o teclado) y tres pausas más (Cúpula, respiración, colación). Resolverlo completa una misión. |
| **Bitácora** | Registro de la sesión con compositor: **escribir** una entrada o **grabar una nota de voz** (MediaRecorder). Las notas de voz quedan con su reproductor en la lista. |

El escenario por defecto reproduce el caso pedido:

> Glucosa: 104 mg/dL · Presión: 129/84 mmHg · FC/HRV: 94 bpm / 32 ms · Temperatura: 37.2 °C ·
> Sueño: 5.3 h / 70% · Humor: 26/27 — déficit circadiano por exposición a 16 amaneceres/día.

---

## Cómo correrla

No necesita instalación ni compilación. Cualquier servidor estático sirve:

```bash
# desde la carpeta demo/
python -m http.server 8123
# abrir http://127.0.0.1:8123/
```

> Abrir `index.html` con doble click **no** funciona: usa módulos ES (`type="module"`),
> que el navegador bloquea sobre `file://`. Hace falta servirlo por HTTP.

### Publicar en GitHub Pages

1. Subí el contenido de esta carpeta a un repositorio (rama `main`).
2. *Settings → Pages → Build and deployment → Deploy from a branch* → `main` / `/ (root)`.
3. Listo: `https://<usuario>.github.io/<repo>/`.

Todos los caminos son relativos, así que también funciona en un subdirectorio.
El archivo `.nojekyll` evita que Jekyll procese la carpeta `assets/`.

> **Micrófono**: la grabación de bitácora usa `getUserMedia`, que el navegador sólo habilita
> en `https://` o en `localhost`. En GitHub Pages (HTTPS) funciona; servido por IP local no.

---

## Estructura

```
index.html                  markup de la escena, HUD y modales
assets/css/style.css        estética Sims 2 (biseles, gloss, chips, modales, sudoku)
assets/js/data.js           umbrales, escenarios, misiones, actividades y textos clínicos
assets/js/app.js            estado, gauges, notificaciones, misiones, sudoku, bitácora
assets/js/avatar.js         avatar + burbuja + emojis flotantes (API setMood)
assets/js/avatar3d.stub.js  ejemplo comentado para enchufar un avatar 3D
assets/img/                 sala, poses, retratos, insignia NASA, botones e íconos
tools/prepare_assets.py     prepara los assets desde los PNG originales
tools/shot.mjs              capturas por Chrome DevTools Protocol (desarrollo)
```

### Deep links (útiles para presentar)

```
/?estado=critico               abre directamente en un escenario
/?open=states                  abre el selector de estados
/?open=sudoku                  abre actividades de recreación
/?open=log                     abre la bitácora con el compositor
/?indicador=sleep              abre el detalle de un indicador
/?mision=breath                dispara una misión (breath, snack, log, sudoku, cupola)
```

Combinables: `/?estado=alerta&open=states`.

---

## Editar contenido

Todo el contenido vive en `assets/js/data.js`:

- **`INDICATORS`**: los 6 datos de prueba de cada indicador (`levels`), unidad, dispositivo,
  `info` (consejo para la notificación informativa), `warning` (acción inmediata para la
  advertencia), "por qué importa" y acción recomendada. En `info`/`warning`, `{v}` se
  reemplaza por la lectura actual.
- **`SCENARIOS`**: cada escenario fija el paso de severidad (`0`–`5`) y, si hace falta, el texto
  exacto de la lectura (`{ step: 2, text: '129/84 mmHg' }`). Sin `text` se usa el dato del nivel.
- **`STEPS`**: etiqueta, color y riesgo (0–100) de cada uno de los 6 pasos.
- **`MOODS`**: pose, emoji de burbuja, emojis flotantes y texto de la placa para cada ánimo.
- **`MISSIONS`**: misiones, puntos y qué panel abren (`opens`).
- **`ACTIVITIES`** y **`SUDOKU`**: pausas del panel de recreación y el tablero de ejemplo.

El umbral que decide si una notificación es informativa o advertencia es
`worst.step >= 3` en `showNotification()` (`app.js`): pasos 0–2 → (i), pasos 3–5 → (!).

Los umbrales y textos provienen de la planilla original, copiada en
`docs/escenarios-y-umbrales.md`.

---

## Pasar el avatar a 3D

El avatar está encapsulado: `app.js` sólo llama a `avatar.setMood(moodId)`. Para reemplazarlo
por un modelo 3D animado hay que definir `window.AVATAR3D.setMood(moodId)` **antes** de que se
ejecute `avatar.js`. `assets/js/avatar3d.stub.js` incluye un ejemplo completo con Three.js
(GLTF + `AnimationMixer` + blendshapes de cara para cerrar los ojos).

Con eso, `avatar.js` agrega la clase `avatar--3d` al contenedor y deja de mostrar las poses 2D;
la burbuja de emojis, los flotantes y la placa de nombre siguen funcionando igual.

---

## Notas de implementación

- **Cero dependencias y cero build**: sólo HTML, CSS y módulos ES nativos.
- **Sin base de datos ni almacenamiento**: el estado vive en memoria; recargar vuelve al
  escenario predeterminado. La bitácora —incluidas las notas de voz, que son blobs de sesión—
  no persiste.
- **Accesibilidad**: gauges, misiones y casillas del sudoku son `<button>` reales, los modales
  usan `role="dialog"` + `aria-modal`, `Esc` cierra, `1`–`6` cambian de estado y
  `prefers-reduced-motion` apaga las animaciones.
- **Responsive**: HUD de 3 columnas en escritorio, 2 en tablet y móvil con la escena scrollable.
- **Assets**: la sala proviene del render de referencia del equipo; las poses y retratos se
  recortan y normalizan con `tools/prepare_assets.py` (Pillow). La insignia NASA es un SVG
  propio inspirado en la insignia oficial.

## Aviso

Los valores son simulados y sirven sólo para mostrar la interacción y la estética. No es un
dispositivo médico ni reemplaza una evaluación clínica. La insignia NASA es un homenaje
gráfico para la demo, no un material oficial.
