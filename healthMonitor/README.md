# ORION Habitat · gamified health monitoring demo

Static demo (no backend, no database, no build step) of a health monitoring panel with the look
of **The Sims 2** menus: an avatar with moods, six clinical gauges, notifications that change
with severity, gamified missions, a recreation sudoku and a logbook you can type into or record.

Built to be published as-is on **GitHub Pages**.

![Main screen](docs/screenshots/home.webp)

<p align="center">
  <img src="docs/screenshots/estados.webp" width="49%" alt="State selector opened from the (!) button" />
  <img src="docs/screenshots/detalle.webp" width="49%" alt="Indicator detail: thresholds and recommended action" />
</p>
<p align="center">
  <img src="docs/screenshots/recreacion.webp" width="49%" alt="Recreation activities with the sudoku solved" />
  <img src="docs/screenshots/critico.webp" width="49%" alt="Critical scenario with the visual alarm" />
</p>
<p align="center">
  <img src="docs/screenshots/mobile.webp" width="26%" alt="Mobile view" />
</p>

---

## What it shows

| Piece | Detail |
| --- | --- |
| **Avatar** | Two 2D poses (awake / tired) with breathing, sway, a sweat drop, a fever glow and trembling in the critical state. Thought bubble and floating emojis follow the mood. |
| **Gauges** | Six indicators: blood pressure, heart rate/HRV, blood sugar, temperature, sleep and mood (PANAS). Each with its value, a severity chip and a bar colored by the 6 levels of the threshold sheet. |
| **(!) button** | Opens the state selector. Keyboard `1`–`6` works too. |
| **States** | 6 scenarios: `16 sunrises` (default), `Orbit rest`, `Steady load`, `Early fatigue`, `Overload` and `Emergency`. |
| **Notification** | Sims-style window with a round portrait. If the worst indicator is at **Caution or above** it is a **warning (!)** with immediate actions; if it is at **Mild or Optimal** it is **informational (i)** with a tip. Neither one is meant to cause alarm. Clicking the body opens the detail. |
| **Detail** | Tapping a gauge shows the big reading, the 6-threshold scale with the active point, "why it matters" and the recommended action. *Note in logbook* opens the composer with the data prefilled. |
| **Wellness + missions** | Score 0–100 (base from the indicators + bonus per mission), NASA insignia with a ring in the risk color, global risk, worst indicator and care streak. Next to it, **5 missions** worth points. |
| **Sudoku** | The gold button at the top right opens **Recreation activities**: a playable 4×4 sudoku (mouse or keyboard) plus three more breaks (Cupola, breathing, snack). Solving it completes a mission. |
| **Logbook** | Session log with a composer: **write** an entry or **record a voice note** (MediaRecorder). Voice notes keep their audio player in the list. |

The default scenario reproduces the case the team asked for:

> Glucose: 104 mg/dL · BP: 129/84 mmHg · HR/HRV: 94 bpm / 32 ms · Temperature: 37.2 °C ·
> Sleep: 5.3 h / 70% · Mood: 26/27 — circadian deficit from 16 sunrises/day exposure.

---

## Running it

No install and no compilation. Any static server works:

```bash
# from the demo/ folder
python -m http.server 8123
# open http://127.0.0.1:8123/
```

> Double-clicking `index.html` **does not** work: the page uses ES modules (`type="module"`),
> which browsers block over `file://`. It has to be served over HTTP.

### Publishing to GitHub Pages

1. Push the contents of this folder to a repository (`main` branch).
2. *Settings → Pages → Build and deployment → Deploy from a branch* → `main` / `/ (root)`.
3. Done: `https://<user>.github.io/<repo>/`.

Every path is relative, so it also works from a subdirectory. The `.nojekyll` file keeps Jekyll
from processing the `assets/` folder.

> **Microphone**: the logbook recording uses `getUserMedia`, which browsers only allow on
> `https://` or `localhost`. It works on GitHub Pages (HTTPS); it does not when served over a
> local IP.

---

## Structure

```
index.html                  scene, HUD and modal markup
assets/css/style.css        Sims 2 look (bevels, gloss, chips, modals, sudoku)
assets/js/data.js           thresholds, scenarios, missions, activities and clinical copy
assets/js/app.js            state, gauges, notifications, missions, sudoku, logbook
assets/js/avatar.js         avatar + thought bubble + floating emojis (setMood API)
assets/js/avatar3d.stub.js  commented example for plugging in a 3D avatar
assets/img/                 room, poses, portraits, NASA insignia, buttons and icons
tools/prepare_assets.py     builds the assets from the original PNGs
tools/shot.mjs              screenshots over Chrome DevTools Protocol (development)
```

### Deep links (handy for demos)

```
/?estado=critico               opens directly on a scenario
/?open=states                  opens the state selector
/?open=sudoku                  opens recreation activities
/?open=log                     opens the logbook composer
/?indicador=sleep              opens an indicator detail
/?mision=breath                triggers a mission (breath, snack, log, sudoku, cupola)
```

They can be combined: `/?estado=alerta&open=states`.

---

## Editing content

All content lives in `assets/js/data.js`:

- **`INDICATORS`**: the 6 test data points of each indicator (`levels`), unit, device,
  `info` (tip for the informational notification), `warning` (immediate action for the
  warning), "why it matters" and the recommended action. In `info`/`warning`, `{v}` is replaced
  by the current reading.
- **`SCENARIOS`**: each scenario sets the severity step (`0`–`5`) and, when needed, the exact
  reading text (`{ step: 2, text: '129/84 mmHg' }`). Without `text` the level's own value is used.
- **`STEPS`**: label, color and risk (0–100) of each of the 6 steps.
- **`MOODS`**: pose, bubble emoji, floating emojis and nameplate text for each mood.
- **`MISSIONS`**: missions, points and which panel they open (`opens`).
- **`ACTIVITIES`** and **`SUDOKU`**: breaks in the recreation panel and the sample board.

The threshold that decides whether a notification is informational or a warning is
`worst.step >= 3` in `showNotification()` (`app.js`): steps 0–2 → (i), steps 3–5 → (!).

Thresholds and clinical texts come from the original team sheet, copied to
`docs/escenarios-y-umbrales.md` (it is in Spanish, as delivered; `data.js` holds the English
version used by the UI).

---

## Moving the avatar to 3D

The avatar is self-contained: `app.js` only calls `avatar.setMood(moodId)`. To swap it for an
animated 3D model, define `window.AVATAR3D.setMood(moodId)` **before** `avatar.js` runs.
`assets/js/avatar3d.stub.js` includes a full Three.js example (GLTF + `AnimationMixer` + face
blendshapes for closing the eyes).

When that is present, `avatar.js` adds the `avatar--3d` class to the container and stops showing
the 2D poses; the emoji bubble, floaters and nameplate keep working the same.

---

## Implementation notes

- **Zero dependencies, zero build**: plain HTML, CSS and native ES modules.
- **No database, no storage**: state lives in memory; a reload goes back to the default
  scenario. The logbook — including voice notes, which are session blobs — does not persist.
- **Accessibility**: gauges, missions and sudoku cells are real `<button>`s, modals use
  `role="dialog"` + `aria-modal`, `Esc` closes, `1`–`6` switch states and
  `prefers-reduced-motion` disables the animations.
- **Responsive**: 3-column HUD on desktop, 2 on tablet and a scrollable mobile layout.
- **Assets**: the room comes from the team's reference render; poses and portraits are cropped
  and normalized with `tools/prepare_assets.py` (Pillow). The NASA insignia is
  `assets/img/NASA_logo.svg`; because its red vector bursts out of the blue disc, it is drawn
  with `object-fit: contain` and framed by a round medallion whose rim takes the risk color.

## Disclaimer

All values are simulated and only serve to show the interaction and the visual style. This is
not a medical device and does not replace a clinical assessment. The NASA insignia belongs to
NASA and is used here as a demo homage, not as official material.
