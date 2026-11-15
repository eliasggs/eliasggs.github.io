/* =====================================================================
   MONITOREO GAMIFICADO · lógica de la demo (sin backend, sin storage)
   ===================================================================== */

import { INDICATORS, SCENARIOS, STEPS, DEFAULT_SCENARIO, LOG_SEED } from './data.js';
import { createAvatar } from './avatar.js';

const $ = (sel, root = document) => root.querySelector(sel);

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
};

const avatar = createAvatar($('#avatarWrap'));

/* ---------- resolución del escenario ------------------------------- */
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
  const score = Math.max(4, Math.min(100, Math.round(100 - avgRisk * 0.92)));
  const worst = items.reduce((a, b) => (b.step > a.step ? b : a), items[0]);
  return { scenario, items, maxStep, score, worst };
}

/* ---------- gauges -------------------------------------------------- */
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
      `${ind.name}: ${text}, estado ${level.label}. Ver detalle y acción recomendada.`,
    );
  });
}

/* ---------- tablero general --------------------------------------- */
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
  if (step >= 5) return 'Crítico';
  if (step >= 4) return 'Alerta';
  if (step >= 3) return 'Precaución';
  if (step >= 2) return 'Leve';
  return 'Óptimo';
}

function updateBoard(result) {
  const { scenario, maxStep, score, worst } = result;
  const level = STEPS[maxStep];
  const label = globalLabel(maxStep);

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

  const plumbob = $('#plumbobWell');
  plumbob.style.setProperty('--plumb-a', level.c1);
  plumbob.style.setProperty('--plumb-b', level.c2);
  plumbob.dataset.level = String(maxStep);

  const chip = $('#globalChip');
  chip.textContent = label;
  chip.style.background = level.chip;

  $('#worstText').textContent = `${worst.ind.name} · ${worst.text}`;
  $('#streakValue').textContent =
    score >= 85 ? '7 días' : score >= 65 ? '4 días' : score >= 45 ? '2 días' : '0 días';
  $('#alertBadge').style.background = level.chip;
  $('#alertButton').classList.toggle('is-alarm', maxStep >= 4);
  document.body.dataset.severity = String(maxStep);
}

/* ---------- notificación estilo Sims ------------------------------ */
function showNotification(result, { auto = true } = {}) {
  const { worst } = result;
  const mood = scenarioById(state.scenarioId).mood;
  const portrait =
    mood === 'calmo' || mood === 'atento'
      ? 'avatar-calm-portrait.webp'
      : 'avatar-tired-portrait.webp';

  const notify = $('#notify');
  $('#notifyText').textContent = worst.ind.push;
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

/* ---------- bitácora ---------------------------------------------- */
function addLog(text, icon = '📝') {
  const time = new Date().toLocaleTimeString('es-AR', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  });
  state.log.unshift({ time, text, icon });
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
    list.append(li);
  });
  $('#logCount').textContent = `${state.log.length} registros`;
}

/* ---------- modales ------------------------------------------------ */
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
  modal.classList.remove('is-open');
  document.body.classList.remove('has-modal');
  document.getElementById('alertButton')?.setAttribute('aria-expanded', 'false');
  window.setTimeout(() => {
    modal.hidden = true;
  }, 180);
  lastFocus?.focus?.({ preventScroll: true });
}

/* ---------- selector de estados (!) -------------------------------- */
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

/* ---------- detalle de indicador ---------------------------------- */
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
  $('#detailPush').textContent = ind.push;
  $('#detailScaleNote').textContent = `Dato de prueba ${step + 1} de 6 · ${level.label}`;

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
      <span class="scale__label">${s.label}</span>`;
    scale.append(col);
  });

  $('#detailLogBtn').onclick = () => {
    addLog(`Revisaste ${ind.name}: ${text} (${level.label}). ${ind.action}`, ind.icon);
    closeModal('detailModal');
  };

  openModal('detailModal');
}

/* ---------- aplicar escenario -------------------------------------- */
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

/* ---------- reloj --------------------------------------------------- */
function startClock() {
  const tick = () => {
    $('#clockTime').textContent = new Date().toLocaleTimeString('es-AR', {
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hour12: false,
    });
  };
  tick();
  window.setInterval(tick, 1000);
}

/* ---------- layout -------------------------------------------------- */
function syncLayout() {
  const hud = document.querySelector('.hud');
  if (!hud) return;
  const h = Math.ceil(hud.getBoundingClientRect().height);
  if (h > 0) document.documentElement.style.setProperty('--hud-h', `${h}px`);
}

/* ---------- eventos ------------------------------------------------ */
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

  $('#logButton').addEventListener('click', () => {
    renderLog();
    openModal('logModal');
  });

  $('#logAddBtn').addEventListener('click', () => {
    addLog('Registraste un control manual en la bitácora.', '✍️');
  });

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

/* ---------- arranque ------------------------------------------------ */
function readDeepLink() {
  const params = new URLSearchParams(window.location.search);
  const scenarioParam = params.get('estado');
  if (scenarioParam && SCENARIOS.some((s) => s.id === scenarioParam)) {
    state.scenarioId = scenarioParam;
    state.deepLinkApplied = true;
  }
  return { openParam: params.get('open'), indicatorParam: params.get('indicador') };
}

function init() {
  const link = readDeepLink();

  buildGauges();
  buildScenarioCards();
  renderLog();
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

  const wantsModal = Boolean(link.openParam || link.indicatorParam);
  if (!wantsModal) {
    window.setTimeout(() => showNotification(result), 850);
  }

  // enlaces para compartir: ?estado=critico&open=states | &indicador=sleep
  window.setTimeout(() => {
    if (link.openParam === 'states') openModal('statesModal');
    else if (link.openParam === 'log') openModal('logModal');
    else if (link.indicatorParam) openDetail(link.indicatorParam);
  }, 160);
}

init();
