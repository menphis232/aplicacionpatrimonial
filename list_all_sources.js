const fs = require('fs');
const path = require('path');

const mapDir = 'c:\\Users\\menph\\Downloads\\appBANKING';
const targetDir = 'c:\\Users\\menph\\OneDrive\\Desktop\\banking_JEANLOGISTICS';

// Map of pages we need to recover - key: page name pattern in JS filenames, value: target paths
const pageMap = [
  { jsPattern: 'signin_module', tsPath: 'src/app/pages/public/signin/signin.page.ts' },
  { jsPattern: 'signup_module', tsPath: 'src/app/pages/public/signup/signup.page.ts' },
  { jsPattern: 'password-reset_module', tsPath: 'src/app/pages/public/password-reset/password-reset.page.ts' },
  { jsPattern: 'home_module', tsPath: 'src/app/pages/secure/home/home.page.ts' },
  { jsPattern: 'incident_module', tsPath: 'src/app/pages/incident/incident.page.ts' },
  { jsPattern: 'incident-add', tsPath: 'src/app/pages/incident-add/incident-add.page.ts' },
  { jsPattern: 'incident-details', tsPath: 'src/app/pages/incident-details/incident-details.page.ts' },
  { jsPattern: 'payments_module', tsPath: 'src/app/pages/secure/payments/payments.page.ts' },
  { jsPattern: 'payment-detail', tsPath: 'src/app/pages/secure/payments/payment-detail/payment-detail.page.ts' },
  { jsPattern: 'cards', tsPath: 'src/app/pages/secure/cards/cards.page.ts' },
  { jsPattern: 'insights', tsPath: 'src/app/pages/secure/insights/insights.page.ts' },
  { jsPattern: 'settings_module', tsPath: 'src/app/pages/secure/settings/settings.page.ts' },
  { jsPattern: 'vulnerability-details', tsPath: 'src/app/pages/vulnerability-details/vulnerability-details.page.ts' },
  { jsPattern: 'security-check_module', tsPath: 'src/app/pages/secure/security-check/security-check.page.ts' },
  { jsPattern: 'security-check-add', tsPath: 'src/app/pages/secure/security-check/security-check-add/security-check-add.page.ts' },
  { jsPattern: 'security-check-details', tsPath: 'src/app/pages/secure/security-check/security-check-details/security-check-details.page.ts' },
  { jsPattern: 'list-protection', tsPath: 'src/app/pages/secure/protection/list-protection/list-protection.page.ts' },
  { jsPattern: 'protection-details', tsPath: 'src/app/pages/secure/protection/protection-details/protection-details.page.ts' },
  { jsPattern: 'list-vulnerability', tsPath: 'src/app/pages/secure/vulnerability/list-vulnerability/list-vulnerability.page.ts' },
  { jsPattern: 'add-vulnerability', tsPath: 'src/app/pages/secure/vulnerability/add-vulnerability/add-vulnerability.page.ts' },
];

// Scan all .js.map files for sourcesContent
const files = fs.readdirSync(mapDir);
let allSources = {}; // key: normalized source path, value: content

for (const file of files) {
    if (!file.endsWith('.js.map')) continue;
    const mapPath = path.join(mapDir, file);
    try {
        const mapData = JSON.parse(fs.readFileSync(mapPath, 'utf8'));
        if (mapData.sources && mapData.sourcesContent) {
            for (let i = 0; i < mapData.sources.length; i++) {
                const src = mapData.sources[i];
                const content = mapData.sourcesContent[i];
                if (src && content) {
                    const match = src.match(/(src\/app\/.+)$/);
                    if (match) {
                        allSources[match[1]] = content;
                    }
                }
            }
        }
    } catch(e) {}
}

console.log(`Total unique source files found in maps: ${Object.keys(allSources).length}`);
console.log('\nAll paths found:');
Object.keys(allSources).sort().forEach(p => console.log(' -', p));
