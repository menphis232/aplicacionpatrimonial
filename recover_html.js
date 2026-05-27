const fs = require('fs');
const path = require('path');

const mapDir = 'c:\\Users\\menph\\Downloads\\appBANKING';
const targetDir = 'c:\\Users\\menph\\OneDrive\\Desktop\\banking_JEANLOGISTICS';

const files = fs.readdirSync(mapDir);

let recoveredCount = 0;

for (const file of files) {
    if (file.endsWith('.js.map')) {
        const mapPath = path.join(mapDir, file);
        try {
            const mapContent = fs.readFileSync(mapPath, 'utf8');
            const mapData = JSON.parse(mapContent);
            
            if (mapData.sources && mapData.sourcesContent) {
                for (let i = 0; i < mapData.sources.length; i++) {
                    const sourcePath = mapData.sources[i];
                    if (sourcePath && sourcePath.endsWith('.page.html')) {
                        // Extract relative path like 'src/app/pages/...'
                        const match = sourcePath.match(/(src\/app\/pages\/.*\.page\.html)$/);
                        if (match) {
                            const relPath = match[1];
                            const destPath = path.join(targetDir, relPath.replace(/\//g, path.sep));
                            const content = mapData.sourcesContent[i];
                            
                            if (content) {
                                // Ensure directory exists
                                fs.mkdirSync(path.dirname(destPath), { recursive: true });
                                
                                // Write the file if it doesn't exist
                                if (!fs.existsSync(destPath)) {
                                    fs.writeFileSync(destPath, content, 'utf8');
                                    console.log('Recovered:', relPath);
                                    recoveredCount++;
                                } else {
                                    console.log('Already exists:', relPath);
                                }
                            }
                        }
                    }
                }
            }
        } catch (e) {
            console.error('Error processing', file, e.message);
        }
    }
}

console.log(`Recovered ${recoveredCount} files.`);
