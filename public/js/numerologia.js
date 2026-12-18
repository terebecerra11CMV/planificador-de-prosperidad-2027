// Cálculos pitagóricos del planificador. Funciones puras, sin DOM.
// Criterio de números maestros: se conservan 11 y 22 (pendiente de validar con Tere antes del lanzamiento).
const MAESTROS = [11, 22];

function reducir(n) {
  while (n > 9 && !MAESTROS.includes(n)) {
    n = String(n).split('').reduce((a, c) => a + Number(c), 0);
  }
  return n;
}

function anioUniversal(anio) {
  return reducir(String(anio).split('').reduce((a, c) => a + Number(c), 0));
}

function anioPersonal(dia, mes, anio) {
  return reducir(dia + mes + anioUniversal(anio));
}

function mesPersonal(anioPers, mesNumero) {
  return reducir(anioPers + mesNumero);
}

if (typeof module !== 'undefined') module.exports = { reducir, anioUniversal, anioPersonal, mesPersonal };

// ---- Apoyos para mostrar los cálculos paso a paso ----
function pasosReduccion(n) {
  const pasos = [];
  let x = n;
  while (x > 9 && !MAESTROS.includes(x)) {
    const ds = String(x).split('');
    const s = ds.reduce((a, c) => a + Number(c), 0);
    pasos.push(ds.join(' + ') + ' = ' + s);
    x = s;
  }
  return pasos;
}

function etiquetaTalento(dia) {
  const r = reducir(dia);
  return dia > 9 && r !== dia ? dia + '/' + r : String(dia);
}

// Texto del cálculo del Año Personal, ej. "29 + 4 + 11 = 44 → 4 + 4 = 8"
function textoAnioPersonal(dia, mes, au) {
  const suma = dia + mes + au;
  return [dia + ' + ' + mes + ' + ' + au + ' = ' + suma].concat(pasosReduccion(suma)).join(' → ');
}

if (typeof module !== 'undefined') Object.assign(module.exports, { pasosReduccion, etiquetaTalento, textoAnioPersonal });
