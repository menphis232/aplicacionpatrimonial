/**
 * Extrae plantillas HTML de Angular compilados dentro de los archivos JS.
 * Angular AOT transforma el HTML en funciones JS, pero guarda el HTML 
 * original como cadenas de texto para la hidratación.
 */

const fs = require('fs');
const path = require('path');

const mapDir = 'c:\\Users\\menph\\Downloads\\appBANKING';
const targetDir = 'c:\\Users\\menph\\OneDrive\\Desktop\\banking_JEANLOGISTICS';

// Para cada archivo JS de módulo de página, extraemos el HTML inline
// Angular guarda el template como string en la función:
//   function AppComponent_Template(rf, ctx) {...}
// pero también en: \u0275\u0275template, o en defineComponent({ template: ...})
// o en: i0.ɵɵdefineComponent({ ... template: function Xxx_Template(rf, ctx) ...})
// Sin embargo, el HTML compilado como string (antes de AOT) puede estar en
// el contenido del .js como un tagged template literal o string

// Primero veamos qué hay en los archivos JS buscando patrones de HTML de Ionic
const files = fs.readdirSync(mapDir);

for (const file of files) {
    if (!file.endsWith('.js') || file.endsWith('.map')) continue;

    const jsPath = path.join(mapDir, file);
    const content = fs.readFileSync(jsPath, 'utf8');
    
    // Buscar cadenas que contengan HTML de Ionic típico
    // En compilación no-AOT (aot: false como está en angular.json), 
    // Angular guarda el template COMO STRING en el bundle
    
    // Pattern: template:"<ion-content..." o template:`<ion-content...`
    const templateMatches = content.matchAll(/["'`](<ion-(?:header|content|page|toolbar)[^"'`]{50,})/gs);
    
    for (const m of templateMatches) {
        const html = m[1];
        if (html.length > 100 && html.includes('ion-')) {
            console.log(`\n=== FOUND TEMPLATE in ${file} ===`);
            console.log(html.substring(0, 500));
            console.log('...(total length:', html.length, ')');
            break;
        }
    }
}
