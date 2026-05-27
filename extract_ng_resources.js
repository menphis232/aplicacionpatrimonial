/**
 * El HTML está en chunk 88971 (signin.page.html?ngResource)
 * En modo no-AOT, Angular carga el HTML como recurso de texto (ngResource).
 * Vamos a extraer todos los chunks que sean "?ngResource" de HTML del webpack bundle.
 */
const fs = require('fs');
const path = require('path');

const mapDir = 'c:\\Users\\menph\\Downloads\\appBANKING';
const targetDir = 'c:\\Users\\menph\\OneDrive\\Desktop\\banking_JEANLOGISTICS';

// Cargar todos los JS en memoria e indexar los chunks
function extractChunks(content) {
    const chunks = {};
    const chunkRegex = /\/\*+\/\s*(\d+):\s*\/\*[\s\S]*?\*\/\s*\/\*+\/\s*\((?:__unused_webpack_module, )?(?:__webpack_exports__|module)[\s\S]*?\/\*+\/ \}\)/g;
    
    // Más simple: split por /***/ NUMBER:
    const parts = content.split(/\/\*\*+\/ (\d+):/);
    // parts[0] = preamble, then alternating: chunkId, chunkContent
    for (let i = 1; i < parts.length - 1; i += 2) {
        const chunkId = parts[i].trim();
        const chunkContent = parts[i + 1];
        chunks[chunkId] = chunkContent;
    }
    return chunks;
}

// Map from chunkId to HTML file path (derived from comments in the JS)
// We'll look for "?ngResource" chunks which contain the raw HTML

const files = fs.readdirSync(mapDir).filter(f => f.endsWith('.js') && !f.endsWith('.map'));
let allChunks = {};

console.log('Loading and parsing JS files...');
for (const f of files) {
    const content = fs.readFileSync(path.join(mapDir, f), 'utf8');
    const chunks = extractChunks(content);
    for (const [id, body] of Object.entries(chunks)) {
        allChunks[id] = { file: f, body };
    }
}
console.log('Total chunks found:', Object.keys(allChunks).length);

// Now search for HTML-containing chunks: look for chunks where the body contains module.exports = "..." with HTML
let htmlChunks = 0;
for (const [id, { file, body }] of Object.entries(allChunks)) {
    // ngResource chunks for HTML export the template as a string
    // Pattern: module.exports = "<ion-..."  or  __webpack_exports__["default"] = ("<ion-...")
    const htmlMatch = body.match(/module\.exports\s*=\s*"((?:[^"\\]|\\[\s\S])*?<ion-[^"]+)"/s) ||
                      body.match(/module\.exports\s*=\s*'((?:[^'\\]|\\[\s\S])*?<ion-[^']+)'/s) ||
                      body.match(/module\.exports\s*=\s*`([\s\S]*?<ion-[\s\S]*?)`/s);
    
    if (htmlMatch) {
        const html = htmlMatch[1]
            .replace(/\\n/g, '\n')
            .replace(/\\t/g, '\t')
            .replace(/\\r/g, '\r')
            .replace(/\\"/g, '"')
            .replace(/\\\\/g, '\\');
        
        console.log(`\nChunk ${id} in ${file}: HTML template (${html.length} chars)`);
        console.log(html.substring(0, 300));
        htmlChunks++;
    }
}

if (htmlChunks === 0) {
    console.log('\nNo HTML chunks found with that pattern. Let me try different approach...');
    
    // Check chunk 88971 specifically
    if (allChunks['88971']) {
        console.log('\nChunk 88971 content:');
        console.log(allChunks['88971'].body.substring(0, 1000));
    }
}
