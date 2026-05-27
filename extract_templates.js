/**
 * Busca HTML en los archivos JS de Angular compilados con aot: false.
 * En ese modo, Angular guarda los templates como strings en el bundle.
 * Buscamos el patrón: template:"..." asociado a cada componente.
 */
const fs = require('fs');
const path = require('path');

const mapDir = 'c:\\Users\\menph\\Downloads\\appBANKING';
const targetDir = 'c:\\Users\\menph\\OneDrive\\Desktop\\banking_JEANLOGISTICS';

// Map from selector to html output path
// We'll derive the selector from the .ts files we have
function getSelectorFromTs(tsPath) {
    try {
        const content = fs.readFileSync(tsPath, 'utf8');
        const m = content.match(/selector:\s*['"`]([^'"`]+)['"`]/);
        return m ? m[1] : null;
    } catch(e) { return null; }
}

function getTemplateurlFromTs(tsPath) {
    try {
        const content = fs.readFileSync(tsPath, 'utf8');
        const m = content.match(/templateUrl:\s*['"`]([^'"`]+)['"`]/);
        return m ? m[1] : null;
    } catch(e) { return null; }
}

// Walk all TS files and collect selectors -> html output paths
const srcDir = path.join(targetDir, 'src', 'app');
const componentMap = {}; // selector -> absolute HTML path

function walkDir(dir) {
    const entries = fs.readdirSync(dir, { withFileTypes: true });
    for (const e of entries) {
        const full = path.join(dir, e.name);
        if (e.isDirectory()) {
            if (e.name !== 'node_modules') walkDir(full);
        } else if (e.name.endsWith('.ts') && !e.name.endsWith('.spec.ts') && !e.name.endsWith('.module.ts') && !e.name.endsWith('routing.module.ts')) {
            const selector = getSelectorFromTs(full);
            const templateUrl = getTemplateurlFromTs(full);
            if (selector && templateUrl) {
                const htmlPath = path.resolve(path.dirname(full), templateUrl);
                componentMap[selector] = htmlPath;
            }
        }
    }
}
walkDir(srcDir);

console.log('Components found with selectors:');
for (const [sel, htmlPath] of Object.entries(componentMap)) {
    console.log(`  ${sel} -> ${htmlPath}`);
}

// Now search all JS files for templates
const jsFiles = fs.readdirSync(mapDir).filter(f => f.endsWith('.js') && !f.endsWith('.map'));
let recovered = 0;

for (const jsFile of jsFiles) {
    const jsContent = fs.readFileSync(path.join(mapDir, jsFile), 'utf8');
    
    // Angular AOT (non-aot actually) stores: template:"<ion-..."
    // Search for: selector:"app-xxx" followed by template:"..."
    // Pattern in compiled JS: {selector:"app-foo",...,template:"<ion-header>..."}
    
    const compRegex = /selector:\s*"([^"]+)"[^}]{0,2000}?template:\s*"((?:[^"\\]|\\[\s\S])*?)"/gs;
    let match;
    
    while ((match = compRegex.exec(jsContent)) !== null) {
        const selector = match[1];
        const rawTemplate = match[2];
        
        if (componentMap[selector]) {
            // Unescape the template
            const html = rawTemplate
                .replace(/\\n/g, '\n')
                .replace(/\\t/g, '\t')
                .replace(/\\r/g, '\r')
                .replace(/\\"/g, '"')
                .replace(/\\\\/g, '\\');
            
            const htmlPath = componentMap[selector];
            fs.mkdirSync(path.dirname(htmlPath), { recursive: true });
            fs.writeFileSync(htmlPath, html, 'utf8');
            console.log(`RECOVERED: ${selector} -> ${path.relative(targetDir, htmlPath)}`);
            recovered++;
        }
    }
}

console.log(`\nTotal recovered: ${recovered}`);
