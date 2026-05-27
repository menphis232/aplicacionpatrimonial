const fs = require('fs');
const path = require('path');

function walkDir(dir, callback) {
    fs.readdirSync(dir).forEach(f => {
        const dirPath = path.join(dir, f);
        const isDirectory = fs.statSync(dirPath).isDirectory();
        isDirectory ? walkDir(dirPath, callback) : callback(dirPath);
    });
}

const srcDir = 'C:\\Users\\menph\\OneDrive\\Desktop\\banking_JEANLOGISTICS\\src\\app';
let createdCount = 0;

walkDir(srcDir, (filePath) => {
    if (filePath.endsWith('.ts') && !filePath.endsWith('.spec.ts')) {
        const content = fs.readFileSync(filePath, 'utf8');
        const match = content.match(/templateUrl:\s*['"]([^'"]+\.html)['"]/);
        if (match) {
            const htmlRelPath = match[1];
            // Resolve relative to the TS file
            const htmlPath = path.resolve(path.dirname(filePath), htmlRelPath);
            
            if (!fs.existsSync(htmlPath)) {
                const basename = path.basename(htmlPath, '.html').replace('.page', '').replace('.component', '').replace(/-/g, ' ').toUpperCase();
                const placeholder = `<ion-header>
  <ion-toolbar>
    <ion-buttons slot="start">
      <ion-back-button></ion-back-button>
    </ion-buttons>
    <ion-title>${basename}</ion-title>
  </ion-toolbar>
</ion-header>

<ion-content class="ion-padding">
  <h2>${basename}</h2>
  <p>Template recovered with basic structure. You will need to reconstruct the original UI.</p>
</ion-content>`;
                
                fs.writeFileSync(htmlPath, placeholder, 'utf8');
                console.log('Created placeholder for missing template:', htmlPath);
                createdCount++;
            }
        }
    }
});

console.log(`Created ${createdCount} missing HTML placeholders.`);
