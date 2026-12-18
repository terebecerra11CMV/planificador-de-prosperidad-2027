// Panel de Tere: crear, ver, pausar, corregir y borrar enlaces. Protegido con ADMIN_KEY.
const { cmd, configurado } = require('./_redis');
const U = require('./_util');

module.exports = async (req, res) => {
  if (req.method !== 'POST') return U.responde(res, 405, { error: 'metodo' });
  try {
    if (!process.env.ADMIN_KEY) return U.responde(res, 500, { error: 'config', detalle: 'Falta la variable ADMIN_KEY en Vercel.' });
    if (!configurado()) return U.responde(res, 500, { error: 'config', detalle: 'Falta conectar la base de datos Upstash Redis en Vercel.' });
    const ipx = U.ip(req), kf = U.P + 'afail:' + ipx;
    if ((Number(await cmd('GET', kf)) || 0) >= 10) return U.responde(res, 429, { error: 'bloqueado', detalle: 'Demasiados intentos. Espera 15 minutos.' });
    const clave = String(req.headers['x-admin-key'] || '');
    if (!U.iguales(clave, process.env.ADMIN_KEY)) {
      const n = await cmd('INCR', kf); if (n === 1) await cmd('EXPIRE', kf, 900);
      return U.responde(res, 401, { error: 'clave' });
    }
    await cmd('DEL', kf);

    const b = await U.cuerpo(req), A = b.accion, t = b.t;
    const existe = async () => { if (!U.tokenValido(t)) return null; return U.leerEnlace(t); };

    if (A === 'listar') {
      const ids = (await cmd('ZREVRANGE', U.P + 'links', 0, 499)) || [];
      const recs = ids.length ? await cmd('MGET', ...ids.map((i) => U.P + 'link:' + i)) : [];
      const lista = [];
      for (let i = 0; i < ids.length; i++) {
        if (!recs[i]) continue;
        const r = JSON.parse(recs[i]);
        const f = await U.fallos(ids[i]);
        const tiene = await cmd('EXISTS', U.P + 'state:' + ids[i]);
        lista.push({ t: ids[i], nombre: r.nombre, d: r.d, m: r.m, y: r.y, ini: r.ini || 1, apodo: r.apodo || '', nota: r.nota || '', activo: !!r.activo, creado: r.creado, primero: r.primero || null, ultimo: r.ultimo || null, accesos: r.accesos || 0, bloqueado: f >= U.MAX_FALLOS, intentos: f, conRespuestas: !!tiene });
      }
      return U.responde(res, 200, { lista });
    }
    if (A === 'crear') {
      const v = U.validaDatos(b); if (v.error) return U.responde(res, 400, { error: 'datos', detalle: v.error });
      const token = U.nuevoToken();
      const rec = { nombre: v.nombre, d: v.d, m: v.m, y: v.y, ini: v.ini, apodo: v.apodo, nota: String(b.nota || '').slice(0, 200), activo: true, creado: Date.now(), accesos: 0, hash: U.hashDatos(v.nombre, v.d, v.m, v.y) };
      await U.guardarEnlace(token, rec);
      await cmd('ZADD', U.P + 'links', rec.creado, token);
      return U.responde(res, 200, { ok: true, t: token });
    }
    const rec = await existe();
    if (!rec) return U.responde(res, 404, { error: 'noexiste' });
    if (A === 'editar') {
      const v = U.validaDatos(b); if (v.error) return U.responde(res, 400, { error: 'datos', detalle: v.error });
      Object.assign(rec, { nombre: v.nombre, d: v.d, m: v.m, y: v.y, ini: v.ini, apodo: v.apodo, nota: String(b.nota || '').slice(0, 200), hash: U.hashDatos(v.nombre, v.d, v.m, v.y) });
      await U.guardarEnlace(t, rec); await cmd('DEL', U.P + 'fail:' + t);
      return U.responde(res, 200, { ok: true });
    }
    if (A === 'estado') { rec.activo = !!b.activo; await U.guardarEnlace(t, rec); return U.responde(res, 200, { ok: true }); }
    if (A === 'desbloquear') { await cmd('DEL', U.P + 'fail:' + t); return U.responde(res, 200, { ok: true }); }
    if (A === 'borrar-respuestas') { await cmd('DEL', U.P + 'state:' + t); return U.responde(res, 200, { ok: true }); }
    if (A === 'eliminar') {
      await cmd('DEL', U.P + 'link:' + t, U.P + 'state:' + t, U.P + 'fail:' + t); await cmd('ZREM', U.P + 'links', t);
      return U.responde(res, 200, { ok: true });
    }
    return U.responde(res, 400, { error: 'accion' });
  } catch (e) {
    return U.responde(res, 500, { error: e.code === 'config' ? 'config' : 'servidor', detalle: e.code === 'config' ? e.message : undefined });
  }
};
