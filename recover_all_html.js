/**
 * EXTRACTOR FINAL: extrae todos los templates HTML de Angular desde los webpack bundles
 * y los guarda en sus rutas correctas dentro del proyecto.
 */
const fs = require('fs');
const path = require('path');

const mapDir = 'c:\\Users\\menph\\Downloads\\appBANKING';
const targetDir = 'c:\\Users\\menph\\OneDrive\\Desktop\\banking_JEANLOGISTICS';

function extractAllChunksFromFile(content) {
    const chunks = {};
    const parts = content.split(/\/\*\*+\/ (\d+):/);
    for (let i = 1; i < parts.length - 1; i += 2) {
        chunks[parts[i].trim()] = parts[i + 1];
    }
    return chunks;
}

function extractStringContent(body) {
    const exportIdx = body.indexOf('module.exports = "');
    if (exportIdx === -1) return null;
    let start = exportIdx + 'module.exports = "'.length;
    let end = start;
    while (end < body.length) {
        if (body[end] === '\\') {
            end += 2;
        } else if (body[end] === '"') {
            break;
        } else {
            end++;
        }
    }
    const raw = body.substring(start, end);
    return raw
        .replace(/\\n/g, '\n')
        .replace(/\\t/g, '\t')
        .replace(/\\r/g, '\r')
        .replace(/\\"/g, '"')
        .replace(/\\\\/g, '\\');
}

// Mapa de nombre de HTML -> ruta destino en el proyecto
// Derivado de los TS files que conocemos
const htmlDestMap = {
    'signin.page.html':            'src/app/pages/public/signin/signin.page.html',
    'signup.page.html':            'src/app/pages/public/signup/signup.page.html',
    'password-reset.page.html':    'src/app/pages/public/password-reset/password-reset.page.html',
    'home.page.html':              'src/app/pages/secure/home/home.page.html',
    'incident.page.html':          'src/app/pages/incident/incident.page.html',
    'incident-add.page.html':      'src/app/pages/incident-add/incident-add.page.html',
    'incident-details.page.html':  'src/app/pages/incident-details/incident-details.page.html',
    'settings.page.html':          'src/app/pages/secure/settings/settings.page.html',
    'account.page.html':           'src/app/pages/secure/settings/account/account.page.html',
    'backups.page.html':           'src/app/pages/secure/settings/backups/backups.page.html',
    'devices.page.html':           'src/app/pages/secure/settings/devices/devices.page.html',
    'styleguide.page.html':        'src/app/pages/secure/styleguide/styleguide.page.html',
    'edit.page.html':              'src/app/pages/secure/profile/edit/edit.page.html',
    'list-protection.page.html':   'src/app/pages/secure/protection/list-protection/list-protection.page.html',
    'protection-details.page.html':'src/app/pages/secure/protection/protection-details/protection-details.page.html',
    'add-protection.page.html':    'src/app/pages/secure/protection/add-protection/add-protection.page.html',
    'security-check.page.html':    'src/app/pages/secure/security-check/security-check.page.html',
    'security-check-add.page.html':'src/app/pages/secure/security-check/security-check-add/security-check-add.page.html',
    'security-check-details.page.html': 'src/app/pages/secure/security-check/security-check-details/security-check-details.page.html',
    'guard-select-modal.component.html': 'src/app/pages/secure/security-check/guard-select-modal.component.html',
    'vulnerability-details.page.html': 'src/app/pages/vulnerability-details/vulnerability-details.page.html',
    'list-vulnerability.page.html':    'src/app/pages/secure/vulnerability/list-vulnerability/list-vulnerability.page.html',
    'add-vulnerability.page.html':     'src/app/pages/secure/vulnerability/add-vulnerability/add-vulnerability.page.html',
    'vulnerability-points.page.html':  'src/app/vulnerability-points/vulnerability-points.page.html',
    'add-vulnerability-point.component.html': 'src/app/vulnerability-points/add-vulnerability-point/add-vulnerability-point.component.html',
    'corrective-actions.page.html':    'src/app/vulnerability-points/corrective-actions/corrective-actions.page.html',
    'vulnerability-point-form.component.html': 'src/app/vulnerability-points/vulnerability-point-form/vulnerability-point-form.component.html',
    'payment-detail.page.html':    'src/app/pages/secure/payments/payment-detail/payment-detail.page.html',
    'take-photo.html':             'src/app/components/take-photo/take-photo.html',
    'app.component.html':          'src/app/app.component.html',
    'farm-selector.component.html':'src/app/components/farm-selector/farm-selector.component.html',
    'cedis-header-selector.component.html': 'src/app/components/cedis-header-selector/cedis-header-selector.component.html',
};

// For list-vulnerability there are two versions (different source files)
// We'll handle duplicates by keeping the longest/most complete one
const duplicateMap = {
    'list-vulnerability.page.html': [
        'src/app/pages/secure/vulnerability/list-vulnerability/list-vulnerability.page.html',
        'src/app/secure/vulnerability/list-vulnerability/list-vulnerability.page.html',
    ],
    'add-vulnerability.page.html': [
        'src/app/pages/secure/vulnerability/add-vulnerability/add-vulnerability.page.html',
        'src/app/secure/vulnerability/add-vulnerability/add-vulnerability.page.html',
    ],
};

const allFiles = fs.readdirSync(mapDir).filter(f => f.endsWith('.js') && !f.endsWith('.map'));
const allChunks = {};
const ngResourceChunks = {}; // chunkId -> { htmlRef, sourceFile }

console.log('Loading all JS files...');
for (const f of allFiles) {
    const content = fs.readFileSync(path.join(mapDir, f), 'utf8');
    const chunks = extractAllChunksFromFile(content);
    
    for (const [id, body] of Object.entries(chunks)) {
        allChunks[id] = body;
        const refs = [...body.matchAll(/\/\*!\s*(\.\/[^*]+\.html\?ngResource)\s*\*\/\s*(\d+)/g)];
        for (const ref of refs) {
            ngResourceChunks[ref[2]] = { htmlRef: ref[1], sourceFile: f };
        }
    }
}

console.log(`Found ${Object.keys(ngResourceChunks).length} HTML resource chunks\n`);

let recovered = 0;
const recoveredFiles = [];
const htmlContents = {}; // htmlName -> html content (keep longest for duplicates)

for (const [chunkId, info] of Object.entries(ngResourceChunks)) {
    const body = allChunks[chunkId];
    if (!body) continue;
    
    const html = extractStringContent(body);
    if (!html) continue;
    
    const htmlName = info.htmlRef.replace('?ngResource', '').replace('./', '');
    
    // Keep track for duplicate handling
    if (!htmlContents[htmlName] || html.length > htmlContents[htmlName].length) {
        htmlContents[htmlName] = html;
    }
}

// Write all files
for (const [htmlName, html] of Object.entries(htmlContents)) {
    const destRel = htmlDestMap[htmlName];
    if (!destRel) {
        console.log(`No dest mapping for: ${htmlName}`);
        continue;
    }
    
    const destPath = path.join(targetDir, destRel.replace(/\//g, path.sep));
    fs.mkdirSync(path.dirname(destPath), { recursive: true });
    fs.writeFileSync(destPath, html, 'utf8');
    console.log(`✓ RECOVERED: ${destRel} (${html.length} chars)`);
    recoveredFiles.push(destRel);
    recovered++;
    
    // Handle duplicates
    if (duplicateMap[htmlName]) {
        for (const extraDest of duplicateMap[htmlName]) {
            if (extraDest !== destRel) {
                const extraPath = path.join(targetDir, extraDest.replace(/\//g, path.sep));
                fs.mkdirSync(path.dirname(extraPath), { recursive: true });
                fs.writeFileSync(extraPath, html, 'utf8');
                console.log(`  ↳ Also wrote: ${extraDest}`);
            }
        }
    }
}

// Handle missing pages (like payments, cards, insights, filter)
// These weren't found in the chunks - check if they might be in a shared bundle
const missingPages = [
    'src/app/pages/secure/payments/payments.page.html',
    'src/app/pages/secure/cards/cards.page.html',
    'src/app/pages/secure/cards/add/add.page.html',
    'src/app/pages/secure/insights/insights.page.html',
    'src/app/pages/secure/payments/filter/filter.page.html',
    'src/app/pages/secure/profile/edit/edit.page.html',
    'src/app/tabs/tabs.page.html',
];

console.log('\n--- Checking for missing pages in all chunks ---');
for (const missing of missingPages) {
    const htmlName = path.basename(missing);
    if (htmlContents[htmlName]) {
        console.log(`Found via htmlContents: ${missing}`);
    } else {
        console.log(`NOT FOUND: ${missing}`);
    }
}

console.log(`\n=== TOTAL RECOVERED: ${recovered} files ===`);
