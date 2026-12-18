// Genera archivos .ics (calendario del celular) con recordatorios.
// Un evento: {titulo, fecha:'YYYY-MM-DD', hora:'HH:MM' (opcional), detalle}
function icsEscape(t) {
  return String(t == null ? '' : t).replace(/\\/g, '\\\\').replace(/;/g, '\\;').replace(/,/g, '\\,').replace(/\r?\n/g, '\\n');
}

function icsFold(line) {
  // Líneas de máximo ~60 caracteres para no pasar de 75 bytes con acentos.
  const out = [];
  let rest = line;
  while (rest.length > 60) {
    out.push(rest.slice(0, 60));
    rest = ' ' + rest.slice(60);
  }
  out.push(rest);
  return out.join('\r\n');
}

function icsPad(n) { return String(n).padStart(2, '0'); }

function icsDiaSiguiente(fecha) {
  const [y, m, d] = fecha.split('-').map(Number);
  const f = new Date(Date.UTC(y, m - 1, d + 1));
  return f.getUTCFullYear() + icsPad(f.getUTCMonth() + 1) + icsPad(f.getUTCDate());
}

function icsHash(s) {
  let h = 5381;
  for (let i = 0; i < s.length; i++) h = ((h << 5) + h + s.charCodeAt(i)) | 0;
  return Math.abs(h).toString(36);
}

function crearICS(eventos, ahora) {
  const ts = (ahora || new Date()).toISOString().replace(/[-:]/g, '').replace(/\.\d+Z$/, 'Z');
  const L = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Tere Becerra Huerta//Planificador Prosperidad 2027//ES',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
    'X-WR-CALNAME:Mi Planificador de Prosperidad 2027'
  ];
  eventos.forEach((e) => {
    const dia = e.fecha.replace(/-/g, '');
    L.push('BEGIN:VEVENT');
    L.push('UID:' + icsHash(e.titulo + e.fecha + (e.hora || '')) + '-' + dia + '@planificador2027');
    L.push('DTSTAMP:' + ts);
    if (e.hora) {
      const [hh, mm] = e.hora.split(':').map(Number);
      const fin = icsPad((hh + 1) % 24) + icsPad(mm);
      L.push('DTSTART:' + dia + 'T' + icsPad(hh) + icsPad(mm) + '00');
      L.push('DTEND:' + dia + 'T' + fin + '00');
    } else {
      L.push('DTSTART;VALUE=DATE:' + dia);
      L.push('DTEND;VALUE=DATE:' + icsDiaSiguiente(e.fecha));
    }
    L.push('SUMMARY:' + icsEscape(e.titulo));
    if (e.detalle) L.push('DESCRIPTION:' + icsEscape(e.detalle));
    // Aviso 1: el día anterior a las 9:00 (o 1 día antes si tiene hora). Aviso 2: el mismo día.
    L.push('BEGIN:VALARM', 'ACTION:DISPLAY', 'DESCRIPTION:' + icsEscape(e.titulo), e.hora ? 'TRIGGER:-P1D' : 'TRIGGER:-PT15H', 'END:VALARM');
    L.push('BEGIN:VALARM', 'ACTION:DISPLAY', 'DESCRIPTION:' + icsEscape(e.titulo), e.hora ? 'TRIGGER:-PT30M' : 'TRIGGER:PT9H', 'END:VALARM');
    L.push('END:VEVENT');
  });
  L.push('END:VCALENDAR');
  return L.map(icsFold).join('\r\n') + '\r\n';
}

function enlaceGoogleCalendar(e) {
  const dia = e.fecha.replace(/-/g, '');
  let fechas;
  if (e.hora) {
    const [hh, mm] = e.hora.split(':').map(Number);
    fechas = dia + 'T' + icsPad(hh) + icsPad(mm) + '00/' + dia + 'T' + icsPad((hh + 1) % 24) + icsPad(mm) + '00';
  } else {
    fechas = dia + '/' + icsDiaSiguiente(e.fecha);
  }
  return 'https://calendar.google.com/calendar/render?action=TEMPLATE&text=' + encodeURIComponent(e.titulo) +
    '&dates=' + fechas + '&details=' + encodeURIComponent(e.detalle || '');
}

if (typeof module !== 'undefined') module.exports = { crearICS, enlaceGoogleCalendar };
