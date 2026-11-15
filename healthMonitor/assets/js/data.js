/* =====================================================================
   DATOS DE LA SIMULACIÓN
   Fuente de escenarios y umbrales: docs/escenarios-y-umbrales.md
   Todo el contenido clínico está en español (es-AR).
   ===================================================================== */

/** Seis pasos de severidad usados por los 6 datos de prueba de cada indicador. */
export const STEPS = [
  { key: 'optimo', label: 'Óptimo', emoji: '😊', c1: '#8ce87b', c2: '#2f9e3f', risk: 10, chip: '#2f9e3f' },
  { key: 'optimo2', label: 'Óptimo', emoji: '🙂', c1: '#8ce87b', c2: '#2f9e3f', risk: 22, chip: '#2f9e3f' },
  { key: 'leve', label: 'Leve', emoji: '😌', c1: '#d9ee63', c2: '#79a521', risk: 38, chip: '#6f9b1c' },
  { key: 'precaucion', label: 'Precaución', emoji: '😐', c1: '#ffdb63', c2: '#e09b12', risk: 56, chip: '#c98610' },
  { key: 'alerta', label: 'Alerta', emoji: '😟', c1: '#ffb055', c2: '#d9621a', risk: 76, chip: '#cf5a14' },
  { key: 'critico', label: 'Crítico', emoji: '😰', c1: '#ff7a68', c2: '#bf1414', risk: 100, chip: '#bf1414' },
];

/**
 * Cada indicador declara sus 6 datos de prueba, su unidad y su contenido clínico.
 * `info`    → notificación informativa (i): consejo, sin urgencia.
 * `warning` → notificación de advertencia (!): acción inmediata, sin alarmismo.
 * En ambos textos `{v}` se reemplaza por la lectura actual.
 */
export const INDICATORS = [
  {
    id: 'bp',
    name: 'Presión arterial',
    short: 'Presión',
    icon: '🩺',
    device: 'HMS CHeCS',
    unit: 'mmHg',
    levels: ['116/75', '119/78', '126/82', '135/87', '144/92', '154/99'],
    info:
      'Tu presión está en rango. Mantené la hidratación y sumá unos minutos de respiración profunda hoy.',
    warning:
      'Tu presión llegó a {v}. Acción inmediata: sentate, aflojá los hombros, respirá lento durante 5 ' +
      'minutos y repetí la medición. Si no baja, avisá al equipo médico; no hace falta correr.',
    why:
      'En el espacio los líquidos del cuerpo se mueven hacia la cabeza y el corazón trabaja distinto ' +
      'para adaptarse, por eso es clave mantenerla a raya. ¿Estuviste con mucha carga de trabajo hoy?',
    action:
      'Hidratate bien, tomate unos minutos para respirar profundo y chequeá que tu rutina de ejercicio ' +
      'diario esté al día.',
  },
  {
    id: 'hr',
    name: 'FC / HRV',
    short: 'FC / HRV',
    icon: '❤️',
    device: 'ECG Holter · Bio-Monitor',
    unit: 'bpm / ms',
    levels: ['70 / 68', '74 / 62', '88 / 45', '99 / 31', '108 / 21', '118 / 14'],
    info:
      'Tu pulso está tranquilo y la HRV en buen nivel. Una pausa breve de respiración ayuda a sostenerlo.',
    warning:
      'Tu FC/HRV marcó {v}: el cuerpo está acumulando fatiga. Acción inmediata: 2 minutos de respiración ' +
      '4-6, sin cafeína y sin esfuerzo físico hasta el próximo control.',
    why:
      'La HRV mide la variabilidad de la frecuencia cardíaca y es el indicador por excelencia de cómo ' +
      'funciona tu sistema nervioso autónomo (el simpático de «lucha o huida» y el parasimpático de ' +
      '«descanso y recuperación»). Cuando baja, avisa que el cuerpo acumula fatiga o estrés antes de que lo notes.',
    action:
      'Hacé una pausa breve de respiración guiada de 2 minutos acá mismo para ayudar a tu corazón a bajar un cambio.',
  },
  {
    id: 'glucose',
    name: 'Glucosa',
    short: 'Glucosa',
    icon: '🩸',
    device: 'Analizador i-STAT',
    unit: 'mg/dL',
    levels: ['92', '85', '76', '69', '63', '58'],
    info: 'Glucosa en rango. Si vas a entrenar, sumá una colación de tus raciones antes.',
    warning:
      'Glucosa en {v}. Acción inmediata: comé una ración de carbohidrato ahora, sentate y volvé a medir ' +
      'en 15 minutos.',
    why:
      'La glucosa es el combustible favorito y más veloz del cerebro y los músculos. En microgravedad el ' +
      'cuerpo gasta energía de forma distinta, y los picos altos sostenidos (>140 mg/dL) también ponen a ' +
      'prueba el metabolismo.',
    action:
      'Recargá con una colación balanceada de tus raciones ahora mismo para evitar mareos o falta de concentración.',
  },
  {
    id: 'temp',
    name: 'Temperatura',
    short: 'Temperatura',
    icon: '🌡️',
    device: 'ThermoLab',
    unit: '°C',
    levels: ['37.0', '37.2', '37.6', '38.0', '38.4', '38.9'],
    info: 'Temperatura estable. Si el módulo está caluroso, hidratate un poco más de lo habitual.',
    warning:
      'Temperatura en {v}. Acción inmediata: hidratate, salí del esfuerzo intenso y repetí la medición en ' +
      '30 minutos. Si sigue subiendo, contactá al equipo médico.',
    why:
      'Sin gravedad ni corrientes de aire naturales al cuerpo le cuesta un poco más liberar calor, y la ' +
      'temperatura suele subir ligeramente. Valores altos pueden indicar infección o sobrecalentamiento.',
    action:
      'Hidratate bien, descansá de esfuerzos físicos intensos y avisá al equipo médico en Tierra si sigue subiendo.',
  },
  {
    id: 'sleep',
    name: 'Sueño',
    short: 'Sueño',
    icon: '😴',
    device: 'Actiwatch',
    unit: 'h · eficiencia',
    levels: ['8.1 h · 91%', '7.7 h · 88%', '6.9 h · 82%', '6.1 h · 77%', '5.3 h · 70%', '4.4 h · 61%'],
    info: 'Dormiste bien. Mantené el horario de descanso y evitá pantallas antes de entrar a la cabina.',
    warning:
      'Dormiste {v}. Acción inmediata: bajá la luz de la cabina, hacé 10 minutos sin pantallas y avisá ' +
      'si el cansancio sigue en el próximo turno.',
    why:
      'Las horas de sueño de calidad son fundamentales para consolidar la memoria, reparar los músculos y ' +
      'mantener los reflejos alerta en un entorno donde vemos 16 amaneceres al día. ¿Es posible que haya ' +
      'algo más sucediendo?',
    action:
      'Registrá tus pensamientos en la bitácora de la app: ayuda a bajar esos pensamientos recurrentes que a ' +
      'veces no nos dejan dormir.',
  },
  {
    id: 'mood',
    name: 'Humor',
    short: 'Humor',
    icon: '🧠',
    device: 'PANAS · Bitácora',
    unit: 'PA / NA',
    levels: ['44 / 11', '40 / 13', '33 / 19', '27 / 25', '21 / 31', '15 / 39'],
    info: 'Tu ánimo está en buen nivel. Diez minutos en la Cúpula ayudan a sostenerlo.',
    warning:
      'Hoy te notamos más cargado ({v}). Acción inmediata: 10 minutos en la Cúpula, tu música favorita o ' +
      'una PPC con Tierra. No es urgente, pero no lo dejes pasar.',
    why:
      'Estar lejos de casa y en un espacio cerrado es un desafío enorme para cualquiera, y cuidar tu mente ' +
      'es tan importante como entrenar tus músculos.',
    action:
      'Tomate 10 minutos para mirar la Tierra desde la ventana de la Cúpula (¡disfrutá del Overview ' +
      'Effect!), escuchá tu música favorita o agendá una conferencia psicológica privada (PPC) con Tierra.',
  },
];

/**
 * Escenarios seleccionables desde el botón (!).
 * `values` fija el paso de severidad y el texto exacto de cada indicador.
 */
export const SCENARIOS = [
  {
    id: 'mixto',
    name: '16 amaneceres',
    tag: 'PREDETERMINADO',
    emoji: '🌅',
    blurb:
      'Déficit circadiano por exposición a 16 amaneceres/día; riesgo elevado de fatiga cognitiva y error operativo.',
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
    name: 'Reposo en órbita',
    tag: 'ÓPTIMO',
    emoji: '✨',
    blurb: 'Todos los indicadores en rango. Ventana ideal para tareas de alta precisión.',
    mood: 'calmo',
    values: { bp: 0, hr: 0, glucose: 0, temp: 0, sleep: 0, mood: 0 },
  },
  {
    id: 'leve',
    name: 'Carga moderada',
    tag: 'LEVE',
    emoji: '🍃',
    blurb: 'Desvíos menores acumulados. Conviene ajustar la rutina antes del próximo turno.',
    mood: 'atento',
    values: { bp: 2, hr: 2, glucose: 2, temp: 2, sleep: 2, mood: 2 },
  },
  {
    id: 'precaucion',
    name: 'Fatiga temprana',
    tag: 'PRECAUCIÓN',
    emoji: '😮‍💨',
    blurb: 'Fatiga incipiente con varios sistemas comprometidos. Bajá la carga y activá las pausas.',
    mood: 'tenso',
    values: { bp: 3, hr: 3, glucose: 3, temp: 3, sleep: 3, mood: 3 },
  },
  {
    id: 'alerta',
    name: 'Sobrecarga',
    tag: 'ALERTA',
    emoji: '😴',
    blurb: 'Cuerpo y mente en alerta simultánea. Requiere intervención del equipo de salud.',
    mood: 'agotado',
    values: { bp: 4, hr: 4, glucose: 4, temp: 4, sleep: 4, mood: 4 },
  },
  {
    id: 'critico',
    name: 'Emergencia',
    tag: 'CRÍTICO',
    emoji: '🚨',
    blurb: 'Umbrales críticos superados. Protocolo de emergencia y contacto inmediato con Tierra.',
    mood: 'critico',
    values: { bp: 5, hr: 5, glucose: 5, temp: 5, sleep: 5, mood: 5 },
  },
];

/** Estado por defecto pedido para la demo. */
export const DEFAULT_SCENARIO = 'mixto';

/** Cómo reacciona el avatar a cada ánimo. */
export const MOODS = {
  calmo: {
    pose: 'calm',
    face: '😊',
    bubble: '😊',
    nameplate: 'Tranquilo · en rango',
    floats: ['✨', '💚', '🌟'],
    intensity: 'low',
    portrait: 'avatar-calm-portrait.webp',
  },
  atento: {
    pose: 'calm',
    face: '🙂',
    bubble: '🙂',
    nameplate: 'Atento · desvío leve',
    floats: ['🍃', '💧', '☀️'],
    intensity: 'low',
    portrait: 'avatar-calm-portrait.webp',
  },
  tenso: {
    pose: 'tired',
    face: '😟',
    bubble: '😮‍💨',
    nameplate: 'Tenso · fatiga temprana',
    floats: ['😮‍💨', '💤', '💧'],
    intensity: 'mid',
    portrait: 'avatar-tired-portrait.webp',
  },
  agotado: {
    pose: 'tired',
    face: '😵‍💫',
    bubble: '🥱',
    nameplate: 'Agotado · déficit de sueño',
    floats: ['💤', '🌅', '☕'],
    intensity: 'high',
    portrait: 'avatar-tired-portrait.webp',
  },
  critico: {
    pose: 'tired',
    face: '🚨',
    bubble: '🚨',
    nameplate: 'Emergencia · umbral crítico',
    floats: ['🚨', '❗', '🥵'],
    intensity: 'critical',
    portrait: 'avatar-tired-portrait.webp',
  },
};

/**
 * Misiones gamificadas que suben el índice de bienestar.
 * `opens` indica qué panel abre la misión; si no tiene, se completa con un click.
 */
export const MISSIONS = [
  {
    id: 'breath',
    icon: '🫁',
    label: 'Respiración guiada',
    detail: '2 minutos de respiración 4-6',
    points: 8,
    done: 'Hiciste 2 minutos de respiración guiada (4-6).',
  },
  {
    id: 'snack',
    icon: '🍎',
    label: 'Colación balanceada',
    detail: 'Una ración de tus reservas',
    points: 6,
    done: 'Registraste una colación balanceada de tus raciones.',
  },
  {
    id: 'log',
    icon: '📝',
    label: 'Anotar en bitácora',
    detail: 'Escribí o grabá una entrada',
    points: 5,
    opens: 'log',
    done: 'Escribiste una entrada en la bitácora.',
  },
  {
    id: 'sudoku',
    icon: '🧩',
    label: 'Sudoku a bordo',
    detail: 'Completá el tablero de recreo',
    points: 4,
    opens: 'recreation',
    done: 'Resolviste el sudoku de recreo.',
  },
  {
    id: 'cupola',
    icon: '🌍',
    label: 'Ventana Cúpula',
    detail: '10 minutos mirando la Tierra',
    points: 7,
    opens: 'recreation',
    done: 'Tomate 10 minutos en la Cúpula para el Overview Effect.',
  },
];

/** Actividades del panel de recreación (además del sudoku). */
export const ACTIVITIES = [
  {
    id: 'cupola',
    icon: '🌍',
    title: 'Cúpula · Overview Effect',
    text: 'Diez minutos mirando la Tierra. Baja el pulso y ordena las ideas.',
    missionId: 'cupola',
  },
  {
    id: 'breath',
    icon: '🫁',
    title: 'Respiración guiada',
    text: 'Inhalá 4 segundos, exhalá 6. Dos minutos alcanzan para cambiar el tono.',
    missionId: 'breath',
  },
  {
    id: 'snack',
    icon: '🍎',
    title: 'Pausa de colación',
    text: 'Una ración balanceada de tus reservas y volvé al tablero con energía.',
    missionId: 'snack',
  },
];

/** Sudoku de recreo (4x4). 0 = celda vacía. */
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

/** Historial de ejemplo para la bitácora. */
export const LOG_SEED = [
  { time: '06:12', text: 'Chequeo matinal completo: 6 indicadores registrados.', icon: '🩺' },
  { time: '05:40', text: '16.º amanecer del ciclo. Exposición lumínica alta detectada.', icon: '🌅' },
  { time: '23:58', text: 'Sueño registrado: 5.3 h · eficiencia 70%.', icon: '😴' },
];
