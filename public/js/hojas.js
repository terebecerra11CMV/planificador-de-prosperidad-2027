// Las hojas de la agenda. Cada una devuelve su HTML; los datos que cambian se pintan en vivo con LIVE.
const ORDER = HOJAS.map((h) => h.id);
const hojaPorId = (id) => HOJAS.find((h) => h.id === id);
// Título de una hoja con los números de quien llena el planificador
function tituloVivo(h) {
  if (!h) return '';
  if (PERFIL && h.id === 'p1-personal') return 'Tu Año Personal ' + PERFIL.ap;
  if (PERFIL && h.id === 'p1-talentos') return 'Tus talentos ' + PERFIL.talento;
  return h.t;
}
const tituloHoja = (id) => tituloVivo(hojaPorId(id));
const colorGrupo = (g) => (typeof g === 'number' ? `var(--c${g})` : 'var(--purple)');
const inicioRuta = () => Number(S.a.hm_mes_inicio || 1);

/* ---------- Avance ---------- */
const mesCompleto = (i) => [1, 2, 3, 4].every((w) => S.a[`m${i}_c${w}`]);
function hojaLista(h) {
  if (h.mes) return mesCompleto(h.mes);
  if (h.id === 'revision') return has('rev_sig');
  if (h.req) return h.req.every(has);
  return !!S.v[h.id];
}
function pasoPct(n) {
  const hs = HOJAS.filter((h) => h.g === n);
  if (n === 5) return ((S.v['p5-meses'] ? 1 : 0) + hs.filter((h) => h.mes && hojaLista(h)).length) / 13;
  return hs.filter(hojaLista).length / hs.length;
}
const GRUPOS_RECORRIDO = [1, 2, 3, 4, 'hm'];
function recorridoPct() {
  const hs = HOJAS.filter((h) => GRUPOS_RECORRIDO.includes(h.g));
  return hs.filter(hojaLista).length / hs.length;
}
function siguienteHoja() {
  return HOJAS.find((h) => GRUPOS_RECORRIDO.concat(['ini']).includes(h.g) && h.id !== 'inicio' && !hojaLista(h));
}
function hoyInfo() {
  const t = new Date(), y = t.getFullYear();
  if (y < 2027) {
    const d = Math.ceil((new Date(2027, 0, 1) - new Date(y, t.getMonth(), t.getDate())) / 864e5);
    return { mes: 1, pre: true, texto: `Faltan ${d} ${d === 1 ? 'día' : 'días'} para comenzar tu 2027` };
  }
  if (y === 2027) {
    const m = t.getMonth() + 1, g = MP(m);
    return { mes: m, texto: `Hoy estás en ${MESES[m - 1]}: Mes Personal ${g.num}, ${g.enfoque.toLowerCase()}` };
  }
  return { mes: 12, texto: 'Tu 2027 ya concluyó. Revisa tu ruta y elige tu siguiente ciclo.' };
}

/* ---------- Eventos con fecha (para el calendario) ---------- */
const FIRMA = 'Planificador Numerológico de Prosperidad 2027 · Tere Becerra Huerta';
function eventos() {
  const L = [];
  const add = (key, titulo, tipo, detalle, hora) => { const f = S.a[key]; if (f) L.push({ key, fecha: f, titulo, tipo, detalle: (detalle ? detalle + '\n' : '') + FIRMA, hora }); };
  add('r_fecha', 'Cumplimiento de mi meta de 90 días' + (S.a.p3_meta ? ': ' + S.a.p3_meta : ''), 'm', S.a.r_evid ? 'Evidencia que demostrará mi avance: ' + S.a.r_evid : '');
  SEMANAS.forEach((s) => add('p4_d' + s.n, `Semana ${s.n} · ${S.a['p4_w' + s.n] || 'mi acción semanal'}`, 's', S.a['p4_e' + s.n] ? 'Evidencia o apoyo: ' + S.a['p4_e' + s.n] : ''));
  [1, 2, 3].forEach((n) => {
    const ar = S.a['p2_area' + n] ? ' · ' + S.a['p2_area' + n] : '';
    add('p2_fev' + n, 'Revisar mi evidencia de prosperidad' + ar, 'r', S.a['p2_evid' + n] ? 'Mi evidencia: ' + S.a['p2_evid' + n] : '');
    add('r_f' + n, `Cierre del movimiento ${n} de mi ruta de 90 días`, 'm', S.a['r_m' + n] ? 'Lo que me propuse: ' + S.a['r_m' + n] : '');
  });
  add('p4_rev', 'Revisar mi avance del primer mes', 'r', S.a.p4_ind ? 'Mi indicador: ' + S.a.p4_ind : '');
  for (let i = 1; i <= 12; i++) {
    SEMANAS.forEach((s) => add(`m${i}_d${s.n}`, `${MESES[i - 1]} · Semana ${s.n}: ${S.a[`m${i}_w${s.n}`] || 'mi acción'}`, 's', S.a[`m${i}_dec`] ? 'Decisión del mes: ' + S.a[`m${i}_dec`] : ''));
  }
  add('rev_fecha', 'Mi revisión final de 90 días', 'r', S.a.rev_siguiente ? 'Mi siguiente meta podría ser: ' + S.a.rev_siguiente : '');
  S.rem.forEach((r) => L.push({ key: 'rem:' + r.id, fecha: r.fecha, hora: r.hora, titulo: r.titulo, tipo: 'x', detalle: FIRMA }));
  return L.sort((a, b) => (a.fecha + (a.hora || '')).localeCompare(b.fecha + (b.hora || '')));
}

/* ---------- Piezas comunes ---------- */
// Notas de Tere: una por hoja, en su voz. {n} se cambia por el nombre de quien llena.
const TERE = {
  tuyo: ['{n}, estos son tus números de 2027.', 'Se calculan con tu fecha de nacimiento y son una orientación para conocerte y planear con claridad. Las decisiones siempre son tuyas.'],
  bienvenida: ['{n}, esta hoja te explica cómo usar tu planificador.', 'Léela una sola vez. Todo lo que escribas se guarda automáticamente.'],
  'p1-mapa': ['Aquí tu fecha de nacimiento se convierte en números. Léelos con calma y observa cómo se forman.', 'No es adivinación. Es una pista para conocerte mejor, y la decisión siempre es tuya con Dios.'],
  'p1-universal': ['Esta hoja es de lectura: no hay nada que escribir.', 'Quédate con la idea del velero: el viento es de todos, el rumbo lo eliges tú.'],
  'p1-personal': ['Este número describe tu año, {n}.', 'Lee lo que favorece y lo que conviene vigilar, y marca las preguntas que más te hablen. No hay respuestas buenas ni malas.'],
  'p1-talentos': ['Aquí sí escribes tú. Marca los bloqueos que reconozcas y define qué talento vas a usar primero.', 'Profundiza: la primera respuesta que aparece no siempre es la más honesta.'],
  'p2-rueda': ['Mueve cada control y califica cómo te sientes hoy, no cómo quisieras sentirte.', 'La sinceridad es una forma de amor propio. Tu rueda se dibuja sola.'],
  'p2-vision': ['Elige hasta tres áreas. Tu calificación de hoy se trae desde tu rueda.', 'En la evidencia escribe algo que puedas ver o comprobar: eso es lo que vuelve real una meta.'],
  'p3-meta': ['Aquí dioscidimos: decidimos con Dios y con claridad. Escribe tus tres posibilidades y responde las cuatro preguntas con 1, 2 o 3.', 'El conteo solo orienta. La elección final es tuya, {n}.'],
  'p3-ruta': ['Tu meta ya viene copiada de la hoja anterior; no necesitas inventarla de nuevo.', 'Divídela en tres movimientos de un mes cada uno y elige tu fecha de cumplimiento. El botón del calendario te la recuerda.'],
  'p4-plan': ['Esta es la hoja de acción: una decisión, cuatro semanas y una evidencia.', 'Escribe con verbos: llamar, enviar, cobrar, ordenar. A cada fecha agrégale su recordatorio en el celular.'],
  'hoja-maestra': ['Esta hoja se llena sola con lo que ya escribiste.', 'Solo falta elegir en qué mes comienzas. Descárgala o tómale una captura y tenla a la mano.'],
  'p5-meses': ['Aquí vive tu año completo, mes por mes. Cada mes tiene su número y su enfoque.', 'No tienes que llenarlos hoy: abre el que corresponda cuando llegue.'],
  revision: ['Llegaste hasta aquí, {n}. Gracias a Dios por el camino recorrido.', 'Reconoce con orgullo y satisfacción lo que lograste. Observa sin juicio lo que aún falta. Lo que aprendiste también cuenta.'],
  cierre: ['Tu fecha te orienta, pero tus pasos te transforman.', 'Que Dios te siga sorprendiendo con grandes bendiciones, {n}.'],
  calendario: ['Todas tus fechas viven aquí. Toca un día para ver lo que tienes o agregar un recordatorio.', 'Cuando quieras, pásalas al calendario de tu celular con el botón de la campana.']
};

const persBar = (html) => `<div class="persbar"><div>${html}</div></div>`;
const igualTag = () => '';

function head(id, o) {
  const h = hojaPorId(id) || {};
  const numerico = typeof h.g === 'number' && h.g !== 5;
  const grupo = HOJAS.filter((x) => x.g === h.g && numerico);
  const pos = grupo.indexOf(h);
  const donde = numerico ? `Paso ${h.g} · Hoja ${pos + 1} de ${grupo.length}` : (h.g === 'hm' ? 'Cierre del recorrido' : '');
  const marca = h.pers ? persTag('Hecho para ti') : (numerico ? igualTag() : '');
  const crumb = `<div class="crumb"><a class="back-t" href="#inicio">${ico('left')}Inicio</a>${donde ? `<span class="where">${donde}</span>` : ''}<span class="sp"></span>${marca}</div>`;
  const dots = numerico && grupo.length > 1 ? `<div class="stepdots" aria-label="Hoja ${pos + 1} de ${grupo.length}">${grupo.map((x) => `<i class="${x === h ? 'on' : ''}"></i>`).join('')}</div>` : '';
  const nota = TERE[id] ? `<div class="tere-slot">${tere(TERE[id])}</div>` : '';
  return `${crumb}<header class="head${o.noribbon ? ' noribbon' : ''}">${o.noribbon ? '' : '<span class="ribbon"></span>'}<p class="eyebrow">${o.eyebrow}</p><h1>${o.title}</h1>${o.lead ? `<p class="lead">${o.lead}</p>` : ''}${dots}</header>${nota}`;
}
function quick() {
  return `<div class="quick"><a class="btn ghost sm" href="#inicio">${ico('home')}Inicio</a><button type="button" class="btn ghost sm" data-act="indice">${ico('list')}Todas las hojas</button><a class="btn ghost sm" href="#hoja-maestra">${ico('star')}Mi Hoja Maestra</a><a class="btn ghost sm" href="#calendario">${ico('cal')}Calendario</a></div>`;
}
function pager(id) {
  const i = ORDER.indexOf(id), p = ORDER[i - 1], n = ORDER[i + 1];
  return `<nav class="pager" aria-label="Cambiar de hoja">${p ? `<a class="btn ghost prev" href="#${p}" aria-label="Anterior: ${esc(tituloHoja(p))}">${ico('left')}</a>` : ''}${n ? `<a class="btn" href="#${n}">Siguiente: ${esc(tituloHoja(n))}${ico('right')}</a>` : ''}</nav>${quick()}`;
}
// Fechas (del calendario) que pertenecen a cada hoja
function clavesHoja(id) {
  const sem = SEMANAS.map((x) => x.n);
  if (id === 'p2-vision') return [1, 2, 3].map((n) => 'p2_fev' + n);
  if (id === 'p3-ruta') return ['r_fecha', 'r_f1', 'r_f2', 'r_f3'];
  if (id === 'p4-plan') return sem.map((n) => 'p4_d' + n).concat(['p4_rev']);
  if (id === 'revision') return ['rev_fecha'];
  if (id.startsWith('mes-')) { const i = id.split('-')[1]; return sem.map((n) => `m${i}_d${n}`); }
  return [];
}
const textoAccn = (id, n) => `${ico('bell')}Agregar todas las fechas de esta hoja a mi calendario${n ? ` (${n})` : ''}`;
function accesoriosHoja(id) {
  if (!PDF_HOJAS.includes(id)) return '';
  const cl = clavesHoja(id), hayFechas = cl.length > 0;
  const n = hayFechas ? eventos().filter((e) => cl.includes(e.key)).length : 0;
  return `<section class="card hoja-acc" aria-label="Llévate esta hoja">
    <p class="k">Llévate esta hoja</p>
    <div class="acc-row">
      ${hayFechas ? `<button type="button" class="btn block" data-calhoja="${id}" data-live="accn">${textoAccn(id, n)}</button><p class="hint" style="margin:0">Un solo botón. Tu celular te avisa el día anterior y ese mismo día.</p>` : ''}
      <button type="button" class="btn ghost block" data-act="pdf-hoja" data-id="${id}">${ico('down')}Descargar esta hoja en PDF</button>
      <button type="button" class="link-btn" data-act="pdf-hoja-blanco" data-id="${id}">O descargarla en blanco para llenar a mano</button>
    </div></section>`;
}
const hoja = (id, inner) => {
  const acc = accesoriosHoja(id), i = inner.lastIndexOf('<nav class="pager"');
  const cuerpo = acc ? (i > -1 ? inner.slice(0, i) + acc + inner.slice(i) : inner + acc) : inner;
  return `<article class="hoja" style="--c:${colorGrupo((hojaPorId(id) || {}).g)}" data-hoja="${id}">${cuerpo}</article>`;
};
const mirror = (src, vacio, fmt) => `<div class="mirror" data-live="mirror" data-src="${src}" data-empty="${esc(vacio || '')}"${fmt ? ` data-fmt="${fmt}"` : ''}></div>`;

const LIVE = {};
function refreshLive() {
  $$('[data-live]').forEach((el) => {
    const f = LIVE[el.dataset.live];
    if (!f) return;
    const r = f(el);
    if (typeof r === 'string') el.innerHTML = r;
  });
}
function textoDefinicion() {
  const a = S.a.p2_def1, b = S.a.p2_def2, c = S.a.p2_def3;
  if (!a && !b && !c) return '';
  return `Para mí, prosperar significa avanzar en ${a || '…'}, de una manera que me permita ${b || '…'}, sin sacrificar ${c || '…'}.`;
}
LIVE.mirror = (el) => {
  const src = el.dataset.src;
  let v = src === 'def' ? textoDefinicion() : (S.a[src] == null ? '' : String(S.a[src]));
  if (v && el.dataset.fmt === 'fecha') v = fechaLarga(v);
  el.className = 'mirror' + (v ? '' : ' empty');
  el.textContent = v || el.dataset.empty || 'Se llena sola cuando la escribes en su hoja.';
};

/* ---------- Arranque: nombre y fecha de nacimiento ---------- */
const R = {};
const mesesInicio = (sel) => MESES.slice(0, 10).map((m, i) => `<option value="${i + 1}"${Number(sel || 1) === i + 1 ? ' selected' : ''}>${m} 2027</option>`).join('');
const campoApodo = (valor, hint) => `<div class="fld"><label class="lab" for="b-ap">¿Cómo quieres que te llame?</label><input class="line" id="b-ap" type="text" maxlength="30" autocomplete="nickname" autocapitalize="words" enterkeyhint="done" placeholder="Tu nombre o tu apodo" value="${esc(valor || '')}"><p class="hint" style="margin:6px 0 0">${hint}</p></div>`;
const camposNacimiento = (p, bloqueado) => bloqueado ? '' : `
      <div class="fld"><label class="lab" for="b-n">1 · Tu nombre completo</label><input class="line" id="b-n" type="text" autocomplete="name" autocapitalize="words" enterkeyhint="next" placeholder="Como lo escribes en tus papeles" value="${esc(p.nombre || '')}"></div>
      <div><span class="lab">2 · Tu fecha de nacimiento</span>
        <div class="bday">
          <div class="fld"><label class="lab" for="b-d">Día</label><input class="line" id="b-d" type="text" inputmode="numeric" maxlength="2" placeholder="29" autocomplete="bday-day" value="${esc(p.d || '')}"></div>
          <div class="fld"><label class="lab" for="b-m">Mes</label><select class="line" id="b-m" autocomplete="bday-month"><option value="">Elige</option>${MESES.map((m, i) => `<option value="${i + 1}"${Number(p.m) === i + 1 ? ' selected' : ''}>${m}</option>`).join('')}</select></div>
          <div class="fld"><label class="lab" for="b-y">Año</label><input class="line" id="b-y" type="text" inputmode="numeric" maxlength="4" placeholder="1979" autocomplete="bday-year" value="${esc(p.y || '')}"></div>
        </div>
      </div>`;
const cabeceraHola = (h1, sub) => `<div class="top-o">${marca({ grande: true, sub: null })}<p class="eyebrow" style="text-align:center">Planificador numerológico de prosperidad 2027</p><h1>${h1}</h1><p class="sub">${sub}</p></div>`;

R.empezar = () => {
  const p = S.profile || {}, edit = !!S.profile;
  if (GEN && !TOKEN) return `<article class="hoja hello" data-hoja="empezar">
    ${cabeceraHola('Tu enlace <em>personal</em>', 'Este planificador se abre con el enlace que te envió Tere. Búscalo en tu WhatsApp o en tu correo y tócalo.')}
    ${tere(['Cada planificador se prepara para una sola persona.', 'Si no encuentras tu enlace, escríbeme y te lo reenvío.'], { big: true })}
  </article>`;
  if (edit) return `<article class="hoja hello" data-hoja="empezar">
    ${cabeceraHola('Tus <em>datos</em>', 'Tu nombre y tu fecha de nacimiento quedaron registrados y ya no se pueden cambiar, para que tu planificador sea únicamente tuyo.')}
    ${tere(['Aquí puedes elegir cómo quieres que te llame y en qué mes empieza tu plan.', 'Si tu nombre o tu fecha quedaron mal escritos, avísame y los corrijo yo.'], { big: true })}
    <section class="card stack bigfld">
      ${campoApodo(PERFIL.nombre, 'Así te saludaremos en todo el planificador. Puedes cambiarlo cuando quieras.')}
      <div class="calc cerrado"><b>${ico('lock')}Nombre completo</b><span>${esc(PERFIL.completo)}</span></div>
      <div class="calc cerrado"><b>${ico('lock')}Fecha de nacimiento</b><span>${esc(PERFIL.nacimiento)}</span></div>
      <p class="aviso-lock">${ico('lock')}<span>Estos dos datos están bloqueados. Solo se registran una vez y no se pueden modificar.</span></p>
      <div class="fld"><label class="lab" for="b-i">¿En qué mes comienzas tu plan?</label><select class="line" id="b-i">${mesesInicio(p.ini)}</select><p class="hint" style="margin:6px 0 0">Cada plan dura 90 días. Al terminar haces tu revisión y comienza el siguiente.</p></div>
      <button type="button" class="btn xl block" data-act="guardar-ini">Guardar${ico('right')}</button>
    </section>
    <div style="text-align:center"><a class="link-btn" href="#inicio">Volver al inicio</a> ${GEN ? '<span aria-hidden="true">·</span> <button type="button" class="link-btn" data-act="salir">Salir de este dispositivo</button>' : ''}</div>
    ${GEN ? '' : '<section class="card" style="margin-top:14px"><p class="k">Solo en esta vista previa</p><p style="margin:0 0 10px">Para probar el registro como una persona nueva, borra todo y empieza de cero.</p><button type="button" class="btn ghost block" data-act="reiniciar">Empezar de cero</button></section>'}
  </article>`;
  if (GEN) return `<article class="hoja hello" data-hoja="empezar">
    ${cabeceraHola('Te damos la <em>bienvenida</em>', 'Para abrir tu planificador escribe tu nombre y tu fecha de nacimiento, igual que como se los diste a Tere.')}
    ${tere(['Este enlace es solo para ti. Se abre con los mismos datos que me diste.', 'No importan los acentos ni las mayúsculas. Cuando quieras regresar, entras igual.'], { big: true })}
    ${avisoAcceso ? `<p class="aviso-acceso" role="alert">${esc(avisoAcceso)}</p>` : ''}
    <section class="card stack bigfld">
      ${camposNacimiento({})}
      <p class="aviso-lock">${ico('lock')}<span>Tu nombre y tu fecha de nacimiento se registran una sola vez. Después ya no se pueden cambiar.</span></p>
      <p class="err" id="b-err" role="alert"></p>
      <button type="button" class="btn xl block" data-act="crear" id="b-go">Entrar a mi planificador${ico('right')}</button>
    </section>
    <p class="privacy">${ico('lock')}<span>Tus datos y tus respuestas se guardan de forma privada y solo se abren con tu enlace y tus datos.</span></p>
  </article>`;
  return `<article class="hoja hello" data-hoja="empezar">
    ${cabeceraHola('Te damos la <em>bienvenida</em>', 'Para empezar necesito tres datos. Con ellos se arma un planificador que es únicamente tuyo.')}
    ${tere(['Escribe tu nombre completo y tu fecha de nacimiento.', 'De ahí salen tus números. Después elegirás cómo quieres que te llame.'], { big: true })}
    <section class="card stack bigfld">
      ${camposNacimiento(p)}
      <div class="fld"><label class="lab" for="b-i">3 · ¿En qué mes comienzas tu plan?</label><select class="line" id="b-i">${mesesInicio(p.ini)}</select><p class="hint" style="margin:6px 0 0">Cada plan dura 90 días. Al terminar haces tu revisión y comienza el siguiente. Si no estás segura, deja enero.</p></div>
        <p class="aviso-lock">${ico('lock')}<span>Tu nombre y tu fecha de nacimiento se registran una sola vez. Antes de guardar te pediremos que los confirmes.</span></p>
      <p class="err" id="b-err" role="alert"></p>
      <button type="button" class="btn xl block" data-act="crear">Crear mi planificador${ico('right')}</button>
    </section>
    <p class="privacy">${ico('lock')}<span>Tus datos y tus respuestas se quedan guardados en este celular o computadora. Nadie más los ve.</span></p>
    <div style="text-align:center"><button type="button" class="link-btn" data-act="muestra">Prefiero ver primero el ejemplo de Denisse</button></div>
  </article>`;
};

/* ---------- Cómo llamarte y tus números ---------- */
R.tuyo = () => {
  const P = PERFIL;
  if (typeof S.apodo !== 'string' || !S.apodo) return `<article class="hoja hello" data-hoja="tuyo">
    ${cabeceraHola('Una pregunta <em>antes de empezar</em>', 'Queremos dirigirnos a ti como tú prefieras.')}
    <section class="card stack bigfld">
      ${campoApodo((S.profile && S.profile.apodoSugerido) || P.primerNombre, 'Puede ser tu nombre, un apodo o como te sientas más a gusto. Lo puedes cambiar cuando quieras en “Mis datos”.')}
      <button type="button" class="btn xl block" data-act="guardar-apodo">Continuar${ico('right')}</button>
    </section>
  </article>`;
  const strip = MESES3.map((m, i) => `<div class="m"><small>${m}</small><b>${MP(i + 1).num}</b></div>`).join('');
  return hoja('tuyo', `
  <div class="crumb"><span class="where">Tu planificador está listo</span></div>
  <header class="head noribbon"><p class="eyebrow">Con tu fecha de nacimiento · ${esc(P.nacimiento)}</p><h1>Listo, ${esc(P.nombre)}. Estos son tus <em class="it">números de 2027</em></h1></header>
  <div class="reveal">
    ${tere(TERE.tuyo, { big: true })}
    <div class="tiles">
      <div class="tile"><span class="k">Año Universal</span><span class="big">${P.au}</span><small>El año de todos</small></div>
      <div class="tile t2"><span class="k">Tu Año Personal</span><span class="big">${P.ap}</span><small>${esc(P.calcAP)}</small></div>
      <div class="tile t3"><span class="k">Tu talento</span><span class="big" style="font-size:${P.talento.length > 2 ? 'clamp(34px,9vw,48px)' : ''}">${esc(P.talento)}</span><small>${esc(P.calcTalento)}</small></div>
    </div>
    <section class="card"><p class="k" style="--gc:var(--gold-d)">Tus 12 Meses Personales</p><div class="strip">${strip}</div><p class="hint" style="margin-top:8px">Cada mes tiene un número y un enfoque. Los verás completos en tu calendario y en cada guía mensual.</p></section>
    <section class="card bar-top" style="--c:var(--gold)"><p class="k" style="--gc:var(--gold-d)">Antes de seguir</p><p style="margin:0 0 10px">¿Cómo quieres llevar tu planificador? Lo puedes tener en PDF o como una app en tu celular. Elige ahora o más adelante.</p><button type="button" class="btn ghost block" data-act="llevar">${ico('down')}Elegir PDF o app</button></section>
    <a class="btn xl block" href="#bienvenida">Ver cómo se usa${ico('right')}</a>
    <div style="text-align:center"><a class="link-btn" href="#inicio">Ir directo al inicio</a></div>
  </div>`);
};

/* ---------- Inicio ---------- */
function yaInstalada() { try { return (window.matchMedia && matchMedia('(display-mode: standalone)').matches) || navigator.standalone === true; } catch (e) { return false; } }
R.inicio = () => {
  const P = PERFIL, info = hoyInfo(), nx = siguienteHoja(), pct = recorridoPct(), mp = MP(info.mes);
  const fechaTxt = new Date().toLocaleDateString('es-MX', { weekday: 'long', day: 'numeric', month: 'long' });
  const prox = eventos().filter((e) => e.fecha >= hoyISO()).slice(0, 3);
  const faltan = HOJAS.filter((h) => h.min && !hojaLista(h)).reduce((a, h) => a + h.min, 0);
  const rec = HOJAS.filter((h) => GRUPOS_RECORRIDO.includes(h.g)), hechas = rec.filter(hojaLista).length;
  const card = (h, c) => {
    const ok = hojaLista(h), ahora = nx && nx.id === h.id;
    return `<a class="hc${ok ? ' ok' : ''}${ahora ? ' now' : ''}" href="#${h.id}"${c ? ` style="--c:${c}"` : ''}>${ahora ? '<span class="nowtag">Sigue aquí</span>' : ''}<span class="st">${ok ? ico('check', 3.4) : ''}</span><span><b>${esc(tituloVivo(h))}</b><small>${h.min ? '~' + h.min + ' min' : ''}</small></span></a>`;
  };
  const RGB = { 1: '91,59,115', 2: '184,145,70', 3: '110,128,106', 4: '138,104,166', 5: '160,116,52' };
  const paso = (p, hs) => {
    const pc = pasoPct(p.n), ok = pc >= 1, hechasN = hs.filter(hojaLista).length;
    const abierto = nx ? (nx.g === p.n) : false;
    const sub = p.n === 5 ? `${CICLOS.filter((c) => c.n).length} ciclos de 90 días` : `${hechasN} de ${hs.length} ${hs.length === 1 ? 'hoja' : 'hojas'}`;
    return `<details class="stp" data-n="${p.n}" style="--c:${p.c};--ct:var(--c${p.n}t);--cr:${RGB[p.n]}"${abierto ? ' open' : ''}><summary><span class="no${ok ? ' done' : ''}">${ok ? ico('check', 4) : p.n}</span><span class="tt"><b>${p.t}</b><small>${sub}</small></span><span class="pc">${Math.round(pc * 100)}%</span><span class="chev">${ico('right', 2.4)}</span></summary><p class="d">${p.d}</p><div class="band-b">${hs.map((h) => card(h, p.c)).join('')}</div></details>`;
  };
  const pasos = PASOS.map((p) => paso(p, p.n === 5 ? HOJAS.filter((x) => x.g === 5 && !x.id.startsWith('mes-')) : HOJAS.filter((h) => h.g === p.n)));
  const pasosHtml = pasos.slice(0, 4).join('') + `<a class="hmcard" href="#hoja-maestra">${ico('star').replace('width="22" height="22"', 'class="i" width="30" height="30"')}<span><b>Mi Hoja Maestra</b><small>Tu meta, tu ruta y tu plan en una sola página. Se llena sola.</small></span></a>` + pasos[4];
  const glanceTile = (i) => {
    const g = MP(i), ok = mesCompleto(i), cur = info.mes === i;
    return `<a class="mt${cur ? ' cur' : ''}${ok ? ' ok' : ''}" href="#mes-${i}" aria-label="${MESES[i - 1]}, Mes Personal ${g.num}, ${esc(g.enfoque)}${ok ? ', completo' : ''}"><small>${MESES3[i - 1]}</small><b>${g.num}</b><em>${esc(g.enfoque)}</em>${ok ? `<span class="tk">${ico('check', 4)}</span>` : ''}</a>`;
  };
  const glance = `<section class="glance" aria-labelledby="gl-t"><div class="glance-h"><div><h2 id="gl-t" class="sec-t" style="margin:0">Mi año de un vistazo</h2><p class="hint" style="margin:2px 0 0">Cada plan dura 90 días; al terminar haces tu revisión y comienza el siguiente. Toca un mes para abrirlo.</p></div><a class="link-btn" href="#empezar">Mi plan empieza en ${MESES[P.ini - 1]} · cambiar</a></div>
    <div class="ciclos">${CICLOS.map((c) => `<div class="ciclo" data-c="${c.n}"><div class="ciclo-lab"><b>${c.n === 0 ? 'Preparación' : 'Ciclo ' + c.n}</b><span>${rangoCiclo(c)}</span><small>${c.n === 0 ? 'antes de tu plan' : c.ms.length === 3 ? '90 días' : 'continúa en 2028'}</small></div><div class="mrow">${c.ms.map(glanceTile).join('')}</div></div>`).join('')}</div></section>`;
  const empieza = pct === 0 && !S.v.bienvenida;
  const texto = empieza
    ? ['{n}, no tienes que hacerlo todo hoy.', 'Empieza por la hoja de arriba y sigue en orden. Cada una toma pocos minutos.']
    : ['Vas avanzando, {n}.', 'Continúa con la siguiente hoja. Avanzar a tu ritmo también es avanzar.'];
  const instalar = (!yaInstalada() && !S.v._inst) ? `<div class="inst-b"><span class="ic">${ico('phone')}</span><div><b>Llévalo contigo</b><small>En PDF o como una app en tu celular, con su ícono.</small></div><button type="button" class="btn sm" data-act="llevar">Elegir</button><button type="button" class="x" data-act="cerrar-inst" aria-label="Ocultar este aviso">${ico('close')}</button></div>` : '';
  const tool = (href, act, icono, t, s) => href ? `<a class="qg2" href="${href}">${ico(icono)}${t}<small>${s}</small></a>` : `<button type="button" class="qg2" data-act="${act}">${ico(icono)}${t}<small>${s}</small></button>`;
  return hoja('inicio', `
  <div class="dash">
    <div class="greet"><div><p class="fecha">${esc(fechaTxt)}</p><h1>Hola, <em class="it">${esc(P.nombre)}</em></h1><p class="when">${esc(info.texto)}</p></div></div>
    <section class="here">
      <p class="k">${empieza ? 'Empieza aquí' : 'Tu siguiente paso'}</p>
      ${nx ? `<h2>${esc(tituloVivo(nx))}</h2><div class="meta"><span>~${nx.min || 5} min</span>${typeof nx.g === 'number' ? `<span>Paso ${nx.g} de 5</span>` : ''}</div><a class="btn xl block" href="#${nx.id}">${empieza ? 'Empezar' : 'Continuar'}${ico('right')}</a>`
      : `<h2>Tu plan inicial está <em class="it">listo</em></h2><div class="meta"><span>Recorrido 100%</span></div><a class="btn xl block" href="#mes-${info.mes}">Ir a mi mes de ${MESES[info.mes - 1]}${ico('right')}</a>`}
      <div class="prog"><div class="bar2" aria-hidden="true"><i style="width:${Math.round(pct * 100)}%"></i></div><span>${hechas} de ${rec.length} hojas listas${faltan ? ` · unos ${faltan} min por recorrer` : ''}</span></div>
    </section>
    ${instalar}
    <div style="margin-top:14px">${tere(texto, { mini: true })}</div>
    <h2 class="sec-t">Mis cinco pasos</h2>
    <div class="steps-acc">${pasosHtml}</div>
    <h2 class="sec-t g">Mis números</h2>
    <div class="tiles">
      <a class="tile t2" href="#p1-personal"><span class="k">Tu Año Personal</span><span class="big">${P.ap}</span><small>Año Universal ${P.au}</small></a>
      <a class="tile" href="#mes-${info.mes}"><span class="k">Mes Personal · ${MESES[info.mes - 1]}</span><span class="big">${mp.num}</span><small>${esc(mp.enfoque)}</small></a>
      <a class="tile t3" href="#p1-talentos"><span class="k">Tu talento</span><span class="big"${P.talento.length > 2 ? ' style="font-size:clamp(34px,9vw,48px)"' : ''}>${esc(P.talento)}</span><small>Aprendizaje ${P.aprendizaje}</small></a>
    </div>
    ${glance}
    <h2 class="sec-t g">Lo que sigue en mi calendario</h2>
    <section class="card">${prox.length ? prox.map((e) => `<div class="agenda-item"><div class="dbadge"><b>${Number(e.fecha.slice(8))}</b>${MESES3[Number(e.fecha.slice(5, 7)) - 1]}</div><div class="tx"><b>${esc(e.titulo)}</b><small>${esc(fechaLarga(e.fecha, e.hora))}</small>${calBtn(e.key)}</div></div>`).join('')
      : `<p class="empty">Todavía no tienes fechas. Cuando elijas la fecha de tu meta o de tus acciones semanales, aparecerán aquí con su botón para agregarlas al calendario de tu celular.</p><a class="btn ghost sm" href="#calendario">${ico('cal')}Abrir mi calendario</a>`}</section>
    <div class="dash2">
      ${tool('#calendario', '', 'cal', 'Mi calendario', 'Fechas y recordatorios')}
      ${tool('', 'llevar', 'down', 'Llévalo contigo', 'En PDF o como app en tu celular')}
      ${tool('#bienvenida', '', 'book', 'Cómo se usa', 'Una guía de un minuto')}
      ${tool('', 'indice', 'list', 'Todas las hojas', 'El índice completo')}
      ${tool('#empezar', '', 'user', 'Mis datos', esc(P.nacimiento))}
    </div>
    <p class="legal">La numerología se presenta como una herramienta de autoconocimiento, reflexión y planeación. No sustituye asesoría médica, psicológica, legal, financiera o profesional.</p>
  </div>`);
};

/* ---------- Cómo usar ---------- */
R.bienvenida = () => hoja('bienvenida', `
  ${head('bienvenida', { noribbon: true, eyebrow: 'Antes de empezar', title: 'Así se usa, <em class="it">paso a paso</em>', lead: 'Cuatro ideas y listo. No necesitas saber de tecnología.' })}
  <div class="stack">
    <ol class="how4">
      <li><span class="no">1</span><div><b>Escribe donde veas una línea</b><span>Toca la línea y escribe con el teclado de tu celular. Las respuestas aparecen en letra clara.</span><div class="demo"><input class="line" type="text" placeholder="Así se ve un lugar para escribir" tabindex="-1" aria-hidden="true" readonly></div></div></li>
      <li><span class="no">2</span><div><b>Todo se guarda automáticamente</b><span>No hay botón de guardar. Cuando veas “Guardado”, ya quedó. Puedes cerrar y regresar cuando quieras.</span></div></li>
      <li><span class="no">3</span><div><b>Agrega tus fechas al calendario</b><span>Cada vez que elijas una fecha aparece un botón con una campana. Tócalo y tu celular te avisa un día antes.</span><div class="demo"><span class="btn ghost sm" aria-hidden="true">${ico('bell')}Agregar a mi calendario</span></div></div></li>
      <li><span class="no">4</span><div><b>Regresa cuando quieras</b><span>El botón “Inicio” te lleva al principio desde cualquier hoja. “Todas las hojas” te muestra el índice completo.</span><div class="demo"><span class="btn ghost sm" aria-hidden="true">${ico('home')}Inicio</span></div></div></li>
    </ol>
    <section class="card"><p class="k">Las notas de Tere</p>
      <div style="display:flex;gap:12px;align-items:center"><span class="hrt-s" style="color:var(--rose-d)">${heart(26)}</span><span>Las notas con el retrato de Tere te dicen qué hacer en cada hoja.</span></div></section>
    <section class="card"><p class="k">Llévalo contigo</p><p style="margin:0 0 10px">Puedes descargarlo en PDF, con tus avances o en blanco para llenar a mano, o tenerlo como una app en tu celular.</p><button type="button" class="btn ghost sm" data-act="llevar">${ico('down')}Elegir cómo llevarlo</button></section>
    <h2 class="sec-t">Tu recorrido de una hora</h2>
    <ol class="steps5">${PASOS.map((p) => `<li style="--c:${p.c}"><span class="seal">${p.n}</span><div><b>${p.t}</b>${p.d}</div></li>`).join('')}</ol>
    <section class="card bar-top gold" style="--c:var(--gold)"><p class="k">Resultado de esta primera hora</p><p>Saldrás con una meta elegida, una ruta de 90 días y tu primer plan de acción de 30 días. Después usarás tus Meses Personales para revisar y ajustar tu dirección.</p></section>
    <p class="quote">La numerología orienta. Tus decisiones, tu contexto y tus acciones producen el movimiento.</p>
  </div>
  ${pager('bienvenida')}`);

/* ---------- Paso 1 ---------- */
R['p1-mapa'] = () => {
  const P = PERFIL;
  return hoja('p1-mapa', `
  ${head('p1-mapa', { eyebrow: 'Paso 1 · Tu lectura personalizada', title: 'Tu mapa personal de prosperidad 2027', lead: 'Una integración del clima colectivo, tu ciclo personal y los talentos que ya forman parte de ti.' })}
  <div class="stack">
    ${persBar(`<b>Estos números salen de tu fecha de nacimiento,</b> ${esc(P.nacimiento)}.`)}
    <div class="grid3">
      <section class="card numcard"><p class="k gold">Año Universal</p><span class="big">${P.au}</span><p>Visión, intuición, inspiración y propósito.</p></section>
      <section class="card numcard">${persDot()}<p class="k gold">Año Personal</p><span class="big">${P.ap}</span><p>${esc(P.apT.corto)}</p></section>
      <section class="card numcard">${persDot()}<p class="k gold">Talento base</p><span class="big">${esc(P.talento)}</span><p>${esc(P.talT.corto)}</p></section>
    </div>
    <h2 class="sec-t">Cálculos</h2>
    <div>
      <div class="calc"><b>Año Universal</b><span>2 + 0 + 2 + 7 = ${P.au}</span></div>
      <div class="calc"><b>Año Personal</b><span>${esc(P.calcAP)}</span></div>
      <div class="calc"><b>Talento del día</b><span>${esc(P.calcTalento)}</span></div>
      <div class="calc"><b>Aprendizaje del mes</b><span>${P.mes > 9 ? 'Mes ' + P.mes + ' → ' + (pasosReduccion(P.mes).join(' → ') || P.mes) : 'Mes ' + P.mes}</span></div>
      <div class="calc"><b>Mes Personal</b><span>Año Personal ${P.ap} + número del mes</span></div>
    </div>
    <p class="quote">Tu combinación de 2027: Año Universal ${P.au} (visión colectiva) + Año Personal ${P.ap} + talento ${esc(P.talento)}.</p>
    <section class="card bar-top sage" style="--c:var(--sage)"><p class="k" style="--gc:var(--sage-d)">Traducción práctica</p><p>${esc(P.apT.trad)}</p></section>
  </div>
  ${pager('p1-mapa')}`);
};

R['p1-universal'] = () => hoja('p1-universal', `
  ${head('p1-universal', { eyebrow: 'Paso 1 · La energía colectiva', title: '2027: visión que necesita forma', lead: 'El 11 amplifica ideas, sensibilidad, intuición y mensajes. Su reto es no quedarse en inspiración sin estructura.' })}
  <div class="stack">
    <div class="grid2">
      <section class="card bar-top" style="--c:var(--purple)"><p class="k">Regalos posibles</p><p>Visión más amplia · Ideas con capacidad de inspirar · Mayor sensibilidad y conciencia · Alianzas significativas · Claridad de propósito</p></section>
      <section class="card bar-top sand gold" style="--c:var(--gold)"><p class="k">Desafíos a observar</p><p>Exceso de ideas · Idealización · Sobrecarga emocional · Esperar señales sin actuar · Dificultad para elegir</p></section>
    </div>
    <p class="quote">El reto del 11 no es recibir la visión. Es darle forma sin apagar su esencia.</p>
    <h2 class="sec-t g">Metáfora del velero</h2>
    <section class="card" style="font-family:var(--serif);font-size:19px;line-height:1.55"><p>Imagina que 2027 es un viento nuevo. El Año Universal 11 es el viento colectivo: trae inspiración, intuición y visión. Pero el viento no decide a dónde llegará tu barco.</p><p>Tu fecha de nacimiento representa el diseño de tu velero. Tu visión es el puerto. Tus decisiones acomodan las velas y tus acciones sostienen el timón.</p></section>
    <div class="banner">2027 puede traer el viento de la inspiración, pero tú necesitas elegir el puerto y acomodar las velas.</div>
  </div>
  ${pager('p1-universal')}`);

R['p1-personal'] = () => {
  const P = PERFIL, T = P.apT;
  return hoja('p1-personal', `
  ${head('p1-personal', { eyebrow: 'Paso 1 · Tu ruta de prosperidad', title: `Año Personal ${P.ap}: ${T.t}`, lead: T.lead })}
  <div class="stack">
    ${persBar(`<b>Tu Año Personal es ${P.ap}.</b> Sale de ${esc(P.calcAP)}.`)}
    <p class="quote">${esc(T.quote)}</p>
    <div class="grid2">
      <section class="card bar-top" style="--c:var(--purple)"><p class="k">Lo que favorece</p><p>${esc(T.fav)}</p></section>
      <section class="card bar-top sand gold" style="--c:var(--gold)"><p class="k">Lo que conviene vigilar</p><p>${esc(T.vig)}</p></section>
    </div>
    <h2 class="sec-t">Tus preguntas del año</h2>
    ${tere('Marca las preguntas que más te hablen. Con una o dos basta.', { mini: true })}
    <section class="card">${T.q.map((q, i) => fCheck('p1_q' + (i + 1), q)).join('')}</section>
    <section class="card bar-top sage" style="--c:var(--sage)"><p class="k" style="--gc:var(--sage-d)">Tu gran posibilidad 2027</p><p>${esc(T.pos)}</p></section>
  </div>
  ${pager('p1-personal')}`);
};

R['p1-talentos'] = () => {
  const P = PERFIL, T = P.talT, A = P.aprT;
  const red = P.dia > 9 && P.talentoNum !== P.dia;
  const lead = `${red ? `El día ${P.dia} se reduce a ${P.talentoNum}` : `El día ${P.dia} señala el talento ${P.talentoNum}`}: ${T.corto.charAt(0).toLowerCase() + T.corto.slice(1)} El mes ${P.mes} señala aprendizajes relacionados con ${A.t}.`;
  return hoja('p1-talentos', `
  ${head('p1-talentos', { eyebrow: 'Paso 1 · Tu diseño personal', title: `Tus talentos ${P.talento} al servicio de tu Año ${P.ap}`, lead })}
  <div class="stack">
    ${persBar(`<b>Tu talento es ${esc(P.talento)} y tu aprendizaje ${P.aprendizaje}.</b> Salen de tu día y tu mes de nacimiento.`)}
    <div class="grid2">${T.c.map((t) => `<section class="card bar-top" style="--c:var(--purple)"><p class="k">${t[0]}</p><p>${t[1]}</p></section>`).join('')}</div>
    <h2 class="sec-t g">Bloqueos a transformar</h2>
    <section class="card">${T.b.map((q, i) => fCheck('p1_b' + (i + 1), q)).join('')}</section>
    <p class="quote">Tu talento ${esc(P.talento)} ${T.v}. Tu aprendizaje ${P.aprendizaje} ${A.v}. Tu Año ${P.ap} ${P.apT.v}.</p>
    <section class="card">${fld('El talento que usaré primero en 2027', fArea('p1_talento', { rows: 2, ph: 'Escribe aquí tu talento y cómo lo vas a usar' }))}</section>
  </div>
  ${pager('p1-talentos')}`);
};

/* ---------- Paso 2 ---------- */
function radar() {
  const cx = 200, cy = 190, R0 = 120;
  const v = [1, 2, 3, 4, 5, 6].map((i) => Number(S.a['rueda_' + i] == null ? 5 : S.a['rueda_' + i]));
  const ang = (i) => (-90 + i * 60) * Math.PI / 180;
  const P = (i, x) => [cx + Math.cos(ang(i)) * R0 * x / 10, cy + Math.sin(ang(i)) * R0 * x / 10];
  let g = '';
  for (let i = 0; i < 6; i++) {
    const a1 = ang(i) - Math.PI / 6, a2 = ang(i) + Math.PI / 6;
    g += `<path d="M${cx} ${cy}L${(cx + Math.cos(a1) * R0).toFixed(1)} ${(cy + Math.sin(a1) * R0).toFixed(1)}A${R0} ${R0} 0 0 1 ${(cx + Math.cos(a2) * R0).toFixed(1)} ${(cy + Math.sin(a2) * R0).toFixed(1)}Z" fill="${i % 2 ? '#f3ede2' : '#ede4f3'}"/>`;
  }
  for (let x = 1; x <= 10; x++) g += `<circle cx="${cx}" cy="${cy}" r="${R0 * x / 10}" fill="none" stroke="#d9c79b" stroke-width="${x === 5 || x === 10 ? 1.5 : .6}"/>`;
  for (let i = 0; i < 6; i++) { const e = P(i, 10); g += `<line x1="${cx}" y1="${cy}" x2="${e[0].toFixed(1)}" y2="${e[1].toFixed(1)}" stroke="#5b3b73" stroke-width="1" opacity=".55"/>`; }
  g += `<text x="${cx + 5}" y="${cy - R0 / 2 + 4}" font-size="11" fill="#6a6175" font-weight="700">5</text><text x="${cx + 5}" y="${cy - R0 + 12}" font-size="11" fill="#6a6175" font-weight="700">10</text>`;
  const pts = v.map((x, i) => P(i, x).map((n) => n.toFixed(1)).join(',')).join(' ');
  if (!PDF_BLANCO) g += `<polygon points="${pts}" fill="#5b3b73" fill-opacity=".24" stroke="#5b3b73" stroke-width="2.5" stroke-linejoin="round"/>`;
  if (!PDF_BLANCO) v.forEach((x, i) => { const p = P(i, x); g += `<circle cx="${p[0].toFixed(1)}" cy="${p[1].toFixed(1)}" r="6" fill="#b89146" stroke="#fffdf8" stroke-width="2"/>`; });
  for (let i = 0; i < 6; i++) {
    const bx = cx + Math.cos(ang(i)) * (R0 + 26), by = cy + Math.sin(ang(i)) * (R0 + 26);
    g += `<circle cx="${bx.toFixed(1)}" cy="${by.toFixed(1)}" r="15" fill="#5b3b73"/><text x="${bx.toFixed(1)}" y="${(by + 5.5).toFixed(1)}" text-anchor="middle" font-size="16" font-weight="800" fill="#fff" font-family="Nunito Sans,system-ui,sans-serif">${i + 1}</text>`;
  }
  return `<svg viewBox="0 0 400 380" role="img" aria-label="Rueda de prosperidad con seis áreas: ${v.map((x, i) => AREAS[i] + ' ' + x).join(', ')}">${g}</svg>`;
}
LIVE.radar = () => radar();
LIVE.accn = (el) => { const id = el.dataset.calhoja, cl = clavesHoja(id); return textoAccn(id, eventos().filter((e) => cl.includes(e.key)).length); };
LIVE.rhint = () => {
  const ok = [1, 2, 3, 4, 5, 6].every((i) => has('rueda_' + i));
  if (!ok) return '<div class="hintbox">Mueve cada control para calificar tus seis áreas. Cuando termines, aquí verás dónde sientes más y menos satisfacción.</div>';
  const vs = [1, 2, 3, 4, 5, 6].map((i) => [i, Number(S.a['rueda_' + i])]);
  const mx = Math.max(...vs.map((x) => x[1])), mn = Math.min(...vs.map((x) => x[1]));
  const alto = vs.filter((x) => x[1] === mx).map((x) => `${x[0]}. ${AREAS[x[0] - 1]}`).join(' · ');
  const bajo = vs.filter((x) => x[1] === mn).map((x) => `${x[0]}. ${AREAS[x[0] - 1]}`).join(' · ');
  return `<div class="hintbox"><b>Mayor satisfacción hoy (${mx}):</b> ${esc(alto)}<br><b>Menor satisfacción hoy (${mn}):</b> ${esc(bajo)}<br><span class="hint">Es una pista para escribir tus respuestas. La decisión es tuya.</span></div>`;
};

R['p2-rueda'] = () => hoja('p2-rueda', `
  ${head('p2-rueda', { eyebrow: 'Paso 2 · Evalúa dónde estás', title: 'Rueda de Prosperidad Integral 2027', lead: 'Utiliza la misma pregunta en las seis áreas para comparar con claridad tu nivel actual de satisfacción.' })}
  <div class="stack">
    <section class="card bar-top sand gold" style="--c:var(--gold)"><p class="k">Pregunta guía para calificar cada área</p><p>En cada área pregúntate: “¿Qué tan satisfecha me siento hoy con esta área de mi vida?”. Marca del 1 al 10: 1 = nada satisfecha y 10 = completamente satisfecha. Tu rueda se dibuja sola.</p></section>
    <div class="wheel">
      <div data-live="radar"></div>
      <div>${AREAS.map((a, i) => {
        const k = 'rueda_' + (i + 1), t = has(k);
        return `<div class="slider-row${t ? '' : ' untouched'}"><span class="nm"><span class="badge">${i + 1}</span>${esc(a)}</span><input type="range" min="1" max="10" step="1" id="f-${k}" data-k="${k}" data-num="1" value="${t ? S.a[k] : 5}" aria-label="${esc(a)}"><output for="f-${k}" id="o-${k}">${t ? S.a[k] : '—'}</output></div>`;
      }).join('')}</div>
    </div>
    <div data-live="rhint"></div>
    <section class="card stack">
      ${fld('El área en la que hoy experimento mayor prosperidad', fText('rueda_mas'))}
      ${fld('El área que necesita mayor atención', fText('rueda_atencion'))}
      ${fld('Si esta área mejorara, el cambio más positivo en mi vida sería', fArea('rueda_cambio'))}
    </section>
  </div>
  ${pager('p2-rueda')}`);

const areaOpts = () => AREAS;
function hoyDeArea(n) {
  const i = AREAS.indexOf(S.a['p2_area' + n]);
  return i >= 0 && has('rueda_' + (i + 1)) ? S.a['rueda_' + (i + 1)] : '';
}
R['p2-vision'] = () => hoja('p2-vision', `
  ${head('p2-vision', { eyebrow: 'Paso 2 · Tu visión', title: 'De tu rueda actual a tu visión de prosperidad', lead: 'Tu rueda mostró cómo se encuentran hoy seis áreas de tu vida. Ahora elige hasta tres en las que deseas experimentar un avance importante durante 2027.' })}
  <div class="stack">
    <section class="card bar-top sand gold" style="--c:var(--gold)"><p class="k">Cómo completar esta hoja</p><p>Elige hasta tres áreas. Tu calificación de hoy se trae sola desde tu rueda. Define una meta realista y escribe una evidencia que puedas observar o comprobar. No es necesario llevar todas las áreas a 10.</p></section>
    ${[1, 2, 3].map((n) => `<section class="pick"><div class="row"><span class="n">${n}</span><div class="grow">${fld('Área elegida', fSel('p2_area' + n, areaOpts(), { ph: 'Elige un área' }))}</div></div>
      <div class="scores"><div>${fld('Hoy', fNum('p2_hoy' + n, { def: () => hoyDeArea(n) }))}</div><div>${fld('Meta 2027', fNum('p2_meta' + n))}</div></div>
      ${fld('Evidencia de prosperidad', fArea('p2_evid' + n, { ph: 'Algo que puedas ver o comprobar' }))}
      <div class="row"><div class="grow">${fld('¿Cuándo reviso mi evidencia?', fDate('p2_fev' + n))}</div>${calBtn('p2_fev' + n, 'Recordarme')}</div></section>`).join('')}
    <section class="card stack">
      ${fld('El área que produciría el cambio más positivo en mi vida', fSel('p2_area_cambio', areaOpts(), { ph: 'Elige un área' }))}
      ${fld('El cambio que más deseo experimentar durante 2027', fArea('p2_cambio'))}
    </section>
    ${tere('Esta frase es tuya. Complétala con tus palabras, sin buscar que suene bien.', { mini: true })}
    <section class="card bar-top" style="--c:var(--purple);background:var(--lav)"><p class="k">Mi definición de prosperidad 2027</p>
      <div class="stack">
        ${fld('Para mí, prosperar significa avanzar en', fText('p2_def1'))}
        ${fld('de una manera que me permita', fText('p2_def2'))}
        ${fld('sin sacrificar', fText('p2_def3'))}
      </div></section>
  </div>
  ${pager('p2-vision')}`);

/* ---------- Paso 3 ---------- */
LIVE.tally = () => {
  const c = [0, 0, 0, 0]; let n = 0;
  [1, 2, 3, 4].forEach((i) => { const v = Number(S.a['p3_q' + i]); if (v >= 1 && v <= 3) { c[v]++; n++; } });
  const mx = Math.max(c[1], c[2], c[3]);
  const tops = [1, 2, 3].filter((i) => c[i] === mx && mx > 0);
  let msg;
  if (n < 4) msg = 'Responde las cuatro preguntas para ver hacia dónde te orientan tus respuestas.';
  else if (tops.length === 1) msg = `Tus respuestas orientan hacia la posibilidad ${tops[0]}. Es una guía: la elección final siempre es tuya.`;
  else msg = 'Hay empate. Lee otra vez tus tres posibilidades y elige con calma la que más te llame a actuar.';
  return `<div class="tally">${[1, 2, 3].map((i) => `<div class="t${tops.includes(i) && n === 4 ? ' top' : ''}"><b>${c[i]}</b><span>Posibilidad ${i}</span></div>`).join('')}</div><p class="hint" style="margin-top:8px">${msg}</p>`;
};
R['p3-meta'] = () => hoja('p3-meta', `
  ${head('p3-meta', { eyebrow: 'Paso 3 · Elige tu meta', title: 'Elige una meta para tus próximos 90 días', lead: 'Regresa al Paso 2 y lee las tres posibilidades que escribiste. No necesitas encontrar una opción perfecta: utiliza estas preguntas para reconocer cuál merece tu atención primero.' })}
  <div class="stack">
    <section class="card bar-top sand gold" style="--c:var(--gold)"><p class="k">Cómo completar esta página</p><p>Escribe tus tres posibilidades. Después responde cada pregunta tocando 1, 2 o 3. Tus respuestas te orientan, pero la elección final siempre es tuya.</p></section>
    <h2 class="sec-t">Mis tres posibilidades del Paso 2</h2>
    <section class="card stack">
      ${[1, 2, 3].map((n) => `<div class="pos"><span class="seal">${n}</span><div style="flex:1">${fArea('p3_pos' + n, { rows: 2, ph: 'Escribe la posibilidad ' + n })}</div></div>`).join('')}
      <button type="button" class="btn ghost sm" data-act="traer">Traer mis áreas del Paso 2</button>
    </section>
    <h2 class="sec-t">Cuatro preguntas para elegir</h2>
    <div class="grid2">${PREGUNTAS_META.map((q, i) => `<section class="card qcard ${i % 3 === 0 ? '' : 'sand'}"><p class="k gold">${i + 1}. ${q.k}</p><h3>${q.q}</h3><span class="lab">Meta 1, 2 o 3</span>${fSeg('p3_q' + (i + 1), [1, 2, 3])}</section>`).join('')}</div>
    <div data-live="tally"></div>
    ${tere('Respira. Lee tus tres posibilidades otra vez y elige la que más te mueve.', { mini: true })}
    <section class="card bar-top sand" style="--c:var(--gold)"><p class="k">Mi elección final</p><div class="stack">
      ${fld('La meta que elijo trabajar durante los próximos 90 días', fArea('p3_meta', { rows: 2 }))}
      ${fld('La elijo porque', fText('p3_porque'))}
    </div></section>
  </div>
  ${pager('p3-meta')}`);

LIVE.metaCard = () => has('p3_meta')
  ? `<p class="k" style="--gc:var(--sage-d)">La meta que elegí</p><p style="font:600 22px/1.35 var(--serif);color:var(--purple);margin:0">${esc(S.a.p3_meta)}</p><a class="src" href="#p3-meta">Cambiar mi meta</a>`
  : `<p class="k" style="--gc:var(--sage-d)">La meta que elegí</p><p class="empty">Todavía no eliges tu meta. <a href="#p3-meta">Elígela en la hoja anterior</a> y se copiará aquí sola.</p>`;
LIVE.ruta90 = () => { const s = inicioRuta(); return `<div class="t90">${[0, 1, 2].map((k, i) => `<div class="${'abc'[i]}">Mes ${i + 1}<br>${MESES[Math.min(11, s - 1 + k)]}</div>`).join('')}</div>`; };
R['p3-ruta'] = () => hoja('p3-ruta', `
  ${head('p3-ruta', { eyebrow: 'Paso 3 · Continuación', title: 'Construye tu ruta de 90 días', lead: 'No vas a inventar otra meta. Tu meta se copia sola desde la hoja anterior.' })}
  <div class="stack">
    <section class="card bar-top" style="--c:var(--sage)" data-live="metaCard"></section>
    <section class="card stack">
      ${fld('Al finalizar los 90 días quiero haber', fArea('r_final', { rows: 2 }))}
      <div class="row"><div class="grow">${fld('Fecha exacta de cumplimiento', fDate('r_fecha'))}</div>${calBtn('r_fecha', 'Avisarme en mi calendario')}</div>
      ${fld('La evidencia visible que demostrará mi avance', fArea('r_evid', { rows: 2 }))}
    </section>
    <h2 class="sec-t">Tu ruta de 90 días: tres movimientos de 30 días</h2>
    <div data-live="ruta90"></div>
    ${MOVIMIENTOS.map((m, i) => `<section class="card mov" style="--mc:${['var(--c1)', 'var(--c4)', 'var(--c3)'][i]}"><p class="k">${m.k}</p><p style="font-style:italic;color:var(--muted)">${m.q}</p>${fArea('r_m' + (i + 1), { rows: 2 })}<div class="row"><div class="grow">${fld('Fecha en que cierro este movimiento', fDate('r_f' + (i + 1)))}</div>${calBtn('r_f' + (i + 1), 'Recordarme')}</div></section>`).join('')}
  </div>
  ${pager('p3-ruta')}`);

/* ---------- Paso 4 ---------- */
R['p4-plan'] = () => hoja('p4-plan', `
  ${head('p4-plan', { eyebrow: 'Paso 4 · Tu plan', title: 'Aterriza tu primer plan de acción de 30 días', lead: 'Toma el primer movimiento del Mes 1 de tu ruta de 90 días y conviértelo en una decisión, cuatro acciones semanales y una evidencia de avance.' })}
  <div class="stack">
    <section class="card stack">
      ${fld('1. El primer movimiento de mi ruta es', fArea('p4_mov', { rows: 2, def: () => S.a.r_m1 || '' }), 'Se trae de tu ruta de 90 días. Puedes cambiarlo.')}
      ${fld('2. Mi decisión principal para este mes es', fArea('p4_dec', { rows: 2 }))}
    </section>
    <h2 class="sec-t">3. Mis cuatro acciones semanales</h2>
    ${tere('Elige la fecha y toca el botón de la campana. Así tu celular te recuerda cada acción.', { mini: true })}
    ${SEMANAS.map((s) => `<section class="wk"><div class="wn">Semana ${s.n}<em>${s.t}</em></div>
      ${fld('Acción concreta', fArea('p4_w' + s.n, { rows: 2 }))}
      <div class="row"><div class="grow">${fld('Fecha', fDate('p4_d' + s.n))}</div>${calBtn('p4_d' + s.n)}</div>
      ${fld('Evidencia o apoyo', fText('p4_e' + s.n))}</section>`).join('')}
    <section class="card stack">
      ${fld('4. Mi indicador o evidencia de avance será', fArea('p4_ind', { rows: 2 }))}
      <div class="row"><div class="grow">${fld('5. Revisaré mi avance el día', fDate('p4_rev'))}</div>${calBtn('p4_rev')}</div>
      ${fld('6. En las próximas 72 horas voy a', fText('p4_72'))}
    </section>
    <p class="quote">Una meta avanza cuando cada semana deja una evidencia visible.</p>
  </div>
  ${pager('p4-plan')}`);

/* ---------- Hoja Maestra ---------- */
R['hoja-maestra'] = () => hoja('hoja-maestra', `
  ${head('hoja-maestra', { eyebrow: 'Cierre de tu recorrido inicial', title: 'Mi Hoja Maestra de Prosperidad 2027', lead: 'No es un ejercicio nuevo: se llena sola con tus respuestas. Mantenla a la mano durante tu primer mes.' })}
  <div class="stack">
    ${persBar(`<b>${esc(PERFIL.completo)}</b> · Año Personal ${PERFIL.ap} · Talento ${esc(PERFIL.talento)}. Se llena con lo que escribiste.`)}
    <div class="hm-top"><div><span class="lab">Año Personal</span><span class="v">${PERFIL.ap}</span></div><div><span class="lab">Talento</span><span class="v">${esc(PERFIL.talento)}</span></div><div><label class="lab" for="f-hm_mes_inicio">Mes en que comienzo</label>${fSel('hm_mes_inicio', MESES.slice(0, 10).map((m, i) => [i + 1, m]), { def: 1, ph: 'Elige' })}</div></div>
    <section class="card stack">
      <div><span class="lab">Para mí, prosperar en 2027 significa</span>${mirror('def', 'Escríbelo en el Paso 2.')}<a class="src" href="#p2-vision">Editar</a></div>
      <div><span class="lab">Mi meta de 90 días</span>${mirror('p3_meta', 'Elígela en el Paso 3.')}<a class="src" href="#p3-meta">Editar</a></div>
      <div class="grid2"><div><span class="lab">Fecha de cumplimiento</span>${mirror('r_fecha', 'Aún sin fecha.', 'fecha')}</div><div><span class="lab">Evidencia final de avance</span>${mirror('r_evid', 'Aún sin evidencia.')}<a class="src" href="#p3-ruta">Editar</a></div></div>
    </section>
    <h2 class="sec-t">Mi ruta de 90 días</h2>
    ${[1, 2, 3].map((n) => `<section class="mini"><div class="lab" style="margin:0">Mes ${n} · <span data-live="mesnom" data-n="${n}"></span></div><div><span class="lab">Movimiento principal</span>${mirror('r_m' + n, 'Defínelo en tu ruta.')}</div>${fld('Evidencia esperada', fText('hm_ev' + n))}</section>`).join('')}
    <section class="card stack">
      <div><span class="lab">Mi decisión principal del primer mes</span>${mirror('p4_dec', 'Defínela en el Paso 4.')}<a class="src" href="#p4-plan">Editar</a></div>
      <div><span class="lab">Mi indicador de avance del primer mes</span>${mirror('p4_ind', 'Defínelo en el Paso 4.')}</div>
      <div><span class="lab">Revisaré mi avance el día</span>${mirror('p4_rev', 'Elige tu día en el Paso 4.', 'fecha')}</div>
    </section>
    <p class="quote" style="text-align:center">Una meta · tres movimientos mensuales · una acción por semana</p>
  </div>
  ${pager('hoja-maestra')}`);
LIVE.mesnom = (el) => { el.textContent = MESES[Math.min(11, inicioRuta() - 1 + Number(el.dataset.n) - 1)]; };

/* ---------- Paso 5 ---------- */
R['p5-meses'] = () => {
  const cur = hoyInfo().mes, s = inicioRuta(), P = PERFIL;
  return hoja('p5-meses', `
  ${head('p5-meses', { eyebrow: 'Paso 5 · Tu prosperidad mes a mes', title: 'Activa tu prosperidad mes a mes', lead: 'Ejecuta y ajusta tus acciones con la guía de tus Meses Personales, sin perder de vista la meta que ya elegiste.' })}
  <div class="stack">
    ${persBar(`<b>Tus 12 Meses Personales</b> salen de tu Año Personal ${P.ap} sumado al número de cada mes.`)}
    <div class="stack" style="gap:18px">${CICLOS.map((c) => `<section class="ciclo-bloque" data-c="${c.n}"><div class="ciclo-h"><div><span class="k">${cicloTxt(c.n)}</span><b>${esc(cicloSub(c))}</b><i class="arco">${esc(cicloArco(c))}</i></div>${c.n && c.ms.length === 3 ? '<span class="rv">Cierra con revisión</span>' : ''}</div><div class="months">${c.ms.map((i) => { const g = MP(i); return `<a class="mcard${cur === i ? ' cur' : ''}" href="#mes-${i}"><span class="seal">${g.num}</span><span><span class="m">${g.mes} · mes ${c.ms.indexOf(i) + 1} de ${c.ms.length}</span><b>${g.enfoque}</b><i>${g.pregCorta}</i></span>${mesCompleto(i) ? `<span class="tick dot ok">${ico('check', 3.5)}</span>` : ''}</a>`; }).join('')}</div></section>`).join('')}</div>
    <p class="quote">¿Cómo puedo utilizar la orientación de este mes para acercarme al resultado que elegí?</p>
    <p style="text-align:center;font-weight:800;color:var(--purple)">Mi ruta inicial cubre: ${[0, 1, 2].map((k) => MESES[Math.min(11, s - 1 + k)]).join(' · ')}</p>
  </div>
  ${pager('p5-meses')}`);
};

R.mes = (id) => {
  const i = Number(id.split('-')[1]), g = MP(i);
  const mm = pad2(i), min = `2027-${mm}-01`, max = `2027-${mm}-${pad2(ultimoDia(i))}`;
  return hoja(id, `
  <div class="crumb"><a class="back-t" href="#inicio">${ico('left')}Inicio</a><a class="back-t" href="#p5-meses">Mis meses</a><span class="sp"></span>${persTag('Hecho para ti')}</div>
  <section class="mhead"><div style="position:relative"><h1>${g.mes}</h1><p>Mes Personal ${g.num} · ${g.enfoque}</p><p class="ciclo-chip">${cicloChip(i)}</p></div><span class="num" style="position:relative">${g.num}</span>${flor('flor', '#f1dfae')}</section>
  <div class="stack" style="margin-top:16px">
    ${tere([`Este mes es de <b>${g.enfoque.toLowerCase()}</b>, {n}.`, 'Lee la guía, escoge una decisión y una acción por semana. Cuando la realices, marca la casilla y reconoce tu avance, aunque sea pequeño.'])}
    <div class="grid2">
      <section class="card bar-top" style="--c:var(--purple)"><p class="k">Cómo prosperas este mes</p><p>${g.como}</p></section>
      <section class="card bar-top" style="--c:var(--purple)"><p class="k">Movimiento recomendado</p><p>${g.mov}</p></section>
      <section class="card bar-top sand gold" style="--c:var(--gold)"><p class="k">Puntos clave</p><p>${g.claves}</p></section>
      <section class="card bar-top sand gold" style="--c:var(--gold)"><p class="k">Advertencia amorosa</p><p>${g.adv}</p></section>
      <section class="card bar-top" style="--c:var(--sage)"><p class="k" style="--gc:var(--sage-d)">Resultado positivo posible</p><p>${g.res}</p></section>
      <section class="card bar-top" style="--c:var(--sage)"><p class="k" style="--gc:var(--sage-d)">Bloqueo que puedes liberar</p><p>${g.bloq}</p></section>
    </div>
    <p class="quote">${g.intencion}</p>
    <h2 class="sec-t">Mi plan de prosperidad del mes</h2>
    ${tere('Una acción por semana, de las que sí caben en tu vida real. Si no cabe, todavía no es tu acción.', { mini: true })}
    <p class="hint" style="margin:-8px 0 0">Relaciona la orientación del mes con tu meta de 90 días. Elige una decisión y una acción concreta por semana. Al terminar cada acción, toca la casilla.</p>
    <section class="card">${fld('Mi decisión principal del mes', fArea(`m${i}_dec`, { rows: 2 }))}</section>
    ${SEMANAS.map((s) => `<section class="wk${S.a[`m${i}_c${s.n}`] ? ' done' : ''}" data-wk="${i}-${s.n}"><div class="wn">Semana ${s.n}<em>${s.t}</em></div>
      ${fCheck(`m${i}_c${s.n}`, 'Ya la realicé')}
      ${fld('Mi acción', fText(`m${i}_w${s.n}`))}
      <div class="row"><div class="grow">${fld('Fecha', fDate(`m${i}_d${s.n}`, { min, max }))}</div>${calBtn(`m${i}_d${s.n}`)}</div></section>`).join('')}
    <section class="card stack">
      ${fld('Al finalizar el mes sabré que avancé si…', fArea(`m${i}_fin`, { rows: 2 }))}
      <div><span class="lab">Pregunta de reflexión</span><p style="font:italic 500 20px/1.4 var(--serif);color:var(--purple);margin:4px 0 6px">${g.preg}</p>${fArea(`m${i}_ref`, { rows: 2 })}</div>
    </section>
  </div>
  ${pager(id)}`);
};

/* ---------- Revisión y cierre ---------- */
function accionesMes(i) { return [1, 2, 3, 4].filter((w) => S.a[`m${i}_c${w}`]).length; }
LIVE.revauto = (el) => {
  const s = inicioRuta(), ms = [0, 1, 2].map((k) => Math.min(12, s + k));
  const ac = ms.reduce((a, m) => a + accionesMes(m), 0), pl = ms.filter(mesCompleto).length;
  return el.dataset.w === 'ac' ? `<span class="auto">${ac}</span> de 12` : `<span class="auto">${pl}</span> de 3`;
};
LIVE.revmes = (el) => { const m = Math.min(12, inicioRuta() + Number(el.dataset.n) - 1); return `<b>${MESES[m - 1]}</b> · <span class="auto" style="font-size:20px">${accionesMes(m)}</span> de 4 acciones`; };
R.revision = () => hoja('revision', `
  ${head('revision', { eyebrow: 'Al finalizar el tercer mes', title: 'Revisión final de tu ruta de 90 días', lead: 'Reúne tu Hoja Maestra y tus tres guías mensuales. Esta revisión reconoce evidencias, mide tu movimiento y define lo que sigue.' })}
  <div class="stack">
    ${tere('Hazlo con calma, de preferencia con tu guía mensual abierta. Escribe lo que de verdad pasó.', { mini: true })}
    <h2 class="sec-t">1. Revisión de mis tres meses</h2>
    ${[1, 2, 3].map((n) => `<section class="mini"><div data-live="revmes" data-n="${n}"></div><div><span class="lab">Decisión</span>${mirror('m' + Math.min(12, inicioRuta() + n - 1) + '_dec', 'Aún sin decisión en la guía del mes.')}</div>${fld('Resultado o evidencia', fArea('rev_res' + n, { rows: 2 }))}${fld('Aprendizaje o ajuste', fArea('rev_apr' + n, { rows: 2 }))}</section>`).join('')}
    <h2 class="sec-t">2. Mi tablero final de resultados</h2>
    <div class="board">
      <div class="r h"><span>Indicador</span><span>Punto de partida</span><span>Resultado final</span></div>
      <div class="r"><span class="ind">Claridad sobre mi meta</span><div class="ab">${fNum('rev_clar0')}<span>de 10</span></div><div class="ab">${fNum('rev_clar1')}<span>de 10</span></div></div>
      <div class="r"><span class="ind">Acciones semanales realizadas</span><div class="ab"><span class="auto">0</span></div><div class="ab" data-live="revauto" data-w="ac"></div></div>
      <div class="r"><span class="ind">Planes mensuales completados</span><div class="ab"><span class="auto">0</span></div><div class="ab" data-live="revauto" data-w="pl"></div></div>
      <div class="r"><span class="ind">Decisión principal puesta en marcha</span><div class="ab"><span>No</span></div>${fSeg('rev_marcha', ['Sí', 'Parcial', 'No'])}</div>
      <div class="r"><span class="ind">Movimiento visible conseguido</span><div class="ab"><span>No</span></div>${fSeg('rev_mov', ['Sí', 'Parcial', 'No'])}</div>
      <div class="r"><span class="ind">Avance de mi objetivo de 90 días</span><div class="ab"><span class="auto">0 %</span></div><div class="ab">${fNum('rev_avance', { max: 100 })}<span>%</span></div></div>
    </div>
    <p class="hint" style="margin:-6px 0 0">Las acciones y los planes se cuentan solos con las casillas de tus guías mensuales.</p>
    <h2 class="sec-t">3. Lo que aprendí y lo que sigue</h2>
    <section class="card stack">
      ${fld('El movimiento más importante que completé', fText('rev_importante'))}
      ${fld('Lo que mejor me funcionó', fText('rev_funciono'))}
      ${fld('Lo que necesito ajustar', fText('rev_ajuste'))}
      ${fld('Mi siguiente meta podría ser', fText('rev_siguiente'))}
      <div><span class="lab">Mi decisión para el siguiente ciclo</span>${fSeg('rev_sig', ['Continuar', 'Ajustar', 'Cerrar y elegir otra meta'])}</div>
      <div class="row"><div class="grow">${fld('Fecha de mi revisión final', fDate('rev_fecha'))}</div>${calBtn('rev_fecha', 'Recordarme')}</div>
    </section>
  </div>
  ${pager('revision')}`);

R.cierre = () => hoja('cierre', `
  ${head('cierre', { noribbon: true, eyebrow: 'Tu siguiente paso', title: 'Tu fecha de nacimiento te orienta. Tu acción transforma.', lead: 'Ya identificaste una forma personal de prosperar, una meta y un primer movimiento. Ahora lo importante es sostenerlo.' })}
  <div class="stack">
    <p class="quote">No quiero que termines preguntándote “¿qué me toca en 2027?”. Quiero que puedas responder “¿qué voy a hacer con lo que este año me ofrece?”.</p>
    <section class="card bar-top sand gold" style="--c:var(--gold)"><p class="k">Si quieres acompañamiento personalizado</p><p>En la Sesión de Dirección y Prosperidad 2027 revisaremos tu Año Universal, Año Personal, Meses Personales, talentos y bloqueos. Saldrás con una meta para los próximos 90 días, una decisión tomada y tres planes mensuales aterrizados en un PDF personalizado.</p></section>
    <div class="banner"><small>Sesión de Dirección y Prosperidad 2027</small>Tu Ruta Personal de 90 Días<br><button type="button" class="btn gold" data-act="sesion">Quiero información y agenda</button></div>
    <section class="card"><p class="k">Mi planificador en PDF</p><p>Descarga una copia con todo lo que escribiste, o una versión en blanco para imprimir y llenar a mano. También puedes tenerlo como una app en tu celular.</p><button type="button" class="btn ghost" data-act="llevar">${ico('down')}Elegir cómo llevarlo</button></section>
    <p class="legal">La numerología se presenta como una herramienta de autoconocimiento, reflexión y planeación. No sustituye asesoría médica, psicológica, legal, financiera o profesional.</p>
  </div>
  ${pager('cierre')}`);

/* ---------- Calendario ---------- */
const calEstado = { m: 1, sel: null, v: 'mes' };
R.calendario = () => {
  const m = calEstado.m, ev = eventos(), hoy = hoyISO();
  const porDia = {}, porMes = {};
  ev.forEach((e) => { (porDia[e.fecha] = porDia[e.fecha] || []).push(e); const k = Number(e.fecha.slice(5, 7)); porMes[k] = (porMes[k] || 0) + 1; });
  const cab = (sub) => `<div class="cal-top"><div class="vt" role="group" aria-label="Tipo de vista"><button type="button" data-vista="mes" aria-pressed="${calEstado.v === 'mes'}">Mes</button><button type="button" data-vista="anio" aria-pressed="${calEstado.v === 'anio'}">Año</button></div>${sub || ''}</div>`;
  const futuros = ev.filter((e) => e.fecha >= hoy);
  const fila = (e) => `<div class="agenda-item"><div class="dbadge"><b>${Number(e.fecha.slice(8))}</b>${MESES3[Number(e.fecha.slice(5, 7)) - 1]}</div><div class="tx"><b>${esc(e.titulo)}</b><small>${esc(fechaLarga(e.fecha, e.hora))}</small><div>${calBtn(e.key, 'Agregar a mi calendario')}${e.key.startsWith('rem:') ? `<button type="button" class="xbtn" data-delrem="${e.key.slice(4)}">Quitar</button>` : ''}</div></div></div>`;
  const proximas = `<div class="row" style="justify-content:space-between;align-items:center"><h2 class="sec-t" style="margin:0">Mis próximas fechas</h2>${futuros.length > 1 ? `<button type="button" class="btn ghost sm" data-act="todas">${ico('bell')}Agregar todas</button>` : ''}</div>
    <section class="card">${futuros.length ? futuros.map(fila).join('') : '<p class="empty">Aún no hay fechas. Elige la fecha de tu meta, tus acciones semanales o agrega un recordatorio tocando un día.</p>'}</section>`;
  const encabezado = head('calendario', { noribbon: true, eyebrow: 'Mi agenda 2027', title: 'Mi <em class="it">calendario</em>', lead: 'Aquí se reúnen todas las fechas que eliges en tu planificador, junto con el número de tu Mes Personal.' });

  if (calEstado.v === 'anio') {
    const tarjeta = (i) => {
      const g = MP(i), n = porMes[i] || 0, cur = hoyInfo().mes === i;
      return `<button type="button" class="yc${cur ? ' cur' : ''}" data-mes="${i}" aria-label="${MESES[i - 1]}, Mes Personal ${g.num}, ${n} fechas"><span class="mn">${MESES[i - 1]}</span><span class="nm">${g.num}</span><span class="en">${esc(g.enfoque)}</span><span class="ct${n ? '' : ' zero'}">${n ? n + (n === 1 ? ' fecha' : ' fechas') : 'Sin fechas'}</span></button>`;
    };
    const tarjetas = CICLOS.map((c) => `<section class="ciclo-bloque" data-c="${c.n}"><div class="ciclo-h"><div><span class="k">${cicloTxt(c.n)}</span><b>${esc(cicloSub(c))}</b></div>${c.n && c.ms.length === 3 ? '<span class="rv">Cierra con revisión</span>' : ''}</div><div class="yview">${c.ms.map(tarjeta).join('')}</div></section>`).join('');
    return hoja('calendario', `${encabezado}<div class="stack">${cab()}<p class="hint" style="margin:0">Tu año en cuatro ciclos de 90 días. Cada tarjeta muestra tu Mes Personal; toca un mes para ver sus días.</p><div class="stack" style="gap:18px">${tarjetas}</div>${proximas}</div>`);
  }

  const primero = new Date(Date.UTC(2027, m - 1, 1)), desfase = (primero.getUTCDay() + 6) % 7, dias = ultimoDia(m);
  let celdas = '';
  for (let i = 0; i < desfase; i++) celdas += '<span class="day blank"></span>';
  for (let d = 1; d <= dias; d++) {
    const f = `2027-${pad2(m)}-${pad2(d)}`, es = porDia[f] || [];
    const tipos = [...new Set(es.map((e) => e.tipo))].slice(0, 3);
    const snip = es.slice(0, 2).map((e) => `<span class="ev ${e.tipo === 'x' ? 's' : e.tipo}">${esc(e.titulo)}</span>`).join('');
    celdas += `<button type="button" class="day${f === hoy ? ' today' : ''}" data-day="${f}" aria-pressed="${calEstado.sel === f}" aria-label="${d} de ${MESES[m - 1]}${es.length ? ', ' + es.length + (es.length === 1 ? ' evento' : ' eventos') : ''}"><span class="num">${d}</span><span class="dots">${tipos.map((t) => `<i class="${t === 'x' ? 's' : t}"></i>`).join('')}</span>${snip}</button>`;
  }
  const g = MP(m), sel = calEstado.sel, delDia = sel ? (porDia[sel] || []) : [];
  const navMes = `<div class="row" style="align-items:center;gap:8px"><button type="button" class="btn ghost sm" data-mnav="-1" aria-label="Mes anterior"${m === 1 ? ' disabled' : ''}>${ico('left')}</button><button type="button" class="btn ghost sm" data-mnav="1" aria-label="Mes siguiente"${m === 12 ? ' disabled' : ''}>${ico('right')}</button></div>`;
  return hoja('calendario', `
  ${encabezado}
  <div class="stack">
    ${cab(navMes)}
    <div class="cal-head"><div><h2>${MESES[m - 1]} <em class="it">2027</em></h2><span class="sub">${esc(g.enfoque)}</span><span class="ciclo-chip dk">${cicloChip(m)}</span></div><span class="mp-badge" title="Tu Mes Personal"><span class="n">${g.num}</span><span>Mes Personal<small>${persTag('Tuyo')}</small></span></span></div>
    <div class="grid-cal" role="group" aria-label="${MESES[m - 1]} 2027">${DIAS.map((d) => `<span class="dw">${d}</span>`).join('')}${celdas}</div>
    <p class="legend"><span><i style="background:var(--gold)"></i>Acción semanal</span><span><i style="background:var(--sage)"></i>Meta de 90 días</span><span><i style="background:var(--c4)"></i>Revisión</span><span><i style="background:var(--purple)"></i>Mi recordatorio</span></p>
    ${sel ? `<section class="card"><p class="k">${esc(fechaLarga(sel))}</p>${delDia.length ? delDia.map(fila).join('') : '<p class="empty">No tienes nada este día.</p>'}
      <div class="stack" style="margin-top:12px;border-top:1.5px dashed var(--line);padding-top:12px"><span class="lab" style="margin:0">Agregar un recordatorio este día</span>
        <input class="line" type="text" id="rem-t" placeholder="¿Qué quieres recordar?" autocomplete="off">
        <div class="row"><div><label class="lab" for="rem-h">Hora (opcional)</label><input class="line date" type="time" id="rem-h"></div><button type="button" class="btn" data-act="addrem">${ico('plus')}Agregar</button></div></div></section>` : ''}
    ${proximas}
  </div>
  ${quick()}`);
};
