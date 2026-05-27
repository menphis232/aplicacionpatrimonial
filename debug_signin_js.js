/**
 * Busca templates de Angular en JS compilados.
 * Prueba diferentes patrones de cómo Angular guarda los templates en el bundle.
 */
const fs = require('fs');
const path = require('path');

const mapDir = 'c:\\Users\\menph\\Downloads\\appBANKING';

// Buscar en el JS del signin específicamente
const signinJs = path.join(mapDir, 'src_app_pages_public_signin_signin_module_ts.ba114c2f73395a93.js');
const content = fs.readFileSync(signinJs, 'utf8');

console.log('=== JS file size:', content.length, 'chars ===\n');
console.log('=== First 3000 chars ===');
console.log(content.substring(0, 3000));
