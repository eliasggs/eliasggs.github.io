/* =====================================================================
   GAMIFIED MONITORING · demo logic (no backend, no storage)
   ===================================================================== */

import {
  INDICATORS,
  SCENARIOS,
  STEPS,
  DEFAULT_SCENARIO,
  LOG_SEED,
  MISSIONS,
  ACTIVITIES,
  SUDOKU,
} from './data.js';
import { createAvatar } from './avatar.js';

const $ = (sel, root = document) => root.querySelector(sel);

/* ---------- etiquetas cortas de la escala --------------------------- */
const SHORT_STEP = ['OPT', 'OPT', 'MILD', 'CAUT.', 'ALERT', 'CRIT.'];

/* ---------- formato de valores ------------------------------------- */
const FMT = {
  bp: (v) => `${v} mmHg`,
  hr: (v) => {
    const [bpm, ms] = v.split('/').map((s) => s.trim());
    return `${bpm} bpm / ${ms} ms`;
  },
  glucose: (v) => `${v} mg/dL`,
  temp: (v) => `${v} °C`,
  sleep: (v) => v,
  mood: (v) => v,
};

const state = {
  scenarioId: DEFAULT_SCENARIO,
  log: [...LOG_SEED],
  lastScore: null,
  notifyTimer: 0,
  deepLinkApplied: false,
  missions: new Set(),
  pendingAudio: null,
  recorder: null,
  recStart: 0,
  recTimer: 0,
  sudoku: null,
};

const avatar = createAvatar($('#avatarWrap'));

/* =====================================================================
   SCENARIO RESOLUTION
   ===================================================================== */
function scenarioById(id) {
  return SCENARIOS.find((s) => s.id === id) ?? SCENARIOS[0];
}

function stepOf(scenario, indicator) {
  const raw = scenario.values?.[indicator.id];
  if (raw === undefined) return 0;
  return typeof raw === 'number' ? raw : raw.step;
}

function resolve(scenario) {
  const items = INDICATORS.map((ind) => {
    const raw = scenario.values?.[ind.id];
    const step = stepOf(scenario, ind);
    const text =
      raw && typeof raw === 'object' && raw.text ? raw.text : FMT[ind.id](ind.levels[step]);
    return { ind, step, text, level: STEPS[step] };
  });

  const maxStep = Math.max(...items.map((i) => i.step));
  const avgRisk = items.reduce((acc, i) => acc + i.level.risk, 0) / items.length;
  const base = Math.max(4, Math.min(100, Math.round(100 - avgRisk * 0.92)));
  const worst = items.reduce((a, b) => (b.step > a.step ? b : a), items[0]);
  return { scenario, items, maxStep, base, worst };
}

function missionBonus() {
  return MISSIONS.filter((m) => state.missions.has(m.id)).reduce((acc, m) => acc + m.points, 0);
}

function currentScore() {
  const res = resolve(scenarioById(state.scenarioId));
  return Math.max(4, Math.min(100, res.base + missionBonus()));
}

/* =====================================================================
   GAUGES
   ===================================================================== */
function buildGauges() {
  const host = $('#gauges');
  host.replaceChildren();

  INDICATORS.forEach((ind) => {
    const card = document.createElement('button');
    card.type = 'button';
    card.className = 'gauge';
    card.dataset.indicator = ind.id;
    card.setAttribute('aria-haspopup', 'dialog');
    card.innerHTML = `
      <span class="gauge__icon" aria-hidden="true">${ind.icon}</span>
      <span class="gauge__body">
        <span class="gauge__head">
          <span class="gauge__name"><span class="gauge__name-full">${ind.name}</span><span class="gauge__name-short">${ind.short}</span></span>
          <span class="gauge__value"></span>
        </span>
        <span class="gauge__track" aria-hidden="true">
          <span class="gauge__fill"></span>
          <span class="gauge__gloss"></span>
        </span>
        <span class="gauge__foot">
          <span class="gauge__chip"></span>
          <span class="gauge__device">${ind.device}</span>
        </span>
      </span>`;

    card.addEventListener('click', () => openDetail(ind.id));
    host.append(card);
  });
}

function updateGauges(result) {
  result.items.forEach(({ ind, text, level }) => {
    const card = $(`.gauge[data-indicator="${ind.id}"]`);
    if (!card) return;
    card.style.setProperty('--c1', level.c1);
    card.style.setProperty('--c2', level.c2);
    card.classList.toggle('is-critical', level.risk >= 90);
    $('.gauge__value', card).textContent = text;
    $('.gauge__chip', card).textContent = level.label;
    $('.gauge__chip', card).style.background = level.chip;
    $('.gauge__fill', card).style.width = `${level.risk}%`;
    card.setAttribute(
      'aria-label',
      `${ind.name}: ${text}, ${level.label}. View details and the recommended action.`,
    );
  });
}

/* =====================================================================
   TABLERO GENERAL
   ===================================================================== */
function animateNumber(el, to) {
  const from = Number(el.dataset.value ?? 0);
  el.dataset.value = to;
  const start = performance.now();
  const dur = 620;
  function tick(now) {
    const t = Math.min(1, (now - start) / dur);
    const eased = 1 - Math.pow(1 - t, 3);
    el.textContent = Math.round(from + (to - from) * eased);
    if (t < 1) requestAnimationFrame(tick);
  }
  requestAnimationFrame(tick);
}

function globalLabel(step) {
  if (step >= 5) return 'Critical';
  if (step >= 4) return 'Alert';
  if (step >= 3) return 'Caution';
  if (step >= 2) return 'Mild';
  return 'Optimal';
}

function updateBoard(result) {
  const { scenario, maxStep, worst } = result;
  const level = STEPS[maxStep];
  const label = globalLabel(maxStep);
  const score = Math.max(4, Math.min(100, result.base + missionBonus()));

  $('#topStateEmoji').textContent = scenario.emoji;
  $('#topStateName').textContent = scenario.name;
  const tag = $('#topStateTag');
  tag.textContent = scenario.tag;
  tag.hidden = scenario.tag.toUpperCase() === label.toUpperCase();
  $('#topChip').textContent = label;
  $('#topChip').style.background = level.chip;

  const scoreEl = $('#scoreValue');
  if (state.lastScore === null) {
    scoreEl.textContent = score;
    scoreEl.dataset.value = score;
  } else {
    animateNumber(scoreEl, score);
  }
  state.lastScore = score;

  const badge = $('#nasaBadge');
  badge.style.setProperty('--ring', level.chip);
  badge.dataset.level = String(maxStep);

  const chip = $('#globalChip');
  chip.textContent = label;
  chip.style.background = level.chip;

  $('#worstText').textContent = `${worst.ind.name} · ${worst.text}`;
  $('#streakValue').textContent =
    score >= 85 ? '7 days' : score >= 65 ? '4 days' : score >= 45 ? '2 days' : '0 days';
  $('#alertBadge').style.background = level.chip;
  $('#alertButton').classList.toggle('is-alarm', maxStep >= 4);
  document.body.dataset.severity = String(maxStep);
}

function refreshBoard() {
  updateBoard(resolve(scenarioById(state.scenarioId)));
}

/* =====================================================================
   NOTIFICATION (informational / warning)
   ===================================================================== */
function showNotification(result, { auto = true } = {}) {
  const { worst } = result;
  const kind = worst.step >= 3 ? 'warn' : 'info';
  const template = kind === 'warn' ? worst.ind.warning : worst.ind.info;
  const text = template.replace('{v}', worst.text);

  const mood = scenarioById(state.scenarioId).mood;
  const portrait =
    mood === 'calmo' || mood === 'atento'
      ? 'avatar-calm-portrait.webp'
      : 'avatar-tired-portrait.webp';

  const notify = $('#notify');
  notify.dataset.kind = kind;
  const badge = $('#notifyBadge');
  badge.textContent = kind === 'warn' ? '!' : 'i';
  badge.className = `notify__badge is-${kind}`;
  $('#notifyKind').textContent = kind === 'warn' ? 'warning' : 'informational';
  $('#notifyText').textContent = text;
  $('#notifyPortrait').src = `assets/img/${portrait}`;
  $('#notifyIndicator').textContent = worst.ind.name;
  notify.dataset.indicator = worst.ind.id;
  notify.classList.remove('is-open');
  void notify.offsetWidth;
  notify.classList.add('is-open');

  clearTimeout(state.notifyTimer);
  if (auto) {
    state.notifyTimer = window.setTimeout(() => notify.classList.remove('is-open'), 16000);
  }
}

function hideNotification() {
  clearTimeout(state.notifyTimer);
  $('#notify').classList.remove('is-open');
}

/* =====================================================================
   MISIONES
   ===================================================================== */
function renderMissions() {
  const host = $('#missionsList');
  host.replaceChildren();

  MISSIONS.forEach((mission) => {
    const done = state.missions.has(mission.id);
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = `mission${done ? ' is-done' : ''}`;
    btn.disabled = done;
    btn.title = done ? 'Mission complete' : `${mission.detail} · +${mission.points} wellness`;
    btn.innerHTML = `
      <span class="mission__icon" aria-hidden="true">${mission.icon}</span>
      <span class="mission__text">
        <b>${mission.label}</b>
        <small>${mission.detail}</small>
      </span>
      <span class="mission__pts">+${mission.points}</span>
      <span class="mission__check" aria-hidden="true">${done ? '✓' : ''}</span>`;
    btn.addEventListener('click', () => onMissionClick(mission));
    host.append(btn);
  });

  $('#missionsCount').textContent = `${state.missions.size}/${MISSIONS.length}`;
}

function completeMission(id) {
  const mission = MISSIONS.find((m) => m.id === id);
  if (!mission || state.missions.has(id)) return false;
  state.missions.add(id);
  renderMissions();
  addLog(`Mission complete · ${mission.label} (+${mission.points} wellness). ${mission.done}`, mission.icon);
  refreshBoard();
  updateRecreationScore();
  return true;
}

function onMissionClick(mission) {
  if (state.missions.has(mission.id)) return;
  if (mission.opens === 'log') {
    openLog('Note for the "Note in logbook" mission: ');
    return;
  }
  if (mission.opens === 'recreation') {
    openRecreation(mission.id === 'sudoku' ? 'sudoku' : 'cupola');
    return;
  }
  completeMission(mission.id);
}

/* =====================================================================
   RECREATION · SUDOKU
   ===================================================================== */
function initSudoku() {
  state.sudoku = {
    grid: SUDOKU.puzzle.map((row) => [...row]),
    given: SUDOKU.puzzle.map((row) => row.map((v) => v !== 0)),
    selected: null,
    solved: false,
  };
}

function buildSudokuPad() {
  const pad = $('#sudokuPad');
  pad.replaceChildren();
  [1, 2, 3, 4].forEach((n) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'sudoku__num';
    b.textContent = String(n);
    b.setAttribute('aria-label', `Escribir ${n}`);
    b.addEventListener('click', () => sudokuInput(n));
    pad.append(b);
  });
  const clear = document.createElement('button');
  clear.type = 'button';
  clear.className = 'sudoku__num sudoku__num--clear';
  clear.textContent = '⌫';
  clear.setAttribute('aria-label', 'Borrar casilla');
  clear.addEventListener('click', () => sudokuInput(0));
  pad.append(clear);
}

function renderSudoku() {
  const s = state.sudoku;
  if (!s) return;
  const board = $('#sudokuBoard');
  board.replaceChildren();

  for (let r = 0; r < 4; r += 1) {
    for (let c = 0; c < 4; c += 1) {
      const value = s.grid[r][c];
      const cell = document.createElement('button');
      cell.type = 'button';
      cell.className = 'sudoku__cell';
      if (s.given[r][c]) cell.classList.add('is-given');
      if (!s.given[r][c] && value !== 0 && value !== SUDOKU.solution[r][c]) cell.classList.add('is-wrong');
      if (!s.given[r][c] && value !== 0 && value === SUDOKU.solution[r][c]) cell.classList.add('is-ok');
      if (s.selected && s.selected.r === r && s.selected.c === c) cell.classList.add('is-selected');
      if (c === 1) cell.classList.add('box-right');
      if (r === 1) cell.classList.add('box-bottom');
      cell.textContent = value === 0 ? '' : String(value);
      cell.disabled = s.given[r][c] || s.solved;
      cell.setAttribute(
        'aria-label',
        `Row ${r + 1}, column ${c + 1}${value ? `: ${value}` : ': empty'}`,
      );
      cell.addEventListener('click', () => {
        if (s.solved) return;
        s.selected = { r, c };
        renderSudoku();
      });
      board.append(cell);
    }
  }
}

function sudokuInput(value) {
  const s = state.sudoku;
  if (!s || s.solved || !s.selected) return;
  const { r, c } = s.selected;
  if (s.given[r][c]) return;
  s.grid[r][c] = value;

  const complete = s.grid.every((row, ri) => row.every((v, ci) => v === SUDOKU.solution[ri][ci]));
  if (complete) {
    s.solved = true;
    s.selected = null;
    $('#sudokuStatus').textContent = 'Solved! +4 wellness';
    completeMission('sudoku');
  }
  renderSudoku();
}

function resetSudoku() {
  initSudoku();
  $('#sudokuStatus').textContent = '4 × 4 · fill in the empty cells';
  renderSudoku();
}

function buildActivities() {
  const host = $('#activitiesList');
  host.replaceChildren();

  ACTIVITIES.forEach((activity) => {
    const done = state.missions.has(activity.missionId);
    const article = document.createElement('article');
    article.className = `activity${done ? ' is-done' : ''}`;
    article.innerHTML = `
      <span class="activity__icon" aria-hidden="true">${activity.icon}</span>
      <div class="activity__text">
        <b>${activity.title}</b>
        <p>${activity.text}</p>
      </div>
      <button class="simbtn ${done ? 'simbtn--ghost' : 'simbtn--ok'} activity__btn" type="button" ${done ? 'disabled' : ''}>
        ${done ? 'Done' : 'Do it'}
      </button>`;
    article.querySelector('button').addEventListener('click', () => {
      completeMission(activity.missionId);
      buildActivities();
    });
    host.append(article);
  });
}

function updateRecreationScore() {
  const el = $('#recreationScore');
  if (!el) return;
  el.querySelector('b').textContent = `${currentScore()}/100 · ${state.missions.size}/${MISSIONS.length} missions`;
}

function openRecreation(focus = 'sudoku') {
  if (!state.sudoku) initSudoku();
  if (!state.sudoku.solved) $('#sudokuStatus').textContent = '4 × 4 · fill in the empty cells';
  renderSudoku();
  buildSudokuPad();
  buildActivities();
  updateRecreationScore();
  openModal('recreationModal');
  if (focus === 'sudoku') {
    window.setTimeout(() => $('#sudokuBoard')?.focus?.({ preventScroll: true }), 220);
  }
}

/* =====================================================================
   LOGBOOK
   ===================================================================== */
function timeNow() {
  return new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: false });
}

function addLog(text, icon = '📝', audio = null) {
  state.log.unshift({ time: timeNow(), text, icon, audio });
  state.log = state.log.slice(0, 40);
  renderLog();
}

function renderLog() {
  const list = $('#logList');
  list.replaceChildren();

  state.log.forEach((entry) => {
    const li = document.createElement('li');
    li.className = 'log__item';
    li.innerHTML = `
      <span class="log__icon" aria-hidden="true">${entry.icon}</span>
      <span class="log__time">${entry.time}</span>
      <span class="log__text">${entry.text}</span>`;
    if (entry.audio) {
      const audio = document.createElement('audio');
      audio.controls = true;
      audio.preload = 'none';
      audio.src = entry.audio;
      audio.className = 'log__audio';
      li.querySelector('.log__text').append(audio);
    }
    list.append(li);
  });

  $('#logCount').textContent = `${state.log.length} entries`;
}

function setRecStatus(message) {
  $('#recStatus').textContent = message;
}

function resetComposer() {
  $('#entryText').value = '';
  state.pendingAudio = null;
  $('#recPlayback').hidden = true;
  $('#recPlayback').replaceChildren();
  setRecStatus('');
  $('#recordBtn').textContent = 'Grabar nota';
  $('#recordBtn').classList.remove('is-recording');
}

function openLog(prefill = '') {
  renderLog();
  if (prefill) $('#entryText').value = prefill;
  openModal('logModal');
  window.setTimeout(() => $('#entryText')?.focus({ preventScroll: true }), 220);
}

function saveEntry() {
  const text = $('#entryText').value.trim();
  const audio = state.pendingAudio;
  if (!text && !audio) {
    setRecStatus('Write something or record a note before saving.');
    return;
  }
  addLog(text || 'Voice note in the logbook.', '📝', audio?.url ?? null);
  resetComposer();
  completeMission('log');
  setRecStatus('Entry saved to the logbook.');
}

async function toggleRecording() {
  const btn = $('#recordBtn');

  if (state.recorder && state.recorder.state === 'recording') {
    state.recorder.stop();
    clearInterval(state.recTimer);
    return;
  }
  if (!navigator.mediaDevices?.getUserMedia || typeof MediaRecorder === 'undefined') {
    setRecStatus('Este navegador no permite grabar audio.');
    return;
  }

  try {
    const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    const chunks = [];
    const recorder = new MediaRecorder(stream);
    state.recorder = recorder;
    state.recStart = Date.now();

    recorder.addEventListener('dataavailable', (event) => {
      if (event.data.size) chunks.push(event.data);
    });

    recorder.addEventListener('stop', () => {
      stream.getTracks().forEach((track) => track.stop());
      clearInterval(state.recTimer);
      const blob = new Blob(chunks, { type: recorder.mimeType || 'audio/webm' });
      const url = URL.createObjectURL(blob);
      const seconds = Math.max(1, Math.round((Date.now() - state.recStart) / 1000));
      state.pendingAudio = { url, seconds };

      const playback = $('#recPlayback');
      playback.hidden = false;
      playback.replaceChildren();
      const audio = document.createElement('audio');
      audio.controls = true;
      audio.src = url;
      const label = document.createElement('span');
      label.className = 'composer__status';
      label.textContent = `Voice note · ${seconds}s`;
      playback.append(audio, label);

      btn.textContent = 'Grabar nota';
      btn.classList.remove('is-recording');
      setRecStatus('Nota lista. Guardala cuando quieras.');
    });

    recorder.start();
    btn.textContent = 'Stop';
    btn.classList.add('is-recording');
    setRecStatus('Recording 0s…');
    state.recTimer = window.setInterval(() => {
      const seconds = Math.round((Date.now() - state.recStart) / 1000);
      setRecStatus(`Recording ${seconds}s…`);
    }, 500);
  } catch {
    setRecStatus('Could not access the microphone (permission or device).');
  }
}

/* =====================================================================
   MODALES
   ===================================================================== */
let lastFocus = null;

function openModal(id) {
  const modal = document.getElementById(id);
  if (!modal) return;
  lastFocus = document.activeElement;
  modal.hidden = false;
  requestAnimationFrame(() => modal.classList.add('is-open'));
  document.body.classList.add('has-modal');
  document.getElementById('alertButton')?.setAttribute('aria-expanded', 'true');
  const focusable = modal.querySelector('.scenario.is-active') || modal.querySelector('.panel__x');
  focusable?.focus?.({ preventScroll: true });
}

function closeModal(id) {
  const modal = id ? document.getElementById(id) : document.querySelector('.modal.is-open');
  if (!modal) return;
  if (modal.id === 'logModal' && state.recorder?.state === 'recording') {
    state.recorder.stop();
    clearInterval(state.recTimer);
  }
  modal.classList.remove('is-open');
  document.body.classList.remove('has-modal');
  document.getElementById('alertButton')?.setAttribute('aria-expanded', 'false');
  window.setTimeout(() => {
    modal.hidden = true;
  }, 180);
  lastFocus?.focus?.({ preventScroll: true });
}

/* =====================================================================
   SELECTOR DE ESTADOS
   ===================================================================== */
function buildScenarioCards() {
  const grid = $('#statesGrid');
  grid.replaceChildren();

  SCENARIOS.forEach((scenario, index) => {
    const result = resolve(scenario);
    const card = document.createElement('button');
    card.type = 'button';
    card.className = 'scenario';
    card.dataset.scenario = scenario.id;
    card.innerHTML = `
      <span class="scenario__key">${index + 1}</span>
      <span class="scenario__emoji" aria-hidden="true">${scenario.emoji}</span>
      <span class="scenario__name">${scenario.name}</span>
      <span class="scenario__tag">${scenario.tag}</span>
      <span class="scenario__dots">
        ${result.items
          .map(
            (i) =>
              `<i style="background:${i.level.chip}" title="${i.ind.name}: ${i.level.label}"></i>`,
          )
          .join('')}
      </span>
      <span class="scenario__blurb">${scenario.blurb}</span>`;
    card.addEventListener('click', () => {
      applyScenario(scenario.id, { reason: 'Cambio de escenario desde el selector (!).' });
      closeModal('statesModal');
    });
    grid.append(card);
  });
}

function markActiveScenario() {
  document.querySelectorAll('.scenario').forEach((card) => {
    card.classList.toggle('is-active', card.dataset.scenario === state.scenarioId);
  });
}

/* =====================================================================
   DETALLE DE INDICADOR
   ===================================================================== */
function openDetail(indicatorId) {
  const result = resolve(scenarioById(state.scenarioId));
  const item = result.items.find((i) => i.ind.id === indicatorId);
  if (!item) return;
  const { ind, step, text, level } = item;

  $('#detailIcon').textContent = ind.icon;
  $('#detailName').textContent = ind.name;
  $('#detailDevice').textContent = ind.device;
  $('#detailValue').textContent = text;
  $('#detailChip').textContent = level.label;
  $('#detailChip').style.background = level.chip;
  $('#detailWhy').textContent = ind.why;
  $('#detailAction').textContent = ind.action;
  $('#detailScaleNote').textContent = `Test data ${step + 1} of 6 · ${level.label}`;

  const scale = $('#detailScale');
  scale.replaceChildren();
  ind.levels.forEach((raw, i) => {
    const s = STEPS[i];
    const col = document.createElement('div');
    col.className = 'scale__col' + (i === step ? ' is-active' : '');
    col.style.setProperty('--c1', s.c1);
    col.style.setProperty('--c2', s.c2);
    col.innerHTML = `
      <span class="scale__value">${FMT[ind.id](raw)}</span>
      <span class="scale__bar"></span>
      <span class="scale__label">${SHORT_STEP[i]}</span>`;
    scale.append(col);
  });

  $('#detailLogBtn').onclick = () => {
    closeModal('detailModal');
    openLog(`${ind.name}: ${text} (${level.label}). `);
  };

  openModal('detailModal');
}

/* =====================================================================
   APLICAR ESCENARIO
   ===================================================================== */
function applyScenario(id, { reason, silent = false } = {}) {
  const scenario = scenarioById(id);
  state.scenarioId = scenario.id;
  const result = resolve(scenario);

  avatar.setMood(scenario.mood);
  updateGauges(result);
  updateBoard(result);
  markActiveScenario();
  showNotification(result);

  if (!silent) {
    addLog(reason ?? `Escenario aplicado: ${scenario.name}.`, scenario.emoji);
  }
}

/* =====================================================================
   RELOJ
   ===================================================================== */
function startClock() {
  const tick = () => {
    $('#clockTime').textContent = new Date().toLocaleTimeString([], {
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hour12: false,
    });
  };
  tick();
  window.setInterval(tick, 1000);
}

/* =====================================================================
   LAYOUT
   ===================================================================== */
function syncLayout() {
  const hud = document.querySelector('.hud');
  if (!hud) return;
  const h = Math.ceil(hud.getBoundingClientRect().height);
  if (h > 0) document.documentElement.style.setProperty('--hud-h', `${h}px`);
}

/* =====================================================================
   EVENTOS
   ===================================================================== */
function wireEvents() {
  $('#alertButton').addEventListener('click', () => {
    markActiveScenario();
    openModal('statesModal');
  });

  $('#btnNotifyOk').addEventListener('click', hideNotification);

  $('#notify').addEventListener('click', (event) => {
    if (event.target.closest('#btnNotifyOk')) return;
    const id = $('#notify').dataset.indicator;
    if (id) {
      hideNotification();
      openDetail(id);
    }
  });

  $('#logButton').addEventListener('click', () => openLog());
  $('#sudokuButton').addEventListener('click', () => openRecreation('sudoku'));
  $('#recreationDone').addEventListener('click', () => closeModal('recreationModal'));
  $('#sudokuReset').addEventListener('click', resetSudoku);
  $('#recordBtn').addEventListener('click', toggleRecording);
  $('#saveEntry').addEventListener('click', saveEntry);

  $('#resetScenario').addEventListener('click', () => {
    applyScenario(DEFAULT_SCENARIO, { reason: 'Escenario predeterminado restablecido.' });
    closeModal('statesModal');
  });

  document.querySelectorAll('[data-close]').forEach((btn) => {
    btn.addEventListener('click', () => closeModal(btn.closest('.modal')?.id));
  });

  document.querySelectorAll('.modal__backdrop').forEach((backdrop) => {
    backdrop.addEventListener('click', () => closeModal(backdrop.closest('.modal')?.id));
  });

  window.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') {
      closeModal();
      return;
    }

    const target = event.target;
    const typing =
      /^(INPUT|TEXTAREA|SELECT)$/.test(target?.tagName ?? '') || target?.isContentEditable;
    if (typing) return;

    const recreationOpen = $('#recreationModal')?.classList.contains('is-open');
    if (recreationOpen) {
      if (/^[1-4]$/.test(event.key)) {
        sudokuInput(Number(event.key));
        event.preventDefault();
      } else if (event.key === 'Backspace' || event.key === 'Delete') {
        sudokuInput(0);
        event.preventDefault();
      }
      return;
    }

    if (event.altKey || event.ctrlKey || event.metaKey) return;
    const n = Number(event.key);
    if (n >= 1 && n <= SCENARIOS.length) {
      applyScenario(SCENARIOS[n - 1].id, {
        reason: `Escenario ${n}: ${SCENARIOS[n - 1].name}.`,
      });
      if (document.querySelector('.modal.is-open')) closeModal();
    }
  });
}

/* =====================================================================
   ARRANQUE
   ===================================================================== */
function readDeepLink() {
  const params = new URLSearchParams(window.location.search);
  const scenarioParam = params.get('estado');
  if (scenarioParam && SCENARIOS.some((s) => s.id === scenarioParam)) {
    state.scenarioId = scenarioParam;
    state.deepLinkApplied = true;
  }
  return {
    openParam: params.get('open'),
    indicatorParam: params.get('indicador'),
    missionParam: params.get('mision'),
  };
}

function init() {
  const link = readDeepLink();

  buildGauges();
  buildScenarioCards();
  renderMissions();
  renderLog();
  buildActivities();
  startClock();
  wireEvents();

  const result = resolve(scenarioById(state.scenarioId));
  avatar.setMood(scenarioById(state.scenarioId).mood);
  updateGauges(result);
  updateBoard(result);
  markActiveScenario();

  syncLayout();
  window.addEventListener('resize', () => requestAnimationFrame(syncLayout));
  document.fonts?.ready?.then(syncLayout);

  const wantsModal = Boolean(link.openParam || link.indicatorParam || link.missionParam);
  if (!wantsModal) {
    window.setTimeout(() => showNotification(result), 850);
  }

  // enlaces para compartir: ?estado=critico&open=states | &indicador=sleep | &open=sudoku | &mision=breath
  window.setTimeout(() => {
    if (link.openParam === 'states') openModal('statesModal');
    else if (link.openParam === 'log') openLog();
    else if (link.openParam === 'sudoku' || link.openParam === 'recreation') openRecreation('sudoku');
    else if (link.indicatorParam) openDetail(link.indicatorParam);
    else if (link.missionParam) {
      const mission = MISSIONS.find((m) => m.id === link.missionParam);
      if (mission) onMissionClick(mission);
    }
  }, 160);
}



init();
