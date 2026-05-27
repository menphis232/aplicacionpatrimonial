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
            
            if (mapData.sources) {
                for (let i = 0; i < mapData.sources.length; i++) {
                    const sourcePath = mapData.sources[i];
                    if (sourcePath && sourcePath.includes('.html')) {
                        console.log(file, '->', sourcePath);
                        count++;
                        if (count > 20) break;
                    }
                }
            }
        } catch (e) {
            // ignore
        }
        if (count > 20) break;
    }
}
