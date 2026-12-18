// Utilidades de interfaz: estado, guardado, campos, iconos y dibujos. Sin dependencias.
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

/* ---------- Estado y guardado ---------- */
const PPP = window.PPP || { modo: 'demo' };
const GEN = PPP.modo === 'enlace';
const TOKEN = GEN ? (new URLSearchParams(location.search).get('t') || '').trim() : '';
const STORE_KEY = 'ppp2027.v2' + (GEN ? '.' + TOKEN : '');
let S = { a: {}, v: {}, rem: [], profile: null, sesion: null, ts: 0, apodo: '' };
let storageOk = true;
let avisoAcceso = '';
let saveTimer = null;

function readStore() {
  try { const r = localStorage.getItem(STORE_KEY); return r ? JSON.parse(r) : null; } catch (e) { storageOk = false; return null; }
}
function writeStore() {
  try { localStorage.setItem(STORE_KEY, JSON.stringify(S)); } catch (e) { storageOk = false; }
}
function persist(quiet) {
  clearTimeout(saveTimer);
  if (!quiet) S.ts = Date.now();
  saveTimer = setTimeout(() => {
    writeStore();
    if (GEN && typeof programarSync === 'function') programarSync();
    const el = $('#saved');
    if (el && !quiet) {
      el.textContent = GEN ? 'Guardado en tu planificador ✓' : (storageOk ? 'Guardado en este dispositivo ✓' : 'Se guarda mientras esta página siga abierta');
      el.classList.add('on');
      clearTimeout(persist.t);
      persist.t = setTimeout(() => el.classList.remove('on'), 2200);
    }
  }, 350);
}
function mergeState(o) {
  if (!o || typeof o !== 'object') return;
  if (o.profile && o.profile.nombre) S.profile = o.profile;
  if (o.sesion && o.sesion.llave) S.sesion = o.sesion;
  if (o.ts && o.ts > (S.ts || 0)) S.ts = o.ts;
  if (typeof o.apodo === 'string' && o.apodo) S.apodo = o.apodo;
  S.a = Object.assign({}, S.a, o.a || {});
  S.v = Object.assign({}, S.v, o.v || {});
  if (Array.isArray(o.rem) && o.rem.length) {
    const ids = new Set(S.rem.map((r) => r.id));
    o.rem.forEach((r) => { if (!ids.has(r.id)) S.rem.push(r); });
  }
}

const val = (k, def) => (S.a[k] !== undefined ? S.a[k] : (typeof def === 'function' ? def() : (def == null ? '' : def)));
const has = (k) => { const v = S.a[k]; return v !== undefined && v !== '' && v !== false && v !== null; };

/* ---------- Iconos (trazo, sin emoji) ---------- */
const ICON = {
  home: 'M3 11l9-8 9 8M5 10v10h5v-6h4v6h5V10',
  list: 'M8 6h13M8 12h13M8 18h13M3.5 6h.01M3.5 12h.01M3.5 18h.01',
  cal: 'M7 3v4M17 3v4M4 9h16M5 5h14a1 1 0 011 1v13a1 1 0 01-1 1H5a1 1 0 01-1-1V6a1 1 0 011-1z',
  star: 'M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z',
  bell: 'M6 17v-6a6 6 0 1112 0v6l2 2H4zM10 21h4',
  check: 'M5 12.5l4.5 4.5L19 7.5',
  left: 'M15 5l-7 7 7 7',
  right: 'M9 5l7 7-7 7',
  plus: 'M12 5v14M5 12h14',
  phone: 'M8 3h8a1 1 0 011 1v16a1 1 0 01-1 1H8a1 1 0 01-1-1V4a1 1 0 011-1zM11 18h2',
  down: 'M12 4v11M7 11l5 5 5-5M5 20h14',
  close: 'M6 6l12 12M18 6L6 18',
  flag: 'M5 21V4M5 4h11l-2 4 2 4H5',
  dots: 'M5 12h.01M12 12h.01M19 12h.01',
  user: 'M12 12a4 4 0 100-8 4 4 0 000 8zM4 21a8 8 0 0116 0',
  lock: 'M6 11h12v9H6zM8.5 11V8a3.5 3.5 0 017 0v3',
  grid: 'M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z',
  book: 'M5 4h11a3 3 0 013 3v13H8a3 3 0 01-3-3zM5 17a3 3 0 013-3h11',
  share: 'M12 15V3M8 7l4-4 4 4M7 11H6a1 1 0 00-1 1v8a1 1 0 001 1h12a1 1 0 001-1v-8a1 1 0 00-1-1h-1',
  plusbox: 'M5 4h14a1 1 0 011 1v14a1 1 0 01-1 1H5a1 1 0 01-1-1V5a1 1 0 011-1zM12 8v8M8 12h8',
  dotsv: 'M12 5h.01M12 12h.01M12 19h.01'
};
const ico = (n, w = 1.9) => `<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${ICON[n]}"/></svg>`;

/* ---------- Marcas: corazón de Tere y estrella de "hecho para ti" ---------- */
const HEART = 'M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z';
const SPARK = 'M12 2l2.2 7.8L22 12l-7.8 2.2L12 22l-2.2-7.8L2 12l7.8-2.2z';
const heart = (w = 22) => `<svg viewBox="0 0 24 24" width="${w}" height="${w}" fill="currentColor" aria-hidden="true"><path d="${HEART}"/></svg>`;
const spark = (cls = 'spk') => `<svg class="${cls}" viewBox="0 0 24 24" aria-hidden="true"><path d="${SPARK}"/></svg>`;
// Ya no se marca qué es personal y qué es igual para todas: estas funciones se dejan vacías a propósito.
const persTag = () => '';
const persDot = () => '';
const muestraTag = () => '';

// Nota de Tere: guía amorosa en rosa. {n} se cambia por el nombre de quien llena el planificador.
const TERE_AV = '<svg viewBox="0 0 64 64" aria-hidden="true"><circle cx="32" cy="32" r="32" fill="#eadff6"/><path d="M17 34c-3-18 6-26 15-26s18 8 15 26c0 8-3 13-6 15H23c-3-2-6-7-6-15z" fill="#4a2f2a"/><path d="M9 64c2-13 12-19 23-19s21 6 23 19z" fill="#7a5ba6"/><path d="M26 42h12v8c-3 3-9 3-12 0z" fill="#efc3a0"/><ellipse cx="32" cy="30" rx="11" ry="12.5" fill="#f5d3b4"/><path d="M20.5 29c1-9 7-13 13-13 6 0 10 5 10.500 13-3-5-7-8-12-8-4 0-8 3-11.500 8z" fill="#4a2f2a"/><circle cx="27.500" cy="31" r="1.200" fill="#3a2420"/><circle cx="36.500" cy="31" r="1.200" fill="#3a2420"/><path d="M28 36.500c2.500 2.600 5.500 2.600 8 0" fill="none" stroke="#b0584a" stroke-width="1.500" stroke-linecap="round"/><circle cx="24.500" cy="35" r="2.200" fill="#f0a9a0" opacity=".5"/><circle cx="39.500" cy="35" r="2.200" fill="#f0a9a0" opacity=".5"/><path d="M32 56.500c-3-2.200-4.500-3.600-4.500-5.200 0-1.300 1-2.100 2.200-2.100.9 0 1.700.5 2.300 1.300.6-.8 1.400-1.300 2.300-1.300 1.200 0 2.200.8 2.200 2.100 0 1.600-1.500 3-4.500 5.200z" fill="#f1dfae"/></svg>';
function tere(texto, o = {}) {
  const nombre = (typeof PERFIL !== 'undefined' && PERFIL) ? PERFIL.nombre : '';
  // Si existe assets/tere.jpg se usa su foto; si no, la ilustración.
  const ps = (Array.isArray(texto) ? texto : [texto]).map((t) => `<p>${String(t).replace(/\{n\}/g, esc(nombre))}</p>`).join('');
  return `<aside class="tere${o.mini ? ' mini' : ''}${o.big ? ' big' : ''}" aria-label="Guía de Tere"><span class="av">${TERE_AV}<img src="assets/tere.jpg" alt="" onerror="this.remove()"></span><div class="tx"><span class="lbl">Tere te guía</span>${ps}${o.firma ? '<p class="firma">— Tere</p>' : ''}</div></aside>`;
}

/* ---------- Dibujos de marca ---------- */
// Marca: si existe assets/logo.png se muestra el logo de Tere; mientras tanto, su nombre en tipografía.
function marca(o = {}) {
  const sub = o.sub === undefined ? 'Prosperidad 2027' : o.sub;
  const cls = 'marca' + (o.grande ? ' grande' : '') + (o.claro ? ' claro' : '');
  return `<span class="${cls}"><span class="mono" aria-hidden="true">T</span><img class="lg" src="assets/${o.claro ? 'logo-dorado' : 'logo'}.png" alt="Tere Becerra Huerta" onload="this.parentNode.classList.add('conlogo')" onerror="this.remove()"><img class="mk" src="assets/monograma.png" alt="" aria-hidden="true"><span class="wm"><b>Tere Becerra Huerta</b>${sub ? `<i>${sub}</i>` : ''}</span></span>`;
}
function flor(cls = 'flor', stroke = '#b89146') {
  const R = 36, pts = [[0, 0]];
  for (let i = 0; i < 6; i++) pts.push([+(Math.cos(i * Math.PI / 3) * R).toFixed(2), +(Math.sin(i * Math.PI / 3) * R).toFixed(2)]);
  const c = pts.map((p) => `<circle cx="${p[0]}" cy="${p[1]}" r="${R}"/>`).join('');
  return `<svg class="${cls}" viewBox="-90 -90 180 180" fill="none" stroke="${stroke}" stroke-width="1.1" aria-hidden="true">${c}<circle r="${R * 2}" stroke-opacity=".6"/></svg>`;
}
function ring(pct, size = 60) {
  const r = 24, c = 2 * Math.PI * r, p = Math.max(0, Math.min(1, pct));
  return `<svg width="${size}" height="${size}" viewBox="0 0 60 60" aria-hidden="true"><circle cx="30" cy="30" r="${r}" fill="none" stroke="#e7dcc4" stroke-width="7"/><circle cx="30" cy="30" r="${r}" fill="none" stroke="#6e806a" stroke-width="7" stroke-linecap="round" stroke-dasharray="${(c * p).toFixed(1)} ${c.toFixed(1)}" transform="rotate(-90 30 30)"/><text x="30" y="35" text-anchor="middle" font-family="Bodoni Moda,Georgia,serif" font-weight="700" font-size="15" fill="#5b3b73">${Math.round(p * 100)}%</text></svg>`;
}

/* ---------- Campos que se escriben ---------- */
const fText = (k, o = {}) => `<input class="line" type="text" id="f-${k}" data-k="${k}" value="${esc(val(k, o.def))}" placeholder="${esc(o.ph || '')}" autocomplete="off" enterkeyhint="done">`;
const fArea = (k, o = {}) => `<textarea class="line" rows="${o.rows || 2}" id="f-${k}" data-k="${k}" placeholder="${esc(o.ph || '')}">${esc(val(k, o.def))}</textarea>`;
const fDate = (k, o = {}) => `<input class="line date" type="date" id="f-${k}" data-k="${k}" value="${esc(val(k))}" min="${o.min || '2027-01-01'}" max="${o.max || '2027-12-31'}">`;
const fNum = (k, o = {}) => `<input class="line num" type="number" inputmode="numeric" id="f-${k}" data-k="${k}" data-num="1" min="${o.min == null ? 0 : o.min}" max="${o.max == null ? 10 : o.max}" value="${esc(val(k, o.def))}" placeholder="${esc(o.ph || '—')}">`;
function fSel(k, opciones, o = {}) {
  const cur = val(k, o.def);
  return `<select class="line" id="f-${k}" data-k="${k}"><option value="">${esc(o.ph || 'Elige una opción')}</option>${opciones.map((x, i) => {
    const v = Array.isArray(x) ? x[0] : x; const t = Array.isArray(x) ? x[1] : x;
    return `<option value="${esc(v)}"${String(cur) === String(v) ? ' selected' : ''}>${esc(t)}</option>`;
  }).join('')}</select>`;
}
function fSeg(k, opciones) {
  const cur = String(val(k));
  return `<div class="seg" role="group" aria-label="${esc(k)}">${opciones.map((x) => {
    const v = Array.isArray(x) ? x[0] : x; const t = Array.isArray(x) ? x[1] : x;
    return `<button type="button" data-seg="${k}" data-val="${esc(v)}" aria-pressed="${cur === String(v)}">${esc(t)}</button>`;
  }).join('')}</div>`;
}
const fCheck = (k, texto) => `<label class="chk"><input type="checkbox" data-k="${k}" id="f-${k}"${S.a[k] ? ' checked' : ''}><span class="box">${ico('check', 3)}</span><span class="t">${esc(texto)}</span></label>`;
const fld = (label, inner, hint) => `<div class="fld"><label class="lab" for="${(inner.match(/id="([^"]+)"/) || [])[1] || ''}">${label}</label>${inner}${hint ? `<span class="hint">${hint}</span>` : ''}</div>`;
const calBtn = (key, texto) => `<button type="button" class="btn ghost sm cal" data-cal="${key}">${ico('bell')}${texto || 'Agregar a mi calendario'}</button>`;

function grow(t) {
  t.style.height = 'auto';
  t.style.height = Math.max(t.scrollHeight, 84) + 'px';
}

/* ---------- Fechas ---------- */
function fechaLarga(f, hora) {
  const [y, m, d] = f.split('-').map(Number);
  const t = new Date(y, m - 1, d).toLocaleDateString('es-MX', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
  return t.charAt(0).toUpperCase() + t.slice(1) + (hora ? ' · ' + hora : '');
}
const hoyISO = () => { const t = new Date(); return t.getFullYear() + '-' + String(t.getMonth() + 1).padStart(2, '0') + '-' + String(t.getDate()).padStart(2, '0'); };
const ultimoDia = (m) => new Date(2027, m, 0).getDate();
const pad2 = (n) => String(n).padStart(2, '0');
