/* =====================================================================
   SIMULATION DATA
   Source of scenarios and thresholds: docs/escenarios-y-umbrales.md
   (kept in Spanish as delivered by the team — it is the original spec)
   ===================================================================== */

/** Six severity steps used by the 6 test data points of every indicator. */
export const STEPS = [
  { key: 'optimo', label: 'OPTIMAL', emoji: '😊', c1: '#8ce87b', c2: '#2f9e3f', risk: 10, chip: '#2f9e3f' },
  { key: 'optimo2', label: 'OPTIMAL', emoji: '🙂', c1: '#8ce87b', c2: '#2f9e3f', risk: 22, chip: '#2f9e3f' },
  { key: 'leve', label: 'Mild', emoji: '😌', c1: '#d9ee63', c2: '#79a521', risk: 38, chip: '#6f9b1c' },
  { key: 'precaucion', label: 'Caution', emoji: '😐', c1: '#ffdb63', c2: '#e09b12', risk: 56, chip: '#c98610' },
  { key: 'alerta', label: 'Alert', emoji: '😟', c1: '#ffb055', c2: '#d9621a', risk: 76, chip: '#cf5a14' },
  { key: 'critico', label: 'Critical', emoji: '😰', c1: '#ff7a68', c2: '#bf1414', risk: 100, chip: '#bf1414' },
];

/**
 * Every indicator declares its 6 test data points, its unit and its clinical copy.
 * `info`    → informational notification (i): a tip, no urgency.
 * `warning` → warning notification (!): immediate action, without alarmism.
 * In both texts `{v}` is replaced by the current reading.
 */
export const INDICATORS = [
  {
    id: 'bp',
    name: 'Blood pressure',
    short: 'Pressure',
    icon: '🩺',
    device: 'HMS CHeCS',
    unit: 'mmHg',
    levels: ['116/75', '119/78', '126/82', '135/87', '144/92', '154/99'],
    info:
      'Your pressure is in range. Keep hydrated and add a few minutes of deep breathing today.',
    warning:
      'Your blood pressure reached {v}. Immediate action: sit down, loosen your shoulders, breathe ' +
      'slowly for 5 minutes and take the reading again. If it does not come down, let the medical team ' +
      'know — no need to rush.',
    why:
      'In space, body fluids shift toward the head and the heart works differently to adapt, which is ' +
      'why keeping it in check is key. Have you had a heavy workload today?',
    action:
      'Stay well hydrated, take a few minutes to breathe deeply and check that your daily exercise ' +
      'routine on ARED is up to date.',
  },
  {
    id: 'hr',
    name: 'Heart rate / HRV',
    short: 'HR / HRV',
    icon: '❤️',
    device: 'ECG Holter · Bio-Monitor',
    unit: 'bpm / ms',
    levels: ['70 / 68', '74 / 62', '88 / 45', '99 / 31', '108 / 21', '118 / 14'],
    info:
      'Your pulse is calm and HRV looks healthy. A short breathing break helps keep it that way.',
    warning:
      'Your HR/HRV read {v}: your body is piling up fatigue. Immediate action: 2 minutes of 4-6 ' +
      'breathing, no caffeine and no physical effort until the next check-in.',
    why:
      'HRV measures heart rate variability and is the premier indicator of how your autonomic nervous ' +
      'system works (the sympathetic "fight or flight" side and the parasympathetic "rest and recover" ' +
      'side). When it drops, it warns that your body is accumulating fatigue or stress before you notice.',
    action:
      'Take a short 2-minute guided breathing pause right here to help your heart shift down a gear.',
  },
  {
    id: 'glucose',
    name: 'Blood sugar',
    short: 'Glucose',
    icon: '🩸',
    device: 'i-STAT',
    unit: 'mg/dL',
    levels: ['92', '85', '76', '69', '63', '58'],
    info: 'Glucose in range. If you are training later, add a snack from your rations first.',
    warning:
      'Glucose at {v}. Immediate action: eat a carbohydrate ration now, sit down and measure again ' +
      'in 15 minutes.',
    why:
      'Glucose is the brain and muscles’ favorite and fastest fuel. In microgravity the body spends ' +
      'energy differently, and sustained high spikes (>140 mg/dL) also put a strain on metabolism.',
    action:
      'Recharge with a balanced snack from your rations right now to avoid dizziness or a lack of ' +
      'concentration.',
  },
  {
    id: 'temp',
    name: 'Body temperature',
    short: 'Temp.',
    icon: '🌡️',
    device: 'ThermoLab',
    unit: '°C',
    levels: ['37.0', '37.2', '37.6', '38.0', '38.4', '38.9'],
    info: 'Temperature is stable. If the module feels warm, drink a little more than usual.',
    warning:
      'Temperature at {v}. Immediate action: hydrate, step out of intense effort and take the ' +
      'reading again in 30 minutes. If it keeps climbing, contact the medical team.',
    why:
      'Without gravity or natural air currents, the body has a harder time releasing heat and ' +
      'temperature tends to drift slightly up. High values can point to infection or overheating.',
    action:
      'Hydrate well, rest from intense physical effort and notify the medical team on Earth if it ' +
      'keeps rising.',
  },
  {
    id: 'sleep',
    name: 'Sleep',
    short: 'Sleep',
    icon: '😴',
    device: 'Actiwatch',
    unit: 'h · efficiency',
    levels: ['8.1 h · 91%', '7.7 h · 88%', '6.9 h · 82%', '6.1 h · 77%', '5.3 h · 70%', '4.4 h · 61%'],
    info: 'You slept well. Keep your rest schedule and skip screens before heading into the bunk.',
    warning:
      'You slept {v}. Immediate action: dim the cabin lights, take 10 minutes away from screens ' +
      'and flag it if the fatigue is still there on your next shift.',
    why:
      'Quality sleep is essential to consolidate memory, repair muscles and keep your reflexes sharp ' +
      'in an environment where we see 16 sunrises a day. Could something else be going on?',
    action:
      'Record your thoughts in the app logbook — it helps settle the recurring thoughts that ' +
      'sometimes keep us from sleeping.',
  },
  {
    id: 'mood',
    name: 'Mood',
    short: 'Mood',
    icon: '🧠',
    device: 'PANAS · Logbook',
    unit: 'PA / NA',
    levels: ['44 / 11', '40 / 13', '33 / 19', '27 / 25', '21 / 31', '15 / 39'],
    info: 'Your mood is in a good place. Ten minutes in the Cupola help keep it there.',
    warning:
      'We noticed you are carrying more today ({v}). Immediate action: 10 minutes in the Cupola, ' +
      'your favorite music or a PPC with Earth. Not urgent, but do not let it slide.',
    why:
      'Being far from home and inside a closed space is a huge challenge for anyone, and taking care ' +
      'of your mind matters as much as training your muscles.',
    action:
      'Take 10 minutes to look at Earth through the Cupola window (enjoy the Overview Effect!), listen ' +
      'to your favorite music or schedule a Private Psychological Conference (PPC) with Earth.',
  },
];

/**
 * Scenarios selectable from the (!) button.
 * `values` fixes the severity step and the exact text of each indicator.
 */
export const SCENARIOS = [
  {
    id: 'mixto',
    name: '16 sunrises',
    tag: 'DEFAULT',
    emoji: '🌅',
    blurb:
      'Circadian deficit from exposure to 16 sunrises/day; elevated risk of cognitive fatigue and operator error.',
    mood: 'agotado',
    values: {
      glucose: { step: 0, text: '104 mg/dL' },
      bp: { step: 2, text: '129/84 mmHg' },
      hr: { step: 3, text: '94 bpm / 32 ms' },
      temp: { step: 1, text: '37.2 °C' },
      sleep: { step: 4, text: '5.3 h · 70%' },
      mood: { step: 4, text: '26 / 27' },
    },
  },
  {
    id: 'optimo',
    name: 'Orbit rest',
    tag: 'OPTIMAL',
    emoji: '✨',
    blurb: 'All indicators in range. Ideal window for high-precision tasks.',
    mood: 'calmo',
    values: { bp: 0, hr: 0, glucose: 0, temp: 0, sleep: 0, mood: 0 },
  },
  {
    id: 'leve',
    name: 'Steady load',
    tag: 'MILD',
    emoji: '🍃',
    blurb: 'Minor deviations piling up. Worth adjusting the routine before the next shift.',
    mood: 'atento',
    values: { bp: 2, hr: 2, glucose: 2, temp: 2, sleep: 2, mood: 2 },
  },
  {
    id: 'precaucion',
    name: 'Early fatigue',
    tag: 'CAUTION',
    emoji: '😮‍💨',
    blurb: 'Early fatigue with several systems involved. Ease the load and activate the breaks.',
    mood: 'tenso',
    values: { bp: 3, hr: 3, glucose: 3, temp: 3, sleep: 3, mood: 3 },
  },
  {
    id: 'alerta',
    name: 'Overload',
    tag: 'ALERT',
    emoji: '😴',
    blurb: 'Body and mind alerting at the same time. Needs the health team to step in.',
    mood: 'agotado',
    values: { bp: 4, hr: 4, glucose: 4, temp: 4, sleep: 4, mood: 4 },
  },
  {
    id: 'critico',
    name: 'Emergency',
    tag: 'CRITICAL',
    emoji: '🚨',
    blurb: 'Critical thresholds exceeded. Emergency protocol and immediate contact with Earth.',
    mood: 'critico',
    values: { bp: 5, hr: 5, glucose: 5, temp: 5, sleep: 5, mood: 5 },
  },
];

/** Default state requested for the demo. */
export const DEFAULT_SCENARIO = 'mixto';

/** How the avatar reacts to each mood. */
export const MOODS = {
  calmo: {
    pose: 'calm',
    face: '😊',
    bubble: '😊',
    nameplate: 'Calm · in range',
    floats: ['✨', '💚', '🌟'],
    intensity: 'low',
    portrait: 'avatar-calm-portrait.webp',
  },
  atento: {
    pose: 'calm',
    face: '🙂',
    bubble: '🙂',
    nameplate: 'Watchful · mild deviation',
    floats: ['🍃', '💧', '☀️'],
    intensity: 'low',
    portrait: 'avatar-calm-portrait.webp',
  },
  tenso: {
    pose: 'tired',
    face: '😟',
    bubble: '😮‍💨',
    nameplate: 'Tense · early fatigue',
    floats: ['😮‍💨', '💤', '💧'],
    intensity: 'mid',
    portrait: 'avatar-tired-portrait.webp',
  },
  agotado: {
    pose: 'tired',
    face: '😵‍💫',
    bubble: '🥱',
    nameplate: 'Exhausted · sleep debt',
    floats: ['💤', '🌅', '☕'],
    intensity: 'high',
    portrait: 'avatar-tired-portrait.webp',
  },
  critico: {
    pose: 'tired',
    face: '🚨',
    bubble: '🚨',
    nameplate: 'Emergency · critical threshold',
    floats: ['🚨', '❗', '🥵'],
    intensity: 'critical',
    portrait: 'avatar-tired-portrait.webp',
  },
};

/**
 * Gamified missions that raise the wellness score.
 * `opens` names the panel the mission opens; without it, a single click completes it.
 */
export const MISSIONS = [
  {
    id: 'breath',
    icon: '🫁',
    label: 'Guided breathing',
    detail: '2 minutes of 4-6 breathing',
    points: 8,
    done: 'You did 2 minutes of guided 4-6 breathing.',
  },
  {
    id: 'snack',
    icon: '🍎',
    label: 'Balanced snack',
    detail: 'One ration from your stores',
    points: 6,
    done: 'You logged a balanced snack from your rations.',
  },
  {
    id: 'log',
    icon: '📝',
    label: 'Note in logbook',
    detail: 'Write or record an entry',
    points: 5,
    opens: 'log',
    done: 'You wrote an entry in the logbook.',
  },
  {
    id: 'sudoku',
    icon: '🧩',
    label: 'Onboard sudoku',
    detail: 'Complete the recreation board',
    points: 4,
    opens: 'recreation',
    done: 'You solved the recreation sudoku.',
  },
  {
    id: 'cupola',
    icon: '🌍',
    label: 'Cupola window',
    detail: '10 minutes watching Earth',
    points: 7,
    opens: 'recreation',
    done: 'You took 10 minutes in the Cupola for the Overview Effect.',
  },
];

/** Activities inside the recreation panel (besides the sudoku). */
export const ACTIVITIES = [
  {
    id: 'cupola',
    icon: '🌍',
    title: 'Cupola · Overview Effect',
    text: 'Ten minutes watching Earth. It lowers your pulse and clears your head.',
    missionId: 'cupola',
  },
  {
    id: 'breath',
    icon: '🫁',
    title: 'Guided breathing',
    text: 'Inhale for 4 seconds, exhale for 6. Two minutes are enough to change your tone.',
    missionId: 'breath',
  },
  {
    id: 'snack',
    icon: '🍎',
    title: 'Snack break',
    text: 'One balanced ration from your stores and back to the board with energy.',
    missionId: 'snack',
  },
];

/** Recreation sudoku (4x4). 0 = empty cell. */
export const SUDOKU = {
  solution: [
    [1, 2, 3, 4],
    [3, 4, 1, 2],
    [2, 3, 4, 1],
    [4, 1, 2, 3],
  ],
  puzzle: [
    [1, 0, 0, 4],
    [0, 4, 1, 0],
    [0, 3, 4, 0],
    [4, 0, 0, 3],
  ],
};

/** Sample history for the logbook. */
export const LOG_SEED = [
  { time: '06:12', text: 'Full morning check-in: 6 indicators recorded.', icon: '🩺' },
  { time: '05:40', text: '16th sunrise of the cycle. High light exposure detected.', icon: '🌅' },
  { time: '23:58', text: 'Sleep logged: 5.3 h · 70% efficiency.', icon: '😴' },
];
