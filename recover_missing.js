/**
 * Busca en el common bundle y en el default bundle los HTMLs que faltan:
 * payments, cards, insights, filter, tabs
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
        if (body[end] === '\\') { end += 2; }
        else if (body[end] === '"') { break; }
        else { end++; }
    }
    const raw = body.substring(start, end);
    return raw
        .replace(/\\n/g, '\n').replace(/\\t/g, '\t').replace(/\\r/g, '\r')
        .replace(/\\"/g, '"').replace(/\\\\/g, '\\');
}

// Look in ALL JS files for any remaining ngResource we haven't found yet
const missing = ['payments.page.html', 'cards.page.html', 'add.page.html', 'insights.page.html', 'filter.page.html', 'tabs.page.html'];

const allFiles = fs.readdirSync(mapDir).filter(f => f.endsWith('.js') && !f.endsWith('.map'));
const allChunks = {};
const ngResourceChunks = {};

for (const f of allFiles) {
    const content = fs.readFileSync(path.join(mapDir, f), 'utf8');
    const chunks = extractAllChunksFromFile(content);
    for (const [id, body] of Object.entries(chunks)) {
        allChunks[id] = body;
        const refs = [...body.matchAll(/\/\*!\s*(\.\/[^*]+\.html\?ngResource)\s*\*\/\s*(\d+)/g)];
        for (const ref of refs) {
            const htmlName = ref[1].replace('?ngResource', '').replace('./', '');
            if (missing.includes(htmlName)) {
                ngResourceChunks[ref[2]] = { htmlRef: ref[1], htmlName, sourceFile: f };
                console.log(`Found ngResource for ${htmlName}: chunk ${ref[2]} in ${f}`);
            }
        }
    }
}

// Also search in the default bundles that we haven't checked
// The home_module includes payments, cards, etc in lazy loading
// But let's search all chunks for any HTML that contains ion-content and looks like payments/cards

console.log('\nSearching all chunks for payments/cards content...');
for (const [id, body] of Object.entries(allChunks)) {
    const html = extractStringContent(body);
    if (html && html.length > 200) {
        if (html.includes('payment') || html.includes('payments') || html.includes('tarjeta') || html.includes('card')) {
            if (!html.includes('payment-detail')) {
                console.log(`\nChunk ${id} might be payments page (${html.length} chars):`);
                console.log(html.substring(0, 300));
            }
        }
        if (html.includes('<app-tabs') || html.includes('ion-tab-bar') || html.includes('tabsMenu')) {
            console.log(`\nChunk ${id} might be tabs page (${html.length} chars):`);
            console.log(html.substring(0, 300));
        }
    }
}

// Now extract and save what we found via ngResource
const destMap = {
    'payments.page.html': 'src/app/pages/secure/payments/payments.page.html',
    'cards.page.html': 'src/app/pages/secure/cards/cards.page.html',
    'add.page.html': 'src/app/pages/secure/cards/add/add.page.html',
    'insights.page.html': 'src/app/pages/secure/insights/insights.page.html',
    'filter.page.html': 'src/app/pages/secure/payments/filter/filter.page.html',
    'tabs.page.html': 'src/app/tabs/tabs.page.html',
};

for (const [chunkId, info] of Object.entries(ngResourceChunks)) {
    const body = allChunks[chunkId];
    if (!body) continue;
    const html = extractStringContent(body);
    if (!html) continue;
    const dest = destMap[info.htmlName];
    if (dest) {
        const destPath = path.join(targetDir, dest.replace(/\//g, path.sep));
        fs.mkdirSync(path.dirname(destPath), { recursive: true });
        fs.writeFileSync(destPath, html, 'utf8');
        console.log(`\n✓ RECOVERED: ${dest} (${html.length} chars)`);
    }
}
