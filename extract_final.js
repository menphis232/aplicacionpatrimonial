/**
 * Extractor final: busca los HTML de Angular en modo no-AOT.
 * En no-AOT, Angular usa @angular/compiler en runtime y carga los templates
 * con require(./page.html?ngResource) que devuelve module.exports = "html string"
 * El problema es que el HTML está escapado en múltiples formas.
 */
const fs = require('fs');
const path = require('path');

const mapDir = 'c:\\Users\\menph\\Downloads\\appBANKING';
const targetDir = 'c:\\Users\\menph\\OneDrive\\Desktop\\banking_JEANLOGISTICS';

// Mapa de qué chunk contiene qué página (lo dedujimos de los imports)
// chunk_id -> html_output_path
// Buscamos esto en los archivos JS buscando:
//   require(/*! ./page.html?ngResource */ CHUNK_ID)
// luego buscamos ese chunk y extraemos module.exports

function extractAllChunksFromFile(content) {
    const chunks = {};
    const parts = content.split(/\/\*\*+\/ (\d+):/);
    for (let i = 1; i < parts.length - 1; i += 2) {
        chunks[parts[i].trim()] = parts[i + 1];
    }
    return chunks;
}

// Build index of all JS files and their ngResource references
const allFiles = fs.readdirSync(mapDir).filter(f => f.endsWith('.js') && !f.endsWith('.map'));

// Map: chunk_id -> { htmlPath, fileContent }
const ngResourceChunks = {}; // chunkId -> path hint from comment
const allChunks = {}; // chunkId -> body

for (const f of allFiles) {
    console.log('Loading:', f);
    const content = fs.readFileSync(path.join(mapDir, f), 'utf8');
    const chunks = extractAllChunksFromFile(content);
    
    for (const [id, body] of Object.entries(chunks)) {
        allChunks[id] = body;
        
        // Check if this is an ngResource chunk (HTML template)
        // Pattern: /*!  ./signin.page.html?ngResource  */ CHUNK_ID
        const ngRes = body.match(/\/\*!\s*(\.\/[^*]+\.html\?ngResource)\s*\*\/\s*(\d+)/g);
        if (ngRes) {
            for (const nr of ngRes) {
                const m = nr.match(/\/\*!\s*(\.\/[^*]+\.html\?ngResource)\s*\*\/\s*(\d+)/);
                if (m) {
                    ngResourceChunks[m[2]] = { htmlRef: m[1], sourceFile: f, chunkId: id };
                }
            }
        }
    }
}

console.log('\nngResource HTML chunks found:');
for (const [id, info] of Object.entries(ngResourceChunks)) {
    console.log(`  Chunk ${id}: ${info.htmlRef} (referenced in ${info.sourceFile} chunk ${info.chunkId})`);
}

// Now extract HTML from each ngResource chunk
const htmlChunkIds = Object.keys(ngResourceChunks);
let recovered = 0;

for (const chunkId of htmlChunkIds) {
    const body = allChunks[chunkId];
    if (!body) {
        console.log(`Chunk ${chunkId} not found in any file!`);
        continue;
    }
    
    // Extract the full exported string - this is the HTML
    // Pattern: module.exports = "..." where the string may span multiple lines with escape sequences
    let html = null;
    
    // Try to find module.exports = "..."
    const exportIdx = body.indexOf('module.exports = "');
    if (exportIdx !== -1) {
        // Find the end of the string by walking char by char
        let start = exportIdx + 'module.exports = "'.length;
        let end = start;
        while (end < body.length) {
            if (body[end] === '\\') {
                end += 2; // skip escaped char
            } else if (body[end] === '"') {
                break;
            } else {
                end++;
            }
        }
        const rawHtml = body.substring(start, end);
        html = rawHtml
            .replace(/\\n/g, '\n')
            .replace(/\\t/g, '\t')
            .replace(/\\r/g, '\r')
            .replace(/\\"/g, '"')
            .replace(/\\\\/g, '\\');
    }
    
    if (html) {
        // Determine output path from the htmlRef
        // e.g. "./signin.page.html?ngResource" and source file is "signin_module_ts.js"
        // We need to figure out the full path
        const info = ngResourceChunks[chunkId];
        const htmlName = info.htmlRef.replace('?ngResource', '').replace('./', '');
        
        // Get the source component TS file that imports this
        const sourceChunk = allChunks[info.chunkId];
        const pathHint = sourceChunk ? sourceChunk.match(/\/\*! (.+?) \*\//) : null;
        
        console.log(`\nChunk ${chunkId}: ${htmlName} (${html.length} chars)`);
        console.log('Preview:', html.substring(0, 200));
        console.log('---');
        recovered++;
    }
}

console.log(`\nTotal HTML templates found: ${recovered}`);
