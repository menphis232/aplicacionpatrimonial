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
            
            if (mapData.sourcesContent) {
                for (let i = 0; i < mapData.sourcesContent.length; i++) {
                    const content = mapData.sourcesContent[i];
                    if (content && typeof content === 'string' && content.includes('<ion-content')) {
                        console.log(file, '->', mapData.sources[i]);
                        console.log(content.substring(0, 200));
                        console.log('---');
                        count++;
                        if (count > 5) break;
                    }
                }
            }
        } catch (e) {
            // ignore
        }
        if (count > 5) break;
    }
}
if (count === 0) {
    console.log("No HTML content found in sourcesContent.");
}
