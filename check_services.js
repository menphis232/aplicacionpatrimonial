const fs = require('fs');
const path = require('path');

const mapDir = 'c:\\Users\\menph\\Downloads\\appBANKING';

const files = fs.readdirSync(mapDir);
for (const file of files) {
    if (file.endsWith('.js.map')) {
        const mapPath = path.join(mapDir, file);
        try {
            const mapContent = fs.readFileSync(mapPath, 'utf8');
            const mapData = JSON.parse(mapContent);
            
            if (mapData.sources && mapData.sourcesContent) {
                for (let i = 0; i < mapData.sources.length; i++) {
                    const sourcePath = mapData.sources[i];
                    if (sourcePath && (sourcePath.includes('pending-tours.service.ts') || sourcePath.includes('data.service.ts'))) {
                        console.log('Found:', sourcePath, 'in map:', file);
                        const content = mapData.sourcesContent[i];
                        
                        // Check for methods
                        if (sourcePath.includes('pending-tours.service.ts')) {
                            console.log('generateId:', content.includes('generateId'));
                            console.log('savePendingTour:', content.includes('savePendingTour'));
                        }
                        if (sourcePath.includes('data.service.ts')) {
                            const listSafetyTourIndex = content.indexOf('listSafetyTour(');
                            if (listSafetyTourIndex !== -1) {
                                console.log('listSafetyTour signature:', content.substring(listSafetyTourIndex, listSafetyTourIndex + 100).split('\n')[0]);
                            }
                        }
                    }
                }
            }
        } catch (e) {
            // ignore
        }
    }
}
