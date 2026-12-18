// Contenido y perfil. El perfil se calcula con el nombre y la fecha de nacimiento que la persona escribe al empezar.
// Los textos de Año Personal, talentos y Meses Personales son los del planeador de Denisse (Año Personal 8, talento 29/11).
// Para otros números se muestran como "texto de muestra" hasta que Tere defina el contenido de cada uno.
const MUESTRA = { nombre: 'Denisse Cornu Melgoza', d: 29, m: 4, y: 1979 };
let PERFIL = null;

function calcPerfil(p) {
  if (!p || !p.nombre || !p.d || !p.m || !p.y) { PERFIL = null; return null; }
  const au = anioUniversal(2027);
  const ap = anioPersonal(Number(p.d), Number(p.m), 2027);
  const minus = ['de', 'del', 'la', 'las', 'los', 'y'];
  const completo = String(p.nombre).trim().replace(/\s+/g, ' ').split(' ').map((w, i) => (i > 0 && minus.includes(w.toLowerCase())) ? w.toLowerCase() : w.charAt(0).toUpperCase() + w.slice(1).toLowerCase()).join(' ');
  const primero = completo.split(' ')[0];
  const primeroBonito = primero.charAt(0).toUpperCase() + primero.slice(1).toLowerCase();
  // Cómo quiere que la llamen: el apodo que ella elige; si no ha elegido, su primer nombre.
  const apodo = (typeof S !== 'undefined' && S && typeof S.apodo === 'string') ? S.apodo.trim().replace(/\s+/g, ' ').slice(0, 30) : '';
  const nombreBonito = apodo || primeroBonito;
  const dia = Number(p.d), mes = Number(p.m);
  PERFIL = {
    nombre: nombreBonito, primerNombre: primeroBonito, completo, dia, mes, anio: Number(p.y),
    nacimiento: dia + ' de ' + ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'][mes - 1] + ' de ' + p.y,
    au, ap,
    talentoNum: reducir(dia), talento: etiquetaTalento(dia),
    aprendizaje: reducir(mes),
    calcAP: textoAnioPersonal(dia, mes, au),
    calcTalento: dia > 9 ? dia + ' → ' + pasosReduccion(dia).join(' → ') : 'El día ' + dia + ' ya es un solo dígito',
    apT: AP[ap], talT: TAL[reducir(dia)], aprT: APR[reducir(mes)]
  };
  armarCiclos(p.ini);
  PERFIL.ini = Math.min(10, Math.max(1, Number(p.ini) || 1));
  return PERFIL;
}

// Guía de un mes (1 a 12) para el perfil actual. Con Año Personal 8 se usa el texto exacto del PDF de cada mes;
// con otros años se elige la guía por número de Mes Personal (9 → la de enero, 1 → la de febrero).
function MP(i) {
  const num = mesPersonal(PERFIL.ap, i);
  let base;
  if (PERFIL.ap === 8) base = GUIAS[i - 1];
  else if (num === 22) base = GUIA_22;
  else if (num === 2) base = Object.assign({}, GUIAS[11], GUIA_DOS);
  else base = GUIAS.find((g) => g.num === num);
  return Object.assign({}, base, { mes: MESES[i - 1], num, muestra: false });
}

// Los 90 días: cada plan dura tres meses, se cierra con su revisión y comienza el siguiente.
// El primer ciclo arranca en el mes que cada persona elige (por defecto enero); los meses anteriores son "preparación".
let CICLOS = [];
function armarCiclos(ini) {
  ini = Math.min(10, Math.max(1, Number(ini) || 1));
  CICLOS = [];
  if (ini > 1) CICLOS.push({ n: 0, ms: Array.from({ length: ini - 1 }, (_, i) => i + 1) });
  let n = 1;
  for (let m = ini; m <= 12; m += 3, n++) CICLOS.push({ n, ms: [m, m + 1, m + 2].filter((x) => x <= 12) });
}
armarCiclos(1);
const cicloObj = (n) => CICLOS.find((c) => c.n === n);
const cicloDe = (m) => (CICLOS.find((c) => c.ms.includes(m)) || { n: 0 }).n;
const posCiclo = (m) => { const c = CICLOS.find((x) => x.ms.includes(m)); return c ? c.ms.indexOf(m) + 1 : 1; };
const rangoCiclo = (c) => c.ms.length === 1 ? MESES3[c.ms[0] - 1] : `${MESES3[c.ms[0] - 1]} – ${MESES3[c.ms[c.ms.length - 1] - 1]}`;
const cicloTxt = (n) => {
  const c = cicloObj(n); if (!c) return '';
  const r = rangoCiclo(c);
  return n === 0 ? `Preparación · ${r}` : `Ciclo ${n} · ${r}`;
};
const cicloChip = (m) => { const n = cicloDe(m), c = cicloObj(n); return n === 0 ? 'Preparación · antes de tu plan' : `${cicloTxt(n)} · mes ${posCiclo(m)} de ${c.ms.length}`; };
const cicloSub = (c) => c.n === 0 ? 'Meses para prepararte' : (c.ms.length === 3 ? (cicloObj(c.n + 1) ? `Una meta de 90 días · después comienza el Ciclo ${c.n + 1}` : 'Una meta de 90 días') : 'Este ciclo continúa en 2028');
const cicloArco = (c) => c.ms.map((m) => MP(m).enfoque).join(' → ');

const MESES = ['Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio', 'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'];
const MESES3 = ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun', 'Jul', 'Ago', 'Sep', 'Oct', 'Nov', 'Dic'];
const DIAS = ['L', 'M', 'M', 'J', 'V', 'S', 'D'];

// Los cinco pasos y su color de pestaña
const PASOS = [
  { n: 1, c: 'var(--c1)', t: 'Descubre tu forma de prosperar', d: 'Integra el Año Universal, tu Año Personal, tus talentos y tus bloqueos.', corto: 'Mi mapa' },
  { n: 2, c: 'var(--c2)', t: 'Evalúa dónde estás', d: 'Completa tu Rueda y define cómo deseas experimentar prosperidad.', corto: 'Mi rueda' },
  { n: 3, c: 'var(--c3)', t: 'Elige tu meta y construye tu ruta', d: 'Divide tu meta en tres movimientos mensuales claros y medibles.', corto: 'Mi meta' },
  { n: 4, c: 'var(--c4)', t: 'Aterriza tu primer plan de 30 días', d: 'Transforma el primer movimiento en cuatro acciones semanales y un indicador.', corto: 'Mi plan' },
  { n: 5, c: 'var(--c5)', t: 'Activa tu prosperidad mes a mes', d: 'Ejecuta y ajusta tus acciones con la guía de tus Meses Personales.', corto: 'Mis meses' }
];

// Hojas en el orden del recorrido. req = campos que deben estar llenos para marcar la hoja como lista.
// min = minutos aproximados · pers = hoja hecha con la fecha de nacimiento de la persona (se marca con la estrella).
const HOJAS = [
  { id: 'inicio', t: 'Inicio', g: 'ini' },
  { id: 'tuyo', t: 'Tus números de 2027', g: 'ini', min: 2 },
  { id: 'bienvenida', t: 'Cómo usar tu planificador', g: 'ini', min: 3 },
  { id: 'p1-mapa', t: 'Tu mapa personal', g: 1, pers: true, min: 4 },
  { id: 'p1-universal', t: 'Año Universal 11', g: 1, min: 3 },
  { id: 'p1-personal', t: 'Tu Año Personal', g: 1, pers: true, min: 4 },
  { id: 'p1-talentos', t: 'Tus talentos', g: 1, pers: true, min: 5, req: ['p1_talento'] },
  { id: 'p2-rueda', t: 'Rueda de Prosperidad', g: 2, min: 6, req: ['rueda_1', 'rueda_2', 'rueda_3', 'rueda_4', 'rueda_5', 'rueda_6'] },
  { id: 'p2-vision', t: 'Tu visión de prosperidad', g: 2, min: 7, req: ['p2_area1', 'p2_meta1', 'p2_evid1', 'p2_def1'] },
  { id: 'p3-meta', t: 'Elige tu meta de 90 días', g: 3, min: 8, req: ['p3_pos1', 'p3_pos2', 'p3_pos3', 'p3_q1', 'p3_q2', 'p3_q3', 'p3_q4', 'p3_meta'] },
  { id: 'p3-ruta', t: 'Tu ruta de 90 días', g: 3, min: 8, req: ['r_final', 'r_fecha', 'r_evid', 'r_m1', 'r_m2', 'r_m3'] },
  { id: 'p4-plan', t: 'Plan de 30 días', g: 4, min: 8, req: ['p4_dec', 'p4_w1', 'p4_w2', 'p4_w3', 'p4_w4', 'p4_ind'] },
  { id: 'hoja-maestra', t: 'Mi Hoja Maestra', g: 'hm', pers: true, min: 3 },
  { id: 'p5-meses', t: 'Mapa de tus meses', g: 5, pers: true }
].concat(MESES.map((m, i) => ({ id: 'mes-' + (i + 1), t: m, g: 5, mes: i + 1, pers: true })))
 .concat([
  { id: 'revision', t: 'Revisión de 90 días', g: 'rev' },
  { id: 'cierre', t: 'Tu siguiente paso', g: 'fin' }
]);

const AREAS = [
  'Salud, bienestar y energía',
  'Amor, pareja y familia',
  'Amistades, vida social y comunidad',
  'Trabajo, negocio y proyectos',
  'Dinero y recursos materiales',
  'Crecimiento espiritual y propósito de vida'
];

const PREGUNTAS_META = [
  { k: 'MAYOR IMPACTO', q: '¿Cuál produciría el cambio más positivo en mi vida?' },
  { k: 'PUEDO COMENZAR', q: '¿Cuál depende principalmente de mí y puedo iniciar ahora?' },
  { k: 'MIS TALENTOS', q: '¿Cuál aprovecha mejor mis talentos y mi Año Personal?' },
  { k: 'COMPROMISO REAL', q: '¿Cuál estoy dispuesta a sostener durante 90 días?' }
];

const MOVIMIENTOS = [
  { k: 'MES 1 · CLARIDAD Y PRIMER MOVIMIENTO', q: '¿Qué debe quedar claro, elegido, programado o en marcha?' },
  { k: 'MES 2 · CONSTRUCCIÓN Y EJECUCIÓN', q: '¿Qué primera versión debe existir, comunicarse o ponerse a prueba?' },
  { k: 'MES 3 · RESULTADO Y REVISIÓN', q: '¿Qué acción final demostrará que mi meta ya está en movimiento?' }
];

const SEMANAS = [
  { n: 1, t: 'Mi primer movimiento' },
  { n: 2, t: 'Mi siguiente avance' },
  { n: 3, t: 'Mi acción de consolidación' },
  { n: 4, t: 'Mi cierre y ajuste' }
];
