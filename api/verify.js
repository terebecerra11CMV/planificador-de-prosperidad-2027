// Verifica nombre completo + fecha de nacimiento contra lo que Tere registró para ese enlace.
const { cmd } = require('./_redis');
const U = require('./_util');

module.exports = async (req, res) => {
  if (req.method !== 'POST') return U.responde(res, 405, { error: 'metodo' });
  try {
    const b = await U.cuerpo(req), t = b.t;
    if (!U.tokenValido(t)) return U.responde(res, 404, { error: 'noexiste' });
    const rec = await U.leerEnlace(t);
    if (!rec) return U.responde(res, 404, { error: 'noexiste' });
    if (!rec.activo) return U.responde(res, 403, { error: 'inactivo' });
    if ((await U.fallos(t)) >= U.MAX_FALLOS) return U.responde(res, 429, { error: 'bloqueado' });

    const nombre = String(b.nombre || ''), d = parseInt(b.d, 10), m = parseInt(b.m, 10), y = parseInt(b.y, 10);
    const hash = U.hashDatos(nombre, d, m, y);
    if (!U.iguales(hash, rec.hash)) {
      const n = await cmd('INCR', U.P + 'fail:' + t);
      if (n === 1) await cmd('EXPIRE', U.P + 'fail:' + t, U.VENTANA_FALLOS);
      return U.responde(res, 401, { error: n >= U.MAX_FALLOS ? 'bloqueado' : 'datos', quedan: Math.max(0, U.MAX_FALLOS - n) });
    }
    await cmd('DEL', U.P + 'fail:' + t);
    const ahora = Date.now();
    rec.accesos = (rec.accesos || 0) + 1; rec.ultimo = ahora; if (!rec.primero) rec.primero = ahora;
    await U.guardarEnlace(t, rec);
    const e = await cmd('GET', U.P + 'state:' + t);
    return U.responde(res, 200, {
      ok: true,
      perfil: { nombre: rec.nombre, d: rec.d, m: rec.m, y: rec.y, ini: rec.ini || 1, apodoSugerido: rec.apodo || '' },
      llave: U.llaveDe(t, rec.hash),
      estado: e ? JSON.parse(e) : null
    });
  } catch (e) {
    return U.responde(res, 500, { error: e.code === 'config' ? 'config' : 'servidor' });
  }
};
