# Hábitat ORION · demo de monitoreo gamificado de salud

Demo estática (sin backend, sin base de datos, sin build) de un panel de monitoreo de salud
con estética de los menús de **The Sims 2**: un avatar con estados de ánimo, seis gauges
clínicos, notificaciones emergentes y un selector de escenarios disparado por el botón **(!)**.

Pensada para publicarse tal cual en **GitHub Pages**.

![Pantalla principal](docs/screenshots/home.webp)

<p align="center">
  <img src="docs/screenshots/estados.webp" width="49%" alt="Selector de estados abierto desde el botón (!)" />
  <img src="docs/screenshots/detalle.webp" width="49%" alt="Detalle de un indicador con umbrales y acción recomendada" />
</p>
<p align="center">
  <img src="docs/screenshots/critico.webp" width="62%" alt="Escenario crítico con alarma visual" />
  <img src="docs/screenshots/mobile.webp" width="21%" alt="Vista móvil" />
</p>

---

## Qué muestra

| Pieza | Detalle |
| --- | --- |
| **Avatar** | Dos poses 2D (despierto / cansado) con respiración, balanceo, gota de sudor, resplandor de fiebre y temblor en estado crítico. Burbuja de pensamiento y emojis flotantes según el ánimo. |
| **Gauges** | Seis indicadores: presión arterial, FC/HRV, glucosa, temperatura, sueño y humor (PANAS). Cada uno con valor, chip de severidad y barra coloreada con los 6 niveles de la planilla de umbrales. |
| **Botón (!)** | Abre el selector de estados. También se puede usar el teclado `1`–`6`. |
| **Estados** | 6 escenarios: `16 amaneceres` (predeterminado), `Reposo en órbita`, `Carga moderada`, `Fatiga temprana`, `Sobrecarga` y `Emergencia`. |
| **Notificación** | Ventana estilo Sims con retrato circular, texto de la notificación push del indicador más comprometido y botón OK. Al hacer click en el cuerpo se abre el detalle. |
| **Detalle** | Al tocar un gauge: lectura grande, escala de 6 umbrales con el dato activo, "por qué importa", acción recomendada y notificación push. Botón para registrar en la bitácora. |
| **Índice de bienestar** | Puntaje 0–100 derivado del riesgo promedio, plumbob que cambia de color, riesgo global y racha de cuidado. |
| **Bitácora** | Registro de eventos de la sesión (en memoria, sin persistencia). |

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

---

## Estructura

```
index.html                  markup de la escena, HUD y modales
assets/css/style.css        estética Sims 2 (biseles, gloss, chips, modales)
assets/js/data.js           umbrales, escenarios, ánimos y textos clínicos
assets/js/app.js            estado, gauges, modales, bitácora, deep links
assets/js/avatar.js         avatar + burbuja + emojis flotantes (API setMood)
assets/js/avatar3d.stub.js  ejemplo comentado para enchufar un avatar 3D
assets/img/                 sala, poses, retratos, botones y favicon
tools/prepare_assets.py     prepara los assets desde los PNG originales
tools/shot.mjs              capturas por Chrome DevTools Protocol (desarrollo)
```

### Deep links (útiles para presentar)

```
/?estado=critico               abre directamente en un escenario
/?open=states                  abre el selector de estados
/?open=log                     abre la bitácora
/?indicador=sleep              abre el detalle de un indicador
```

Combinables: `/?estado=alerta&open=states`.

---

## Editar contenido

Todo el contenido clínico vive en `assets/js/data.js`:

- **`INDICATORS`**: los 6 datos de prueba de cada indicador (`levels`), unidad, dispositivo,
  notificación push, "por qué importa" y acción recomendada.
- **`SCENARIOS`**: cada escenario fija el paso de severidad (`0`–`5`) y, si hace falta, el texto
  exacto de la lectura (`{ step: 2, text: '129/84 mmHg' }`). Sin `text` se usa el dato del nivel.
- **`STEPS`**: etiqueta, color y riesgo (0–100) de cada uno de los 6 pasos.
- **`MOODS`**: pose, emoji de burbuja, emojis flotantes y texto de la placa para cada ánimo.

Para agregar un escenario alcanza con sumar un objeto a `SCENARIOS`; el selector y los atajos
`1`–`6` se generan solos (el atajo toma los primeros seis).

Los umbrales y textos provienen de la planilla original, copiada en `docs/escenarios-y-umbrales.md` (HMS CHeCS, Bio-Monitor,
i-STAT, ThermoLab, Actiwatch y escala PANAS).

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
  escenario predeterminado. La bitácora es de sesión.
- **Accesibilidad**: gauges y botones son `<button>` reales, los modales usan `role="dialog"` +
  `aria-modal`, `Esc` cierra, `1`–`6` cambian de estado y `prefers-reduced-motion` apaga las
  animaciones.
- **Responsive**: HUD de 3 columnas en escritorio, 2 en tablet y móvil con la escena scrollable.
- **Assets**: la sala proviene del render de referencia del equipo; las poses y retratos se
  recortan y normalizan con `tools/prepare_assets.py` (Pillow). Los iconos de los gauges son emoji.

## Aviso

Los valores son simulados y sirven sólo para mostrar la interacción y la estética. No es un
dispositivo médico ni reemplaza una evaluación clínica.
