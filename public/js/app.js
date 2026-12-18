// Navegación, hojas emergentes, calendario y arranque.
let cur = 'inicio';
let eventosPendientes = [];
let ultimoFoco = null;

function toast(msg) {
  const t = $('#toast');
  t.textContent = msg;
  t.classList.add('on');
  clearTimeout(toast.t);
  toast.t = setTimeout(() => t.classList.remove('on'), 3400);
}

/* ---------- Índice (hoja emergente) ---------- */
function renderIndex(el) {
  const link = (h) => `<li><a class="idx-link${cur === h.id ? ' on' : ''}" href="#${h.id}"><span class="dot${hojaLista(h) ? ' ok' : ''}">${hojaLista(h) ? ico('check', 4) : ''}</span><span style="flex:1">${esc(tituloVivo(h))}</span></a></li>`;
  const grupo = (titulo, color, hs, extra) => `<section class="idx-group" style="--gc:${color}"><h3>${titulo}</h3><ul class="idx-list">${hs.map(link).join('')}</ul>${extra || ''}</section>`;
  const hechas = HOJAS.filter((h) => GRUPOS_RECORRIDO.includes(h.g) && hojaLista(h)).length, total = HOJAS.filter((h) => GRUPOS_RECORRIDO.includes(h.g)).length;
  const meses = `<div class="idx-months">${Array.from({ length: 12 }, (_, i) => `<a class="mchip${cur === 'mes-' + (i + 1) ? ' on' : ''}${mesCompleto(i + 1) ? ' ok' : ''}" href="#mes-${i + 1}">${MESES3[i]}<small>Mes ${MP(i + 1).num}</small></a>`).join('')}</div>`;
  el.innerHTML = `
    <div class="idx-prog">${ring(recorridoPct(), 58)}<p><strong>Mi avance</strong>${hechas} de ${total} hojas listas</p></div>
    <section class="idx-group" style="--gc:var(--purple)"><h3>Inicio</h3><ul class="idx-list"><li><a class="idx-link${cur === 'inicio' ? ' on' : ''}" href="#inicio"><span class="dot">${ico('home', 2.6)}</span>Inicio</a></li></ul></section>
    ${grupo('Antes de empezar', 'var(--purple)', HOJAS.filter((h) => h.id === 'tuyo' || h.id === 'bienvenida'))}
    ${PASOS.filter((p) => p.n < 5).map((p) => grupo(`Paso ${p.n} · ${p.corto}`, p.c, HOJAS.filter((h) => h.g === p.n))).join('')}
    ${grupo('Mi Hoja Maestra', 'var(--gold-d)', HOJAS.filter((h) => h.g === 'hm'))}
    ${grupo('Paso 5 · Mis meses', 'var(--c5)', HOJAS.filter((h) => h.id === 'p5-meses'), meses)}
    ${grupo('Revisión y cierre', 'var(--purple)', HOJAS.filter((h) => h.g === 'rev' || h.g === 'fin'))}
    <section class="idx-group" style="--gc:var(--gold-d)"><h3>Mi agenda y mis archivos</h3><ul class="idx-list"><li><a class="idx-link${cur === 'calendario' ? ' on' : ''}" href="#calendario"><span class="dot">${ico('cal', 2.4)}</span>Mi calendario</a></li><li><button type="button" class="idx-link" data-act="descargas"><span class="dot">${ico('down', 2.4)}</span>Descargas en PDF</button></li><li><button type="button" class="idx-link" data-act="app"><span class="dot">${ico('phone', 2.4)}</span>Instalar en mi celular</button></li><li><a class="idx-link" href="#empezar"><span class="dot">${ico('user', 2.4)}</span>Mis datos</a></li></ul></section>`;
}

/* ---------- Barra lateral (computadora) ---------- */
function renderSide() {
  const P = PERFIL;
  const nav = (href, icono, txt, activo) => `<a class="s-link${activo ? ' on' : ''}" href="${href}">${ico(icono)}${txt}</a>`;
  const h = hojaPorId(cur), g = cur === 'calendario' ? 'cal' : (h ? h.g : '');
  const pasos = PASOS.map((p) => {
    const pc = pasoPct(p.n), ok = pc >= 1, first = p.n === 5 ? 'p5-meses' : HOJAS.find((x) => x.g === p.n).id;
    return `<a class="s-step${String(g) === String(p.n) ? ' on' : ''}" href="#${first}" title="Paso ${p.n}: ${esc(p.corto)}" aria-label="Paso ${p.n}: ${esc(p.corto)}" style="--cl:var(--c${p.n}l)"><span class="n${ok ? ' done' : ''}">${ok ? ico('check', 4) : p.n}</span><span class="t">${esc(p.corto)}</span><span class="p">${Math.round(pc * 100)}%</span></a>`;
  }).join('');
  $('#side').innerHTML = `
    <a class="s-brand" href="#inicio" aria-label="Ir al inicio">${marca({ claro: true })}</a>
    <a class="s-user" href="#empezar" aria-label="Mis datos"><span class="av">${esc(P.nombre.charAt(0))}</span><span><b>${esc(P.nombre)}</b><small>Año Personal ${P.ap}</small></span></a>
    <nav class="s-nav" aria-label="Secciones">
      ${nav('#inicio', 'home', 'Inicio', cur === 'inicio')}
      ${nav('#calendario', 'cal', 'Mi calendario', cur === 'calendario')}
      ${nav('#hoja-maestra', 'star', 'Mi Hoja Maestra', cur === 'hoja-maestra')}
      ${nav('#bienvenida', 'book', 'Cómo se usa', cur === 'bienvenida')}
    </nav>
    <p class="s-h">Mis cinco pasos</p>
    <div class="s-steps">${pasos}</div>
    <div class="s-nav" style="margin-top:10px">
      ${nav('#revision', 'flag', 'Revisión de 90 días', cur === 'revision' || cur === 'cierre')}
      <button type="button" class="s-link" data-act="indice">${ico('list')}Todas las hojas</button>
      <button type="button" class="s-link" data-act="llevar">${ico('down')}Llévalo contigo</button>
    </div>
    <div class="s-foot"><p class="s-bless">Dios bendiga tus pasos.</p></div>`;
}

/* ---------- Barra de arriba (celular) ---------- */
function renderTop() {
  const P = PERFIL;
  $('#top').innerHTML = `<div class="top-row"><a class="brand" href="#inicio" aria-label="Ir al inicio">${marca({})}</a><a class="who" href="#empezar" aria-label="Mis datos"><span class="av">${esc(P.nombre.charAt(0))}</span><span>${esc(P.nombre)}</span></a></div>`;
}

/* ---------- Panel derecho (pantallas anchas) ---------- */
function renderPanel() {
  const m = hoyInfo().mes, hoy = hoyISO(), ev = eventos();
  const g = MP(m);
  const dias = new Set(ev.map((e) => e.fecha));
  const primero = new Date(Date.UTC(2027, m - 1, 1)), desfase = (primero.getUTCDay() + 6) % 7, n = ultimoDia(m);
  let c = DIAS.map((d) => `<span class="dw">${d}</span>`).join('');
  for (let i = 0; i < desfase; i++) c += '<span></span>';
  for (let d = 1; d <= n; d++) {
    const f = `2027-${pad2(m)}-${pad2(d)}`;
    c += `<a class="d${f === hoy ? ' hoy' : ''}" href="#calendario" data-pday="${f}">${d}${dias.has(f) ? '<i></i>' : ''}</a>`;
  }
  const prox = ev.filter((e) => e.fecha >= hoy).slice(0, 4);
  $('#panel').innerHTML = `
    <div class="p-block"><div class="p-mcal-h"><b>${MESES[m - 1]} 2027</b><span>Mes Personal ${g.num}</span></div><p class="p-ciclo">${cicloChip(m)}</p><div class="pm">${c}</div></div>
    <div class="p-block"><h3>Mi avance</h3><div class="p-prog">${ring(recorridoPct(), 64)}<p><strong>${Math.round(recorridoPct() * 100)}% completado</strong>${siguienteHoja() ? 'Sigue: ' + esc(tituloVivo(siguienteHoja())) : 'Tu plan inicial está listo'}</p></div></div>
    <div class="p-block"><h3>Próximas fechas</h3>${prox.length ? prox.map((e) => `<a class="p-ev" href="#calendario"><span class="dbadge"><b>${Number(e.fecha.slice(8))}</b>${MESES3[Number(e.fecha.slice(5, 7)) - 1]}</span><span>${esc(e.titulo)}</span></a>`).join('') : '<p class="p-empty">Cuando elijas fechas en tus hojas, aparecerán aquí.</p>'}</div>
    <div class="p-block">${tere(['Un paso a la vez, {n}.', 'Dios sabe el plan.'], { mini: true })}</div>`;
}

/* ---------- Estructura fija ---------- */
function actualizarMarco() {
  if (!PERFIL) return;
  renderTop(); renderSide(); renderPanel();
  $$('#bar button, #bar a').forEach((b) => b.classList.toggle('on', b.dataset.nav === cur || (b.dataset.nav === 'inicio' && !['calendario', 'hoja-maestra'].includes(cur))));
}

/* ---------- Rutas ---------- */
function show(id, keep) {
  if (!S.profile) id = 'empezar';
  else if (PERFIL && !S.apodo && id !== 'empezar') id = 'tuyo';
  else if (id !== 'calendario' && id !== 'empezar' && !hojaPorId(id)) id = 'inicio';
  cur = id;
  document.body.classList.toggle('bare', (id === 'empezar' && !PERFIL) || (id === 'tuyo' && !S.apodo));
  const f = id.startsWith('mes-') ? R.mes : R[id];
  const y = window.scrollY;
  $('#view').innerHTML = f(id);
  if (id !== 'empezar' && !(id === 'tuyo' && !S.apodo)) S.v[id] = 1;
  persist(true);
  $$('textarea.line').forEach(grow);
  refreshLive();
  actualizarMarco();
  if (keep) window.scrollTo(0, y); else window.scrollTo(0, 0);
  const h = hojaPorId(id);
  document.title = (id === 'calendario' ? 'Mi calendario' : id === 'empezar' ? 'Mis datos' : tituloVivo(h)) + ' · Planificador de Prosperidad 2027';
}
function route() {
  closeSheet();
  if (id_calendario_init && PERFIL) { id_calendario_init = false; calEstado.m = hoyInfo().mes; }
  show(location.hash.replace('#', '') || 'inicio');
}
let id_calendario_init = true;

/* ---------- Hojas emergentes ---------- */
function openSheet(titulo, html, full) {
  const b = $('#back');
  ultimoFoco = document.activeElement;
  b.innerHTML = `<div class="sheet${full ? ' full' : ''}" role="dialog" aria-modal="true" aria-label="${esc(titulo)}"><div class="sheet-h"><h2>${esc(titulo)}</h2><button type="button" class="btn ghost sm" data-act="cerrar">${ico('close')}Cerrar</button></div>${html}</div>`;
  b.classList.add('on');
  const c = $('[data-act=cerrar]', b);
  if (c) c.focus();
}
function closeSheet() {
  const b = $('#back');
  if (!b.classList.contains('on')) return;
  b.classList.remove('on');
  b.innerHTML = '';
  if (ultimoFoco && ultimoFoco.focus) { try { ultimoFoco.focus(); } catch (e) { /* sin foco */ } }
}

function sheetCalendario(evs) {
  eventosPendientes = evs;
  const uno = evs.length === 1 ? evs[0] : null;
  const aviso = evs.some((e) => e.hora) ? 'Te avisará un día antes y 30 minutos antes.' : 'Te avisará el día anterior a las 9:00 am y ese mismo día a las 9:00 am.';
  openSheet('Agregar a mi calendario', `
    ${uno ? `<section class="card"><p class="k">${esc(fechaLarga(uno.fecha, uno.hora))}</p><p style="font-weight:700;margin:0">${esc(uno.titulo)}</p></section>` : `<section class="card"><p class="k">${evs.length} fechas</p><p style="margin:0">Se agregarán todas tus próximas fechas de una vez.</p></section>`}
    <p class="hint" style="margin:12px 0">${aviso}</p>
    <div class="stack">
      <button type="button" class="btn block" data-act="ics">${ico('down')}Calendario de mi celular o computadora</button>
      ${uno ? `<a class="btn ghost block" href="${enlaceGoogleCalendar(uno)}" target="_blank" rel="noopener">${ico('cal')}Google Calendar</a>` : ''}
      <p class="hint">Si usas el calendario del celular: se descarga un archivo; ábrelo y toca “Agregar”. En iPhone, ábrelo desde Archivos o desde la notificación de descarga.</p>
    </div>`);
}
/* ---------- Instalar en el celular ---------- */
let promptInstalar = null;
window.addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); promptInstalar = e; });
function plataforma() {
  const ua = navigator.userAgent || '';
  const ios = /iPad|iPhone|iPod/.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  const android = /Android/i.test(ua);
  // En iPhone, el navegador interno de WhatsApp, Instagram o Facebook no trae "Safari" en su identificación.
  const enApp = /FBAN|FBAV|Instagram|MicroMessenger|Line\//i.test(ua) || (ios && !/Safari/.test(ua));
  return { ios, android, enApp };
}
const pasoImg = (n, icono, t, d) => `<li class="ins"><span class="no">${n}</span><span class="ic">${icono ? ico(icono, 2) : ''}</span><span class="tx"><b>${t}</b>${d ? `<small>${d}</small>` : ''}</span></li>`;
function sheetApp() {
  const pl = plataforma(), ya = yaInstalada();
  const iphone = `<section class="card"><p class="k">En iPhone o iPad</p><ol class="insl">
      ${pl.enApp ? pasoImg('!', 'dots', 'Primero ábrelo en Safari', 'Estás dentro de otra app (WhatsApp, por ejemplo). Toca los tres puntos o el ícono de la brújula y elige “Abrir en Safari”.') : ''}
      ${pasoImg(1, 'share', 'Toca el botón Compartir', 'Es el cuadro con una flecha hacia arriba, abajo en el centro de Safari (en iPad, arriba a la derecha).')}
      ${pasoImg(2, 'plusbox', 'Elige “Agregar a pantalla de inicio”', 'Desliza la lista hacia arriba si no la ves.')}
      ${pasoImg(3, 'check', 'Toca “Agregar”', 'Arriba a la derecha. El ícono aparece en tu pantalla, como cualquier app.')}
    </ol></section>`;
  const android = `<section class="card"><p class="k">En Android</p>
      ${promptInstalar ? `<button type="button" class="btn xl block" data-act="instalar-ya">${ico('down')}Instalar ahora</button><p class="hint" style="margin:8px 0 12px">O sigue estos pasos:</p>` : ''}
      <ol class="insl">
      ${pasoImg(1, 'dotsv', 'Abre el menú de Chrome', 'Son los tres puntos de arriba a la derecha.')}
      ${pasoImg(2, 'plusbox', 'Elige “Instalar app” o “Agregar a la pantalla principal”', '')}
      ${pasoImg(3, 'check', 'Toca “Instalar”', 'El ícono aparece en tu pantalla de inicio.')}
    </ol></section>`;
  const principal = pl.ios ? iphone : android, otro = pl.ios ? android : iphone;
  openSheet('Ponlo en tu celular como una app', `
    <div class="stack">
      <button type="button" class="link-btn atras" data-act="llevar">‹ Elegir otra forma de llevarlo</button>
      ${ya ? '<section class="card"><p class="k" style="--gc:var(--sage-d)">Listo</p><p style="margin:0">Ya lo estás usando como app.</p></section>' : '<p style="margin:0">Así lo abres con un solo toque desde tu pantalla de inicio, sin buscar el enlace cada vez.</p>'}
      ${principal}
      <details class="otro"><summary>${pl.ios ? 'Ver los pasos en Android' : 'Ver los pasos en iPhone o iPad'}</summary>${otro}</details>
      ${GEN ? `<p class="hint">Al abrir el ícono por primera vez en iPhone, te pedirá tu nombre y tu fecha de nacimiento una vez más. Tus respuestas siguen ahí.</p>
      <section class="card"><p class="k">Guarda tu enlace</p><p style="margin:0 0 10px">Si prefieres, copia tu enlace y guárdalo en tus notas o envíatelo por WhatsApp.</p><button type="button" class="btn ghost block" data-act="copiar-enlace">${ico('down')}Copiar mi enlace</button></section>` : '<p class="hint">En esta vista previa la instalación no está activa; se activa en tu página final.</p>'}
    </div>`);
}
/* ---------- Descargas ---------- */
const PDF_OK = GEN || !!PPP.pdf;
function sheetLlevar() {
  openSheet('Llévalo contigo', `
    <div class="stack">
      <p style="margin:0">¿Cómo quieres tener tu planificador? Elige una opción y te explico el proceso paso a paso.</p>
      <button type="button" class="opt-big" data-act="descargas"><span class="ic">${ico('down')}</span><span><b>En PDF para descargar</b><small>Con lo que ya escribiste, o en blanco para imprimir y llenar a mano.</small></span><span class="go">${ico('right', 2.4)}</span></button>
      <button type="button" class="opt-big" data-act="app"><span class="ic">${ico('phone')}</span><span><b>Como app en mi celular</b><small>Un ícono en tu pantalla de inicio que lo abre con un toque.</small></span><span class="go">${ico('right', 2.4)}</span></button>
      <p class="hint">Puedes hacer las dos cosas. Tus respuestas se guardan solas en cualquiera de las dos.</p>
    </div>`);
}
function sheetDescargas() {
  if (PDF_OK) pdfPreparar();
  const pl = plataforma();
  const como = pl.ios
    ? 'Se abrirá la vista de impresión. Toca el botón Compartir (el cuadro con la flecha) y elige <b>Guardar en Archivos</b>. Si te sale “Imprimir”, separa dos dedos sobre la vista previa para convertirla en PDF y luego toca Compartir.'
    : 'Se abrirá la ventana de impresión. En “Destino” elige <b>Guardar como PDF</b> y toca <b>Guardar</b>. El archivo queda en tus descargas.';
  openSheet('Descargar en PDF', `
    <div class="stack">
      <button type="button" class="link-btn atras" data-act="llevar">‹ Elegir otra forma de llevarlo</button>
      <section class="card bar-top" style="--c:var(--purple)"><p class="k">Opción 1 · Con mis avances</p><p>Un PDF con tus números, lo que has escrito y tus fechas, una hoja por página. Cada vez que lo descargas se actualiza.</p><button type="button" class="btn block" data-act="pdf-lleno">${ico('down')}Descargar con mis avances</button></section>
      <section class="card bar-top" style="--c:var(--gold)"><p class="k" style="--gc:var(--gold-d)">Opción 2 · En blanco</p><p>Para imprimirlo y llenarlo a mano. Trae tus números y tus guías, con espacio para escribir.</p><button type="button" class="btn ghost block" data-act="pdf-blanco">${ico('down')}Descargar en blanco</button></section>
      <section class="card"><p class="k">Qué pasa después de tocar el botón</p><ol class="insl">
        ${pasoImg(1, '', 'Espera unos segundos', 'Se prepara tu planificador con tu nombre y tus números.')}
        ${pasoImg(2, '', 'Se abre la vista de impresión', como)}
        ${pasoImg(3, 'check', 'Abre el archivo', 'Lo encuentras en tus descargas o en la app Archivos. Puedes imprimirlo o enviártelo.')}
      </ol></section>
      ${PDF_OK ? '' : '<p class="hint"><span class="proto">Vista previa</span> Aquí los botones muestran un aviso. En tu página final descargan el PDF. Tere ya tiene dos PDF de ejemplo, con avances y en blanco.</p>'}
      <section class="card"><p class="k">Copia de seguridad</p><p>Un archivo para pasar tus respuestas a otro celular o a la computadora.</p>
        <div class="stack"><button type="button" class="btn ghost block" data-act="respaldo">${ico('down')}Guardar una copia</button>
        <label class="btn ghost block" for="restaurar">Restaurar una copia</label><input type="file" id="restaurar" accept=".json,application/json" class="sr"></div></section>
    </div>`);
}
function sheetAviso(titulo, texto) {
  openSheet(titulo, `<div class="stack"><p>${texto}</p><p class="hint"><span class="proto">Propuesta</span> Esta función se activa en la versión final.</p></div>`);
}

/* ---------- Archivos ---------- */
async function guardarArchivo(nombre, texto, mime) {
  let dl = null;
  try { dl = window.claude && window.claude.use ? await window.claude.use('downloads') : null; } catch (e) { dl = null; }
  if (dl) {
    try { await dl.save({ filename: nombre, data: texto }); return true; } catch (e) {
      if (!(e && e.code === 'declined')) toast('No se pudo guardar el archivo. Prueba con Google Calendar.');
      return false;
    }
  }
  try {
    const url = URL.createObjectURL(new Blob([texto], { type: mime || 'text/plain' }));
    const a = document.createElement('a');
    a.href = url; a.download = nombre; document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 5000);
    return true;
  } catch (e) { toast('No se pudo guardar el archivo.'); return false; }
}

/* ---------- Nombre y fecha de nacimiento ---------- */
/* ---------- Enlace personal: verificación y sincronización con el servidor ---------- */
const MSG_ACCESO = {
  datos: 'Esos datos no coinciden con los que Tere registró para este enlace. Revisa tu nombre completo y tu fecha de nacimiento.',
  bloqueado: 'Por seguridad, el acceso se pausó un rato por varios intentos. Intenta de nuevo en una hora o escríbele a Tere.',
  inactivo: 'Este enlace está en pausa. Escríbele a Tere para que lo active.',
  noexiste: 'No encontramos este enlace. Revisa que esté completo o pídele uno nuevo a Tere.',
  sesion: 'Por seguridad, vuelve a escribir tu nombre y tu fecha de nacimiento.',
  red: 'No pude conectarme. Revisa tu internet e inténtalo otra vez.',
  config: 'El servicio todavía no está configurado. Avísale a Tere.'
};
async function api(ruta, opts) {
  const r = await fetch(ruta, Object.assign({ cache: 'no-store', headers: { 'Content-Type': 'application/json' } }, opts));
  let j = {}; try { j = await r.json(); } catch (e) { /* sin cuerpo */ }
  return { ok: r.ok, status: r.status, j };
}
function cerrarSesionLocal(motivo) {
  S.profile = null; S.sesion = null; avisoAcceso = MSG_ACCESO[motivo] || '';
  writeStore(); calcPerfil(null);
  if (location.hash === '#empezar') route(); else location.hash = 'empezar';
}
function aplicarRemoto(j) {
  if (!j) return;
  if (!j.perfil) j.perfil = S.profile;
  if (!j.perfil) return;
  const st = j.estado && j.estado.state ? j.estado.state : null, ts = j.estado && j.estado.ts ? j.estado.ts : 0;
  const remotoNuevo = !!st && ts > (S.ts || 0);
  const antes = JSON.stringify([S.a, S.v, S.rem, S.profile, S.apodo]);
  if (remotoNuevo) { S.a = st.a || {}; S.v = st.v || {}; S.rem = Array.isArray(st.rem) ? st.rem : []; S.ts = ts; if (typeof st.apodo === 'string') S.apodo = st.apodo; }
  else if ((S.ts || 0) > ts) programarSync();
  const ini = remotoNuevo && st.ini ? st.ini : ((S.profile && S.profile.ini) || j.perfil.ini || 1);
  S.profile = Object.assign({}, j.perfil, { ini });
  calcPerfil(S.profile); writeStore();
  if (JSON.stringify([S.a, S.v, S.rem, S.profile, S.apodo]) !== antes && PERFIL) show(cur, true);
}
let syncTimer = null, syncBloqueado = false, reconciliado = !GEN;
function programarSync() {
  if (!GEN || !S.sesion || !S.profile || syncBloqueado || !reconciliado) return;
  clearTimeout(syncTimer);
  syncTimer = setTimeout(enviarSync, 2500);
}
async function enviarSync(keep) {
  if (!GEN || !S.sesion || !S.profile) return;
  clearTimeout(syncTimer);
  try {
    const body = JSON.stringify({ t: TOKEN, k: S.sesion.llave, ts: S.ts || Date.now(), state: { a: S.a, v: S.v, rem: S.rem, ini: S.profile.ini, apodo: S.apodo || '' } });
    const r = await fetch('/api/state', { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body, keepalive: !!keep });
    if (r.status === 409) { let j = {}; try { j = await r.json(); } catch (e) { /* */ } aplicarRemoto({ estado: j.estado }); return; }
    if (r.status === 401 || r.status === 403 || r.status === 404) { let j = {}; try { j = await r.json(); } catch (e) { /* */ } cerrarSesionLocal(j.error === 'inactivo' ? 'inactivo' : 'sesion'); }
  } catch (e) { /* sin conexión: queda guardado en este dispositivo y se envía después */ }
}
async function reconciliar() {
  if (!GEN || !TOKEN || !S.sesion || !S.profile) { reconciliado = true; return; }
  try {
    const r = await api(`/api/state?t=${encodeURIComponent(TOKEN)}&k=${encodeURIComponent(S.sesion.llave)}`);
    if (r.status === 401 || r.status === 403 || r.status === 404) { cerrarSesionLocal(r.j.error === 'inactivo' ? 'inactivo' : r.j.error === 'noexiste' ? 'noexiste' : 'sesion'); return; }
    if (r.ok) aplicarRemoto(r.j);
  } catch (e) { /* sin conexión: se sigue con lo guardado en este dispositivo */ }
  reconciliado = true; if ((S.ts || 0) > 0) programarSync();
}
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden' && GEN) enviarSync(true); });

async function entrarConEnlace() {
  const nombre = ($('#b-n').value || '').trim().replace(/\s+/g, ' ');
  const d = parseInt($('#b-d').value, 10), m = parseInt($('#b-m').value, 10), y = parseInt($('#b-y').value, 10);
  const err = (t, foco) => { $('#b-err').textContent = t; if (foco) $(foco).focus(); };
  if (nombre.length < 2) return err('Escribe tu nombre completo.', '#b-n');
  if (!(d >= 1 && d <= 31)) return err('Escribe el día en que naciste, del 1 al 31.', '#b-d');
  if (!(m >= 1 && m <= 12)) return err('Elige el mes en que naciste.', '#b-m');
  if (!(y >= 1900 && y <= new Date().getFullYear())) return err('Escribe tu año de nacimiento con cuatro números, por ejemplo 1965.', '#b-y');
  err('');
  const btn = $('#b-go'); if (btn) { btn.disabled = true; btn.dataset.txt = btn.innerHTML; btn.textContent = 'Abriendo tu planificador…'; }
  let r;
  try { r = await api('/api/verify', { method: 'POST', body: JSON.stringify({ t: TOKEN, nombre, d, m, y }) }); } catch (e) { r = { ok: false, j: { error: 'red' } }; }
  if (btn) { btn.disabled = false; btn.innerHTML = btn.dataset.txt || 'Entrar'; }
  if (!r.ok) {
    let t = MSG_ACCESO[r.j.error] || MSG_ACCESO.red;
    if (r.j.error === 'datos' && typeof r.j.quedan === 'number' && r.j.quedan <= 3) t += ` Te quedan ${r.j.quedan} intentos.`;
    return err(t);
  }
  S.sesion = { llave: r.j.llave };
  S.profile = r.j.perfil; avisoAcceso = '';
  const st = r.j.estado && r.j.estado.state, ts = r.j.estado && r.j.estado.ts ? r.j.estado.ts : 0;
  if (st && ts > (S.ts || 0)) { S.a = st.a || {}; S.v = st.v || {}; S.rem = Array.isArray(st.rem) ? st.rem : []; S.ts = ts; if (st.ini) S.profile.ini = st.ini; if (typeof st.apodo === 'string' && st.apodo) S.apodo = st.apodo; }
  reconciliado = true;
  const primera = !S.v.tuyo;
  calcPerfil(S.profile); persist(); id_calendario_init = true;
  const destino = primera ? 'tuyo' : 'inicio';
  if (location.hash === '#' + destino) route(); else location.hash = destino;
}

function crearPerfil() {
  if (GEN) { entrarConEnlace(); return; }
  const nombre = ($('#b-n').value || '').trim().replace(/\s+/g, ' ');
  const d = parseInt($('#b-d').value, 10), m = parseInt($('#b-m').value, 10), y = parseInt($('#b-y').value, 10);
  const err = (t, foco) => { $('#b-err').textContent = t; if (foco) $(foco).focus(); };
  if (nombre.length < 2) return err('Escribe tu nombre completo.', '#b-n');
  if (!(d >= 1 && d <= 31)) return err('Escribe el día en que naciste, del 1 al 31.', '#b-d');
  if (!(m >= 1 && m <= 12)) return err('Elige el mes en que naciste.', '#b-m');
  if (!(y >= 1900 && y <= new Date().getFullYear())) return err('Escribe tu año de nacimiento con cuatro números, por ejemplo 1965.', '#b-y');
  const f = new Date(y, m - 1, d);
  if (f.getFullYear() !== y || f.getMonth() !== m - 1 || f.getDate() !== d) return err('Esa fecha no existe. Revisa el día y el mes.', '#b-d');
  if (S.profile) return;   // nombre y fecha ya registrados: no se pueden cambiar
  pendienteDatos = { nombre, d, m, y, ini: parseInt($('#b-i') ? $('#b-i').value : '1', 10) || 1 };
  openSheet('Confirma tus datos', `<div class="stack">
    <p style="margin:0">Revisa con calma. Tu nombre y tu fecha de nacimiento se registran <b>una sola vez</b> y después <b>ya no se pueden cambiar</b>, porque de ellos salen tus números.</p>
    <section class="card"><div class="calc cerrado"><b>Nombre completo</b><span>${esc(nombre)}</span></div><div class="calc cerrado"><b>Fecha de nacimiento</b><span>${d} de ${MESES[m - 1]} de ${y}</span></div></section>
    <button type="button" class="btn xl block" data-act="crear-ok">Sí, son correctos${ico('right')}</button>
    <button type="button" class="btn ghost block" data-act="cerrar">Corregir</button>
  </div>`);
}
let pendienteDatos = null;
function confirmarPerfil() {
  if (!pendienteDatos || S.profile) { closeSheet(); return; }
  S.profile = pendienteDatos; pendienteDatos = null;
  calcPerfil(S.profile); persist(); id_calendario_init = true;
  closeSheet();
  if (location.hash === '#tuyo') route(); else location.hash = 'tuyo';
}

/* ---------- Eventos de la página ---------- */
document.addEventListener('click', async (e) => {
  const t = e.target.closest('button, a, [data-day]');
  if (!t) { if (e.target.id === 'back') closeSheet(); return; }

  if (t.dataset.seg) {
    S.a[t.dataset.seg] = t.dataset.val;
    $$(`[data-seg="${t.dataset.seg}"]`).forEach((b) => b.setAttribute('aria-pressed', String(b === t)));
    persist(); refreshLive(); programarMarco(); return;
  }
  if (t.dataset.cal) {
    const ev = eventos().find((x) => x.key === t.dataset.cal);
    if (!ev) { toast('Primero elige la fecha en el campo de al lado.'); return; }
    sheetCalendario([ev]); return;
  }
  if (t.dataset.calhoja) {
    const cl = clavesHoja(t.dataset.calhoja), evs = eventos().filter((x) => cl.includes(x.key));
    if (!evs.length) { toast('Primero elige las fechas en esta hoja y aparecerán aquí.'); return; }
    sheetCalendario(evs); return;
  }
  if (t.dataset.day) { calEstado.sel = calEstado.sel === t.dataset.day ? null : t.dataset.day; show('calendario', true); return; }
  if (t.dataset.mes) { calEstado.m = Number(t.dataset.mes); calEstado.sel = null; calEstado.v = 'mes'; show('calendario', true); return; }
  if (t.dataset.vista) { calEstado.v = t.dataset.vista; calEstado.sel = null; show('calendario', true); return; }
  if (t.dataset.mnav) { calEstado.m = Math.min(12, Math.max(1, calEstado.m + Number(t.dataset.mnav))); calEstado.sel = null; show('calendario', true); return; }
  if (t.dataset.delrem) { S.rem = S.rem.filter((r) => r.id !== t.dataset.delrem); persist(); show('calendario', true); return; }

  switch (t.dataset.act) {
    case 'indice': openSheet('Índice', '<div id="idx-sheet"></div>', true); renderIndex($('#idx-sheet')); break;
    case 'llevar': sheetLlevar(); break;
    case 'app': sheetApp(); break;
    case 'descargas': sheetDescargas(); break;
    case 'mas': openSheet('Más', `<div class="stack mas">
      <a class="mas-i" href="#bienvenida">${ico('book')}<span><b>Cómo se usa</b><small>Una guía de un minuto</small></span></a>
      <button type="button" class="mas-i" data-act="llevar">${ico('down')}<span><b>Llévalo contigo</b><small>En PDF o como una app en tu celular</small></span></button>
      <a class="mas-i" href="#hoja-maestra">${ico('star')}<span><b>Mi Hoja Maestra</b><small>Tu meta, tu ruta y tu plan en una página</small></span></a>
      <a class="mas-i" href="#empezar">${ico('user')}<span><b>Mis datos</b><small>Cómo quieres que te llame y tu mes de inicio</small></span></a>
      ${!GEN ? `<button type="button" class="mas-i" data-act="reiniciar">${ico('close')}<span><b>Empezar de cero</b><small>Solo en esta vista previa: borra todo y vuelve a registrarte</small></span></button>` : ''}
      ${GEN ? `<button type="button" class="mas-i" data-act="salir">${ico('lock')}<span><b>Salir de este dispositivo</b><small>Tus respuestas quedan guardadas en tu enlace</small></span></button>` : ''}
    </div>`); break;
    case 'pdf-hoja': descargarPDF(false, 0, [t.dataset.id]); break;
    case 'pdf-hoja-blanco': descargarPDF(true, 0, [t.dataset.id]); break;
    case 'pdf-lleno': descargarPDF(false); break;
    case 'pdf-blanco': descargarPDF(true); break;
    case 'instalar-ya': if (promptInstalar) { promptInstalar.prompt(); try { await promptInstalar.userChoice; } catch (e) { /* */ } promptInstalar = null; closeSheet(); } break;
    case 'copiar-enlace': {
      const url = location.origin + location.pathname + (TOKEN ? '?t=' + TOKEN : '');
      try { await navigator.clipboard.writeText(url); toast('Enlace copiado.'); } catch (e) { toast('Mantén presionado el enlace de la barra de direcciones para copiarlo.'); }
      break;
    }
    case 'cerrar-inst': S.v._inst = 1; persist(); show('inicio', true); break;
    case 'guardar-apodo': {
      const v = (($('#b-ap') || {}).value || '').trim().replace(/\s+/g, ' ');
      S.apodo = v || (PERFIL ? PERFIL.primerNombre : '');
      calcPerfil(S.profile); persist(); route(); break;
    }
    case 'sesion': sheetAviso('Sesión de Dirección y Prosperidad 2027', 'Aquí se abrirá tu enlace de WhatsApp o de agenda para reservar la sesión individual. El enlace todavía está pendiente de definir.'); break;
    case 'cerrar': closeSheet(); break;
    case 'crear': crearPerfil(); break;
    case 'crear-ok': confirmarPerfil(); break;
    case 'guardar-ini': {
      S.profile.ini = parseInt($('#b-i').value, 10) || 1;
      const ap = (($('#b-ap') || {}).value || '').trim().replace(/\s+/g, ' ');
      if (ap) S.apodo = ap;
      calcPerfil(S.profile); persist(); toast('Listo, tus datos están al día.'); location.hash = 'inicio'; break;
    }
    case 'salir': openSheet('Salir de este dispositivo', '<p>Se cerrará tu planificador en este celular o computadora. Lo que escribiste queda guardado en tu enlace. Para volver a entrar escribirás tu nombre y tu fecha de nacimiento.</p><button type="button" class="btn xl block" data-act="salir-si">Salir ahora</button>'); break;
    case 'reiniciar': openSheet('Empezar de cero', '<div class="stack"><p style="margin:0">Se borrarán el nombre, la fecha, las respuestas y los recordatorios de esta vista previa, y volverás a la pantalla de registro como si fueras una persona nueva.</p><button type="button" class="btn xl block" data-act="reiniciar-si">Sí, borrar y empezar de cero</button><button type="button" class="btn ghost block" data-act="cerrar">Cancelar</button></div>'); break;
    case 'reiniciar-si': {
      if (GEN) break;
      S.a = {}; S.v = {}; S.rem = []; S.profile = null; S.sesion = null; S.ts = 0; S.apodo = '';
      pendienteDatos = null; calcPerfil(null); writeStore(); closeSheet();
      if (location.hash === '#empezar') route(); else location.hash = 'empezar';
      break;
    }
    case 'salir-si': closeSheet(); cerrarSesionLocal(''); break;
    case 'muestra': {
      S.apodo = '';
      S.profile = { nombre: MUESTRA.nombre, d: MUESTRA.d, m: MUESTRA.m, y: MUESTRA.y };
      calcPerfil(S.profile); persist(); id_calendario_init = true;
      if (location.hash === '#tuyo') route(); else location.hash = 'tuyo';
      break;
    }
    case 'ics': {
      if (!eventosPendientes.length) break;
      const ok = await guardarArchivo(eventosPendientes.length === 1 ? 'Recordatorio-Prosperidad-2027.ics' : 'Mis-fechas-Prosperidad-2027.ics', crearICS(eventosPendientes), 'text/calendar');
      if (ok) toast('Listo. Abre el archivo y toca “Agregar”.');
      break;
    }
    case 'todas': sheetCalendario(eventos().filter((x) => x.fecha >= hoyISO())); break;
    case 'addrem': {
      const titulo = ($('#rem-t').value || '').trim(), hora = $('#rem-h').value || '';
      if (!titulo) { toast('Escribe qué quieres recordar.'); $('#rem-t').focus(); break; }
      S.rem.push({ id: Date.now().toString(36), titulo, fecha: calEstado.sel, hora });
      persist(); toast('Recordatorio agregado.'); show('calendario', true); break;
    }
    case 'traer': {
      let n = 0;
      [1, 2, 3].forEach((i) => {
        if (!has('p3_pos' + i) && has('p2_area' + i)) { S.a['p3_pos' + i] = S.a['p2_area' + i] + (has('p2_evid' + i) ? ': ' + S.a['p2_evid' + i] : ''); n++; }
      });
      if (!n) { toast('Primero elige tus áreas en el Paso 2.'); break; }
      persist(); show('p3-meta', true); break;
    }
    case 'respaldo': {
      const ok = await guardarArchivo('Mi-Planificador-Prosperidad-2027.json', JSON.stringify(Object.assign({}, S, { sesion: undefined }), null, 1), 'application/json');
      if (ok) toast('Copia guardada.');
      break;
    }
    default: break;
  }
});

let marcoTimer = null;
function programarMarco() { clearTimeout(marcoTimer); marcoTimer = setTimeout(actualizarMarco, 400); }

function alCambiar(e) {
  const t = e.target, k = t.dataset && t.dataset.k;
  if (!k) return;
  if (t.type === 'checkbox') S.a[k] = t.checked;
  else if (t.dataset.num !== undefined) S.a[k] = t.value === '' ? '' : Number(t.value);
  else S.a[k] = t.value;
  if (t.type === 'range') {
    const row = t.closest('.slider-row'); if (row) row.classList.remove('untouched');
    const o = $('#o-' + k); if (o) o.textContent = t.value;
  }
  if (t.tagName === 'TEXTAREA') grow(t);
  const mC = /^m(\d+)_c(\d)$/.exec(k);
  if (mC) { const wk = t.closest('.wk'); if (wk) wk.classList.toggle('done', t.checked); }
  const mA = /^p2_area(\d)$/.exec(k);
  if (mA && !has('p2_hoy' + mA[1])) { const h = $('#f-p2_hoy' + mA[1]); if (h) h.value = hoyDeArea(mA[1]); }
  persist(); refreshLive(); programarMarco();
}
document.addEventListener('input', alCambiar);
document.addEventListener('change', (e) => {
  alCambiar(e);
  if (e.target.id === 'restaurar' && e.target.files && e.target.files[0]) {
    const lector = new FileReader();
    lector.onload = () => {
      try { mergeState(JSON.parse(lector.result)); writeStore(); closeSheet(); show(cur, true); toast('Copia restaurada.'); } catch (err) { toast('Ese archivo no es una copia del planificador.'); }
    };
    lector.readAsText(e.target.files[0]);
  }
});
// Un toque sobre el control deslizante también cuenta como calificación (por si quiere dejar el 5).
document.addEventListener('pointerup', (e) => {
  const t = e.target;
  if (t && t.type === 'range' && t.dataset.k && !has(t.dataset.k)) alCambiar({ target: t });
});
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') closeSheet();
  if (e.key === 'Enter' && e.target && /^b-[ndmy]$/.test(e.target.id)) { e.preventDefault(); crearPerfil(); }
});
window.addEventListener('hashchange', route);

/* ---------- Arranque ---------- */
function start(data) {
  if (PDF_OK) setTimeout(pdfPreparar, 2000);
  const guardado = readStore();
  if (guardado) mergeState(guardado);
  if (data && data.state) mergeState(data.state);
  if (GEN && !S.sesion) S.profile = null;
  if (S.profile) calcPerfil(S.profile);
  $('#bar').innerHTML = `
    <a class="btn-nav" href="#inicio" data-nav="inicio">${ico('home')}Inicio</a>
    <button type="button" data-act="indice">${ico('list')}Hojas</button>
    <a class="btn-nav" href="#calendario" data-nav="calendario">${ico('cal')}Calendario</a>
    <button type="button" data-act="llevar">${ico('down')}Llévalo</button>
    <button type="button" data-act="mas">${ico('dots')}Más</button>`;
  if (GEN && TOKEN) { const mf = document.createElement('link'); mf.rel = 'manifest'; mf.href = '/api/manifest?t=' + encodeURIComponent(TOKEN); document.head.appendChild(mf); }
  route();
  if (GEN) reconciliar();
}
(function () {
  const hot = window.claude && window.claude.hot;
  if (hot && hot.snapshot) hot.snapshot(() => ({ state: S }));
  if (hot && hot.ready) hot.ready((d) => start(d || {})); else start((hot && hot.data) || {});
})();
