const crypto = require('crypto');
const { cmd } = require('./_redis');

const P = 'pp27:';
const PARTICULAS = new Set(['de', 'del', 'la', 'las', 'los', 'y', 'e']);
const MAX_FALLOS = 8;       // intentos equivocados por enlace
const VENTANA_FALLOS = 3600; // segundos que dura el bloqueo

function secreto() { return process.env.SESSION_SECRET || process.env.ADMIN_KEY || ''; }
const normaliza = (s) => String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-zñ]+/g, ' ').trim();
// El nombre se compara sin acentos, sin mayúsculas, sin "de/la/del" y sin importar el orden de las palabras.
function claveNombre(n) { return normaliza(n).split(' ').filter((w) => w && !PARTICULAS.has(w)).sort().join(' '); }
function hashDatos(nombre, d, m, y) { return crypto.createHash('sha256').update(`${claveNombre(nombre)}|${Number(d)}|${Number(m)}|${Number(y)}`).digest('hex'); }
function llaveDe(token, hash) { return crypto.createHmac('sha256', secreto()).update(token + ':' + hash).digest('base64url'); }
function iguales(a, b) {
  const x = Buffer.from(String(a)), y = Buffer.from(String(b));
  return x.length === y.length && crypto.timingSafeEqual(x, y);
}
const tokenValido = (t) => typeof t === 'string' && /^[A-Za-z0-9_-]{16,40}$/.test(t);
function nuevoToken() { return crypto.randomBytes(16).toString('base64url'); }

function validaDatos(b) {
  const nombre = String(b.nombre || '').trim().replace(/\s+/g, ' ');
  const d = parseInt(b.d, 10), m = parseInt(b.m, 10), y = parseInt(b.y, 10);
  if (nombre.length < 2 || nombre.length > 120) return { error: 'Escribe el nombre completo.' };
  if (!(d >= 1 && d <= 31) || !(m >= 1 && m <= 12) || !(y >= 1900 && y <= new Date().getFullYear())) return { error: 'La fecha de nacimiento no es válida.' };
  const f = new Date(y, m - 1, d);
  if (f.getFullYear() !== y || f.getMonth() !== m - 1 || f.getDate() !== d) return { error: 'Esa fecha no existe. Revisa el día y el mes.' };
  const ini = Math.min(10, Math.max(1, parseInt(b.ini, 10) || 1));
  const apodo = String(b.apodo || '').trim().replace(/\s+/g, ' ').slice(0, 40);
  return { nombre, d, m, y, ini, apodo };
}

function responde(res, code, obj) {
  res.statusCode = code;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Cache-Control', 'no-store');
  res.end(JSON.stringify(obj));
}
async function cuerpo(req) {
  if (req.body && typeof req.body === 'object') return req.body;
  if (typeof req.body === 'string') { try { return JSON.parse(req.body); } catch (e) { return {}; } }
  const trozos = []; let n = 0;
  for await (const t of req) { n += t.length; if (n > 600000) break; trozos.push(t); }
  try { return JSON.parse(Buffer.concat(trozos).toString('utf8') || '{}'); } catch (e) { return {}; }
}
const ip = (req) => String((req.headers['x-forwarded-for'] || req.socket.remoteAddress || '?')).split(',')[0].trim();

async function leerEnlace(t) { const r = await cmd('GET', P + 'link:' + t); return r ? JSON.parse(r) : null; }
async function guardarEnlace(t, rec) { await cmd('SET', P + 'link:' + t, JSON.stringify(rec)); }
async function fallos(t) { const n = await cmd('GET', P + 'fail:' + t); return Number(n) || 0; }

module.exports = { P, MAX_FALLOS, VENTANA_FALLOS, secreto, claveNombre, hashDatos, llaveDe, iguales, tokenValido, nuevoToken, validaDatos, responde, cuerpo, ip, leerEnlace, guardarEnlace, fallos };
