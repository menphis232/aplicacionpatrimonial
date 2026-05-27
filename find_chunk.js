/**
 * El JS del signin module carga el page desde un webpack chunk separado: 65921
 * Necesitamos buscar en main.js o en el vendor bundle donde está el chunk 65921
 * que contiene el template real del SigninPage.
 */
const fs = require('fs');
const path = require('path');

const mapDir = 'c:\\Users\\menph\\Downloads\\appBANKING';

// El chunk 65921 debe estar en main o vendor
const candidates = ['main.ab00bd7031df2d72.js', 'vendor.56fa6faf92c2ed18.js'];

for (const cand of candidates) {
    const fPath = path.join(mapDir, cand);
    const content = fs.readFileSync(fPath, 'utf8');
    
    // Buscar el chunk 65921 (SigninPage)
    const idx = content.indexOf('/***/ 65921:');
    if (idx !== -1) {
        console.log(`Found chunk 65921 in ${cand} at index ${idx}`);
        console.log(content.substring(idx, idx + 5000));
        break;
    }
    
    // También buscar por SigninPage
    const idx2 = content.indexOf('SigninPage');
    if (idx2 !== -1) {
        console.log(`Found SigninPage in ${cand} at index ${idx2}`);
        console.log(content.substring(idx2, idx2 + 3000));
        break;
    }
}
