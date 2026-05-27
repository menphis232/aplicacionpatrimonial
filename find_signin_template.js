/**
 * Encuentra el template del SigninPage dentro del JS de su módulo.
 */
const fs = require('fs');
const path = require('path');

const mapDir = 'c:\\Users\\menph\\Downloads\\appBANKING';

const signinJs = path.join(mapDir, 'src_app_pages_public_signin_signin_module_ts.ba114c2f73395a93.js');
const content = fs.readFileSync(signinJs, 'utf8');

// Buscar "SigninPage" y ver qué hay cerca
const idx = content.indexOf('SigninPage');
if (idx !== -1) {
    console.log('Found SigninPage at index:', idx);
    console.log(content.substring(idx, idx + 3000));
} else {
    console.log('SigninPage not found in this file, searching all files...');
    const files = fs.readdirSync(mapDir).filter(f => f.endsWith('.js') && !f.endsWith('.map'));
    for (const f of files) {
        const c = fs.readFileSync(path.join(mapDir, f), 'utf8');
        if (c.includes('SigninPage')) {
            const i = c.indexOf('SigninPage');
            console.log('Found in', f, 'at', i);
            console.log(c.substring(i, i + 2000));
            break;
        }
    }
}
