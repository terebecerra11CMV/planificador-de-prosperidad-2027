// PDF del planificador. Se arma en pantalla, una hoja por página tamaño carta A4, y se guarda con la ventana de
// impresión del navegador ("Guardar como PDF"). Dos versiones: con lo que la persona ha escrito, o en blanco para llenar a mano.
let PDF_BLANCO = false;
const PDF_HOJAS = ['p1-mapa', 'p1-universal', 'p1-personal', 'p1-talentos', 'p2-rueda', 'p2-vision', 'p3-meta', 'p3-ruta', 'p4-plan', 'hoja-maestra', 'p5-meses']
  .concat(Array.from({ length: 12 }, (_, i) => 'mes-' + (i + 1)), ['revision', 'cierre']);
const PDF_UTIL = 1000;   // alto útil de una página, en píxeles de 96 por pulgada
const PDF_GAP = 18;      // separación entre bloques

function pdfRefrescar(raiz) {
  $$('[data-live]', raiz).forEach((el) => {
    const f = LIVE[el.dataset.live];
    if (!f) return;
    const r = f(el);
    if (typeof r === 'string') el.innerHTML = r;
  });
}

// Quita lo que solo sirve en pantalla y convierte cada campo en un espacio para escribir (con lo escrito, o vacío).
function pdfLimpiar(art, blanco) {
  ['.crumb', '.pager', '.quick', '.stepdots', '.tere-slot', '.tere', '.src', '.legal', '[data-live="rhint"]', '[data-live="tally"]', 'button.cal', '[data-cal]', '[data-calhoja]', '.hoja-acc', '[data-act]', 'a.btn']
    .forEach((q) => $$(q, art).forEach((n) => n.remove()));
  // Rueda: los controles deslizantes se vuelven una escala del 1 al 10
  $$('.slider-row', art).forEach((row) => {
    const r = $('input[type=range]', row), o = $('output', row);
    if (!r) return;
    const k = r.dataset.k, v = (!blanco && has(k)) ? Number(S.a[k]) : 0;
    const esc10 = document.createElement('div');
    esc10.className = 'sc10';
    esc10.innerHTML = Array.from({ length: 10 }, (_, i) => `<i${v === i + 1 ? ' class="on"' : ''}>${i + 1}</i>`).join('');
    r.replaceWith(esc10);
    if (o) o.remove();
    row.classList.remove('untouched');
  });
  $$('input.line, textarea.line, select.line', art).forEach((el) => {
    let t = '', cls = 'pf', filas = 1;
    if (el.tagName === 'SELECT') { const op = el.options[el.selectedIndex]; t = (!blanco && op && op.value) ? op.textContent : ''; }
    else if (el.type === 'date') { t = (!blanco && el.value) ? fechaLarga(el.value) : ''; cls += ' date'; }
    else if (el.type === 'number') { t = blanco ? '' : el.value; cls += ' num'; }
    else { t = blanco ? '' : el.value; }
    if (el.tagName === 'TEXTAREA') { filas = Number(el.getAttribute('rows')) || 2; cls += ' multi'; }
    const d = document.createElement('div');
    d.className = cls + (t ? '' : ' vacio');
    d.style.setProperty('--filas', filas);
    d.textContent = t;
    el.replaceWith(d);
  });
  $$('.fld .hint', art).forEach((h) => { if (/Se trae de/.test(h.textContent)) h.remove(); });
  $$('.card', art).forEach((c) => { if (/Mi planificador en PDF/.test(c.textContent)) c.remove(); });
}

// Dibuja una hoja con el estado de la persona (o en blanco) y devuelve el artículo ya limpio.
function pdfNodoHoja(id, blanco) {
  const aS = S.a, rS = S.rem;
  if (blanco) { S.a = {}; S.rem = []; }
  PDF_BLANCO = blanco;
  try {
    const f = id.startsWith('mes-') ? R.mes : R[id];
    const caja = document.createElement('div');
    caja.innerHTML = f(id);
    const art = caja.firstElementChild;
    pdfRefrescar(art);
    pdfLimpiar(art, blanco);
    return art;
  } finally { S.a = aS; S.rem = rS; PDF_BLANCO = false; }
}

function pdfPagina(raiz, titulo, cont) {
  const pg = document.createElement('section');
  pg.className = 'pdfpg';
  pg.innerHTML = `<div class="pdfbody">${cont ? `<p class="pdfcont">${esc(titulo)} · continuación</p>` : ''}</div><footer class="pdffoot"><span><img src="assets/monograma-oscuro.png" alt="">${esc(PERFIL.completo)} · Planificador Numerológico de Prosperidad 2027</span><b></b></footer>`;
  raiz.appendChild(pg);
  return pg;
}

// Reparte los bloques de una hoja en una o varias páginas, sin cortar ninguna tarjeta por la mitad.
function pdfPaginar(art, titulo, raiz, stage) {
  const bloques = [];
  Array.from(art.children).forEach((k) => {
    if (k.classList.contains('stack')) Array.from(k.children).forEach((c) => bloques.push(c));
    else bloques.push(k);
  });
  // Un título de sección siempre va junto al bloque que le sigue
  const unidades = [];
  for (let i = 0; i < bloques.length; i++) {
    const b = bloques[i];
    if (/^H[1-3]$/.test(b.tagName) && b.classList.contains('sec-t') && bloques[i + 1]) { unidades.push([b, bloques[i + 1]]); i++; } else unidades.push([b]);
  }
  const forzar = unidades.map((u) => u[0].classList && u[0].classList.contains('wk') && /-1$/.test(u[0].dataset.wk || '') && /^mes-/.test(art.dataset.hoja || ''));
  const base = stage.firstElementChild;           // .pdfbody de medición
  const envoltorios = unidades.map((u) => {
    const w = document.createElement('div');
    w.className = 'hoja pdu';
    w.setAttribute('style', art.getAttribute('style') || '');
    u.forEach((e) => w.appendChild(e));
    base.appendChild(w);
    return w;
  });
  // Se prueba con varios tamaños y se elige el más grande que use menos páginas
  const medir = (z) => envoltorios.map((w) => { w.style.zoom = z === 1 ? '' : z; return w.getBoundingClientRect().height; });
  const reparte = (alto) => { let n = 1, u = 0; alto.forEach((h, i) => { h = Math.min(h, PDF_UTIL - 40); if (u > 0 && (forzar[i] || u + h > PDF_UTIL)) { n++; u = 40; } u += h + PDF_GAP; }); return { n, ultimo: u }; };
  let mejor = 1, nMejor = Infinity, ultimoMejor = 0;
  [1, .94, .89, .86, .82].forEach((z) => {
    const r = reparte(medir(z));
    // Con la letra más chica (.82) solo se acepta si con eso se evita una página casi vacía al final
    if (z === .82 && ultimoMejor > 190) return;
    if (r.n < nMejor) { nMejor = r.n; mejor = z; ultimoMejor = r.ultimo; }
  });
  const alto = medir(mejor);
  let pg = pdfPagina(raiz, titulo, false), usado = 0;
  const paginas = [pg];
  envoltorios.forEach((w, i) => {
    let h = alto[i];
    if (h > PDF_UTIL - 40) { w.style.zoom = ((mejor === 1 ? 1 : mejor) * (PDF_UTIL - 40) / h).toFixed(3); h = PDF_UTIL - 40; }
    if (usado > 0 && (forzar[i] || usado + h > PDF_UTIL)) { pg = pdfPagina(raiz, titulo, true); paginas.push(pg); usado = 40; }
    $('.pdfbody', pg).appendChild(w);
    usado += h + PDF_GAP;
  });
  return paginas;
}

function pdfPortada(raiz, blanco) {
  const P = PERFIL;
  const pg = document.createElement('section');
  pg.className = 'pdfpg portada';
  const hoy = new Date().toLocaleDateString('es-MX', { day: 'numeric', month: 'long', year: 'numeric' });
  pg.innerHTML = `<div class="pdfbody pt">
      ${marca({ grande: true, sub: null })}
      <p class="pt-eyebrow">Planificador numerológico</p>
      <h1>Prosperidad <em>2027</em></h1>
      <div class="pt-line"></div>
      <p class="pt-para">Preparado para</p>
      <p class="pt-nom">${esc(P.completo)}</p>
      <p class="pt-nac">${esc(P.nacimiento)}</p>
      <div class="pt-nums">
        <div><span>Año Universal</span><b>${P.au}</b></div>
        <div><span>Año Personal</span><b>${P.ap}</b></div>
        <div><span>Talento</span><b>${esc(P.talento)}</b></div>
        <div><span>Aprendizaje</span><b>${P.aprendizaje}</b></div>
      </div>
      <p class="pt-plan">Mi plan de 90 días comienza en <b>${MESES[P.ini - 1]}</b></p>
      <p class="pt-frase">Tu fecha te orienta, pero tus pasos te transforman.</p>
      <p class="pt-tipo">${blanco ? 'Versión en blanco para llenar a mano' : 'Con mis avances al ' + esc(hoy)}</p>
      <p class="pt-legal">La numerología se presenta como una herramienta de autoconocimiento, reflexión y planeación. No sustituye asesoría médica, psicológica, legal, financiera o profesional.</p>
    </div>`;
  raiz.appendChild(pg);
  return pg;
}

function pdfFechas(raiz, stage) {
  const ev = eventos();
  if (!ev.length) return [];
  const art = document.createElement('article');
  art.setAttribute('style', '--c:var(--gold)');
  art.innerHTML = `<header class="head noribbon"><p class="eyebrow">Mi agenda 2027</p><h1>Mis fechas</h1></header><div class="stack"><section class="card">${ev.map((e) => `<div class="agenda-item"><div class="dbadge"><b>${Number(e.fecha.slice(8))}</b>${MESES3[Number(e.fecha.slice(5, 7)) - 1]}</div><div class="tx"><b>${esc(e.titulo)}</b><small>${esc(fechaLarga(e.fecha, e.hora))}</small></div></div>`).join('')}</section></div>`;
  // Si hay muchas fechas, la lista se parte por filas
  const stack = $('.stack', art), card = $('.card', stack), filas = Array.from(card.children);
  if (filas.length > 12) {
    // Se reparten las filas en tarjetas parejas para que la última página no quede con una sola fecha
    const porPagina = Math.ceil(filas.length / Math.ceil(filas.length / 26)), trozo = Math.ceil(porPagina / 2);
    stack.innerHTML = '';
    for (let i = 0; i < filas.length; i += trozo) { const c = document.createElement('section'); c.className = 'card'; filas.slice(i, i + trozo).forEach((f) => c.appendChild(f)); stack.appendChild(c); }
  }
  return pdfPaginar(art, 'Mis fechas', raiz, stage);
}

// Las hojas se miden en un marco oculto del ancho exacto de una página A4 (794 px), para que lo medido sea
// idéntico a lo que se imprime sin importar el tamaño de pantalla del celular o la computadora.
let PDF_FR = null, PDF_LISTO = false;
function pdfPreparar() {
  if (PDF_FR && PDF_FR.isConnected) return;
  PDF_LISTO = false;
  const f = document.createElement('iframe');
  f.id = 'pdfframe'; f.setAttribute('aria-hidden', 'true'); f.tabIndex = -1; f.title = '';
  f.style.cssText = 'position:absolute;left:-12000px;top:0;width:794px;height:1200px;border:0;visibility:hidden;pointer-events:none';
  document.body.appendChild(f);
  const d = f.contentDocument;
  const estilos = Array.from(document.head.querySelectorAll('link[rel=stylesheet],style')).map((n) => n.outerHTML).join('');
  d.open();
  d.write('<!doctype html><html lang="es"><head><meta charset="utf-8">' + estilos + '</head><body style="margin:0;padding:0;background:#fff"><div id="printroot" style="display:block"></div><div id="pdfstage" style="visibility:visible"><div class="pdfbody"></div></div></body></html>');
  d.close();
  PDF_FR = f;
  const listo = () => { PDF_LISTO = true; };
  const esperar = () => { try { d.fonts.ready.then(listo, listo); } catch (e) { listo(); } };
  if (d.readyState === 'complete') esperar(); else f.addEventListener('load', esperar);
  setTimeout(listo, 2500);
}

function componerPDF(blanco, ids) {
  pdfPreparar();
  const d = PDF_FR.contentDocument;
  const raiz = d.getElementById('printroot'), stage = d.getElementById('pdfstage');
  raiz.innerHTML = '';
  stage.firstElementChild.innerHTML = '';
  if (!ids) pdfPortada(raiz, blanco);
  (ids || PDF_HOJAS).forEach((id) => {
    const art = pdfNodoHoja(id, blanco);
    const titulo = id.startsWith('mes-') ? MESES[Number(id.split('-')[1]) - 1] : tituloVivo(hojaPorId(id));
    pdfPaginar(art, titulo, raiz, stage);
    stage.firstElementChild.innerHTML = '';
  });
  if (!blanco && !ids) pdfFechas(raiz, stage);
  const todas = $$('.pdfpg', raiz);
  todas.forEach((p, i) => { const n = $('.pdffoot b', p); if (n) n.textContent = i + 1; if (i === 0 && !ids) { const f = $('.pdffoot', p); if (f) f.remove(); } });
  // Se pasan las páginas ya acomodadas al documento principal, de donde se imprime
  let out = $('#printroot');
  if (!out) { out = document.createElement('div'); out.id = 'printroot'; document.body.appendChild(out); }
  out.innerHTML = raiz.innerHTML;
  return todas.length;
}

function descargarPDF(blanco, intento, ids) {
  if (!PDF_OK) { sheetAviso(ids ? 'Descargar esta hoja en PDF' : (blanco ? 'Planificador en blanco' : 'Descargar con mis avances'), ids ? 'Aquí se genera esta hoja en PDF, con tu nombre, tus números y lo que has escrito.' : 'Aquí se genera tu planificador en PDF, con tu nombre y tus números, una hoja por página.'); return; }
  pdfPreparar();
  if (!PDF_LISTO && (intento || 0) < 6) { toast('Preparando tu PDF…'); setTimeout(() => descargarPDF(blanco, (intento || 0) + 1, ids), 500); return; }
  closeSheet();
  try { componerPDF(blanco, ids); } catch (e) { toast('No se pudo preparar el PDF. Inténtalo de nuevo.'); return; }
  try { window.print(); } catch (e) { toast('Tu navegador no permite imprimir desde aquí. Ábrelo en Safari o en Chrome.'); }
}
