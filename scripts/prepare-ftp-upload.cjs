/**
 * Copia www/ → SUBIR_FTP/ para subir por FTP.
 * Muchas extensiones de FTP ignoran carpetas listadas en .gitignore (www está ignorada).
 */
const fs = require('fs');
const path = require('path');

const root = path.join(__dirname, '..');
const src = path.join(root, 'www');
const dest = path.join(root, 'SUBIR_FTP');

if (!fs.existsSync(src)) {
  console.error('No existe la carpeta www/. Primero ejecuta: npm run build:web');
  process.exit(1);
}

const index = path.join(src, 'index.html');
if (!fs.existsSync(index)) {
  console.error('www/ existe pero no tiene index.html. Ejecuta de nuevo: npm run build:web');
  process.exit(1);
}

fs.rmSync(dest, { recursive: true, force: true });
fs.cpSync(src, dest, { recursive: true });
console.log('Listo: contenido copiado a SUBIR_FTP/');
console.log('Sube por FTP el *interior* de SUBIR_FTP/ al directorio remoto que sirva /app/ (no la carpeta vacía del servidor sin archivos).');
