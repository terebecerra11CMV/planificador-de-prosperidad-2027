// Cliente mínimo de Upstash Redis (REST). Funciona con las variables que crea la integración de Upstash en Vercel.
// Con PP_MOCK=1 usa una memoria local, solo para pruebas en la computadora.
const URL_ = process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL || '';
const TOKEN_ = process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN || '';

const mem = new Map(); const memExp = new Map(); const memZ = new Map();
function vivo(k) { const e = memExp.get(k); if (e && e < Date.now()) { mem.delete(k); memExp.delete(k); return false; } return mem.has(k); }
async function mock(args) {
  const [c, k, ...r] = args; const C = String(c).toUpperCase();
  switch (C) {
    case 'GET': return vivo(k) ? mem.get(k) : null;
    case 'SET': mem.set(k, String(r[0])); memExp.delete(k); return 'OK';
    case 'DEL': { let n = 0; [k, ...r].forEach((x) => { if (mem.delete(x)) n++; memExp.delete(x); }); return n; }
    case 'EXISTS': return vivo(k) ? 1 : 0;
    case 'INCR': { const v = vivo(k) ? Number(mem.get(k)) + 1 : 1; mem.set(k, String(v)); return v; }
    case 'EXPIRE': memExp.set(k, Date.now() + Number(r[0]) * 1000); return 1;
    case 'TTL': return memExp.has(k) ? Math.max(0, Math.ceil((memExp.get(k) - Date.now()) / 1000)) : -1;
    case 'ZADD': { const z = memZ.get(k) || new Map(); z.set(String(r[1]), Number(r[0])); memZ.set(k, z); return 1; }
    case 'ZREM': { const z = memZ.get(k); return z && z.delete(String(r[0])) ? 1 : 0; }
    case 'ZREVRANGE': { const z = memZ.get(k) || new Map(); return [...z.entries()].sort((a, b) => b[1] - a[1]).map((x) => x[0]); }
    case 'MGET': return [k, ...r].map((x) => (vivo(x) ? mem.get(x) : null));
    default: throw new Error('Comando no soportado en pruebas: ' + C);
  }
}

function configurado() { return !!process.env.PP_MOCK || !!(URL_ && TOKEN_); }
async function cmd(...args) {
  if (process.env.PP_MOCK) return mock(args);
  if (!URL_ || !TOKEN_) { const e = new Error('Falta conectar la base de datos (Upstash Redis).'); e.code = 'config'; throw e; }
  const r = await fetch(URL_, { method: 'POST', headers: { Authorization: 'Bearer ' + TOKEN_, 'Content-Type': 'application/json' }, body: JSON.stringify(args) });
  const j = await r.json();
  if (j.error) throw new Error(j.error);
  return j.result;
}
module.exports = { cmd, configurado };
