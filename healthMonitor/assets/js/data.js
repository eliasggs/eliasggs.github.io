/* =====================================================================
   DATOS DE LA SIMULACIÓN
   Fuente de escenarios y umbrales: EscenariosYTreshholds.md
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

/** Cada indicador declara sus 6 datos de prueba, su unidad y su contenido clínico. */
export const INDICATORS = [
  {
    id: 'bp',
    name: 'Presión arterial',
    short: 'Presión',
    icon: '🩺',
    device: 'HMS CHeCS',
    unit: 'mmHg',
    levels: ['116/75', '119/78', '126/82', '135/87', '144/92', '154/99'],
    push: 'Un pequeño recordatorio para chequear cómo va tu presión hoy.',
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
    push: 'Tu pulso está un poquito activo; ¿tomémonos un momento para respirar?',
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
    push: 'Tus niveles de glucosa sugieren que podrías darte un gusto con una colación.',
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
    push: 'Notamos una leve variación térmica; recordá mantenerte bien hidratado.',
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
    push: 'El descanso de anoche fue corto; ¿buscamos un hueco para recargar hoy?',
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
    push: 'Te sentíamos un poco cargado; ¿te gustaría dar una vuelta por la Cúpula?',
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
 * Si un indicador no se especifica, toma el texto de su paso en `INDICATORS`.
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

/** Historial de ejemplo para la bitácora. */
export const LOG_SEED = [
  { time: '06:12', text: 'Chequeo matinal completo: 6 indicadores registrados.', icon: '🩺' },
  { time: '05:40', text: '16.º amanecer del ciclo. Exposición lumínica alta detectada.', icon: '🌅' },
  { time: '23:58', text: 'Sueño registrado: 5.3 h · eficiencia 70%.', icon: '😴' },
];
