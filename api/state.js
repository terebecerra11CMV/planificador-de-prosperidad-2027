// Guarda y devuelve lo que la persona escribe en su planificador, para que lo vea igual en el celular y en la computadora.
const { cmd } = require('./_redis');
const U = require('./_util');
const MAX = 400000;

async function autoriza(t, k) {
  if (!U.tokenValido(t) || typeof k !== 'string' || !k) return { code: 404, error: 'noexiste' };
  const rec = await U.leerEnlace(t);
  if (!rec) return { code: 404, error: 'noexiste' };
  if (!rec.activo) return { code: 403, error: 'inactivo' };
  if (!U.iguales(k, U.llaveDe(t, rec.hash))) return { code: 401, error: 'sesion' };
  return { rec };
}
const lim = (o) => (o && typeof o === 'object' && !Array.isArray(o) ? o : {});

module.exports = async (req, res) => {
  try {
    if (req.method === 'GET') {
      const q = new URL(req.url, 'http://x').searchParams;
      const t = q.get('t'), a = await autoriza(t, q.get('k'));
      if (!a.rec) return U.responde(res, a.code, { error: a.error });
      const e = await cmd('GET', U.P + 'state:' + t);
      a.rec.ultimo = Date.now(); await U.guardarEnlace(t, a.rec);
      return U.responde(res, 200, { perfil: { nombre: a.rec.nombre, d: a.rec.d, m: a.rec.m, y: a.rec.y, ini: a.rec.ini || 1, apodoSugerido: a.rec.apodo || '' }, estado: e ? JSON.parse(e) : null });
    }
    if (req.method === 'PUT' || req.method === 'POST') {
      const b = await U.cuerpo(req), a = await autoriza(b.t, b.k);
      if (!a.rec) return U.responde(res, a.code, { error: a.error });
      const s = lim(b.state);
      const limpio = { a: lim(s.a), v: lim(s.v), rem: Array.isArray(s.rem) ? s.rem.slice(0, 500) : [], ini: Math.min(10, Math.max(1, parseInt(s.ini, 10) || 1)), apodo: String(s.apodo || '').trim().replace(/\s+/g, ' ').slice(0, 40) };
      const ts = Number(b.ts) || Date.now();
      // Gana lo más reciente: si otro dispositivo ya guardó algo más nuevo, no se sobrescribe.
      const previo = await cmd('GET', U.P + 'state:' + b.t);
      if (previo) { const pj = JSON.parse(previo); if (pj.ts > ts) return U.responde(res, 409, { error: 'viejo', estado: pj }); }
      const txt = JSON.stringify({ ts, state: limpio });
      if (txt.length > MAX) return U.responde(res, 413, { error: 'grande' });
      await cmd('SET', U.P + 'state:' + b.t, txt);
      return U.responde(res, 200, { ok: true, ts });
    }
    return U.responde(res, 405, { error: 'metodo' });
  } catch (e) {
    return U.responde(res, 500, { error: e.code === 'config' ? 'config' : 'servidor' });
  }
};
