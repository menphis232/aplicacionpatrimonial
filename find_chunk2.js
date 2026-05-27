/**
 * El template de SigninPage (chunk 65921) está en el vendor.js
 * Vamos a extraer TODO el contenido del vendor.js buscando los chunks de páginas
 * y extrayendo los templates HTML de Angular (no-AOT mode guarda los templates como strings)
 */
const fs = require('fs');
const path = require('path');

const mapDir = 'c:\\Users\\menph\\Downloads\\appBANKING';
const targetDir = 'c:\\Users\\menph\\OneDrive\\Desktop\\banking_JEANLOGISTICS';

console.log('Loading vendor.js (7.7MB)...');
const vendorContent = fs.readFileSync(path.join(mapDir, 'vendor.56fa6faf92c2ed18.js'), 'utf8');
console.log('Loaded. Size:', vendorContent.length);

// Buscar el chunk 65921
const chunkIdx = vendorContent.indexOf('/***/ 65921:');
if (chunkIdx !== -1) {
    console.log('Found chunk 65921 at index:', chunkIdx);
    console.log(vendorContent.substring(chunkIdx, chunkIdx + 5000));
} else {
    console.log('Chunk 65921 not in vendor.js');
    
    // Buscar cualquier referencia a SigninPage
    const idx = vendorContent.indexOf('SigninPage');
    if (idx !== -1) {
        console.log('Found SigninPage at:', idx);
        console.log(vendorContent.substring(idx - 200, idx + 3000));
    }
    
    // Buscar en todos los JS files
    console.log('\nSearching all JS files for chunk 65921...');
    const files = fs.readdirSync(mapDir).filter(f => f.endsWith('.js') && !f.endsWith('.map') && !f.includes('vendor'));
    for (const f of files) {
        const c = fs.readFileSync(path.join(mapDir, f), 'utf8');
        if (c.includes('/***/ 65921:') || c.includes('"65921"')) {
            console.log('Found in:', f);
            const i = c.indexOf('/***/ 65921:');
            if (i !== -1) console.log(c.substring(i, i + 3000));
            break;
        }
    }
}
