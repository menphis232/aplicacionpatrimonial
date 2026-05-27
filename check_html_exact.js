const fs = require('fs');
const path = require('path');

const mapDir = 'c:\\Users\\menph\\Downloads\\appBANKING';
const files = fs.readdirSync(mapDir);

let count = 0;
for (const file of files) {
    if (file.endsWith('.js.map')) {
        const mapPath = path.join(mapDir, file);
        try {
            const mapContent = fs.readFileSync(mapPath, 'utf8');
            const mapData = JSON.parse(mapContent);
            
            if (mapData.sources && mapData.sourcesContent) {
                for (let i = 0; i < mapData.sources.length; i++) {
                    const sourcePath = mapData.sources[i];
                    if (sourcePath && sourcePath.includes('.html')) {
                        console.log('Found HTML in sources array:');
                        console.log('Map file:', file);
                        console.log('Source path:', sourcePath);
                        console.log('Source content:', mapData.sourcesContent[i]);
                        console.log('---');
                        count++;
                        if (count > 10) break;
                    }
                }
            }
        } catch (e) {
            // ignore
        }
        if (count > 10) break;
    }
}
if (count === 0) {
    console.log("No .html found in any sources array.");
}
