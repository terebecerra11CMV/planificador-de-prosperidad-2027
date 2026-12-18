// Manifiesto de la app instalable. Cada enlace personal tiene el suyo, para que el ícono abra directo ese planificador.
const U = require('./_util');

module.exports = async (req, res) => {
  const q = new URL(req.url, 'http://x').searchParams;
  const t = q.get('t');
  const inicio = U.tokenValido(t) ? '/?t=' + t : '/';
  const m = {
    name: 'Prosperidad 2027',
    short_name: 'Prosperidad 2027',
    description: 'Planificador Numerológico de Prosperidad 2027, de Tere Becerra Huerta',
    lang: 'es-MX',
    id: inicio,
    start_url: inicio,
    scope: '/',
    display: 'standalone',
    orientation: 'portrait',
    background_color: '#f7f3fa',
    theme_color: '#5b3b73',
    icons: [
      { src: '/assets/icon-192.png', sizes: '192x192', type: 'image/png', purpose: 'any' },
      { src: '/assets/icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'any' },
      { src: '/assets/icon-maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' }
    ]
  };
  res.statusCode = 200;
  res.setHeader('Content-Type', 'application/manifest+json; charset=utf-8');
  res.setHeader('Cache-Control', 'no-store');
  res.end(JSON.stringify(m));
};
