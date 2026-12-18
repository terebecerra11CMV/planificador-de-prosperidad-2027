#!/bin/bash
# Copia el planificador (carpeta site) a public/ en modo enlace. Uso: bash sync.sh
set -e
SRC="${1:-../site}"
rm -rf public && mkdir -p public
cp -r "$SRC"/index.html "$SRC"/css "$SRC"/js "$SRC"/assets public/
cp extra/admin.html public/admin.html
cat > public/js/config.js <<'CFG'
// Modo del planificador. "enlace": solo abre con un enlace personal y verifica nombre y fecha en el servidor.
window.PPP = { modo: 'enlace' };
CFG
sed -i 's#<meta name="theme-color"#<meta name="robots" content="noindex, nofollow">\n<meta name="theme-color"#' public/index.html
echo "public/ listo"
