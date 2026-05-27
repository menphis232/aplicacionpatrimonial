const fs = require('fs');
const path = require('path');

const targetDir = 'C:\\Users\\menph\\OneDrive\\Desktop\\banking_JEANLOGISTICS\\src\\app\\pages';

const missingFiles = [
    'incident\\incident.page.html',
    'incident-add\\incident-add.page.html',
    'incident-details\\incident-details.page.html',
    'public\\password-reset\\password-reset.page.html',
    'public\\signin\\signin.page.html',
    'public\\signup\\signup.page.html',
    'secure\\cards\\cards.page.html',
    'secure\\cards\\add\\add.page.html',
    'secure\\home\\home.page.html',
    'secure\\insights\\insights.page.html',
    'secure\\payments\\payments.page.html',
    'secure\\payments\\filter\\filter.page.html',
    'secure\\payments\\payment-detail\\payment-detail.page.html',
    'secure\\profile\\edit\\edit.page.html',
    'secure\\protection\\list-protection\\list-protection.page.html',
    'secure\\protection\\protection-details\\protection-details.page.html',
    'secure\\security-check\\security-check-details\\security-check-details.page.html',
    'secure\\settings\\settings.page.html',
    'secure\\settings\\account\\account.page.html',
    'secure\\settings\\backups\\backups.page.html',
    'secure\\settings\\devices\\devices.page.html',
    'secure\\styleguide\\styleguide.page.html',
    'secure\\vulnerability\\list-vulnerability\\list-vulnerability.page.html',
    'vulnerability-details\\vulnerability-details.page.html'
];

for (const relPath of missingFiles) {
    const fullPath = path.join(targetDir, relPath);
    const title = path.basename(relPath, '.page.html').replace(/-/g, ' ').toUpperCase();
    
    const content = `<ion-header>
  <ion-toolbar>
    <ion-buttons slot="start">
      <ion-back-button></ion-back-button>
    </ion-buttons>
    <ion-title>${title}</ion-title>
  </ion-toolbar>
</ion-header>

<ion-content class="ion-padding">
  <h2>${title}</h2>
  <p>Template recovered with basic structure. You will need to reconstruct the original UI.</p>
</ion-content>
`;
    
    // Ensure dir exists
    fs.mkdirSync(path.dirname(fullPath), { recursive: true });
    
    // Write if not exist
    if (!fs.existsSync(fullPath)) {
        fs.writeFileSync(fullPath, content, 'utf8');
        console.log('Created basic template for:', relPath);
    }
}
