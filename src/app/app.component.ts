import { Component } from '@angular/core';
import { Platform, AlertController } from '@ionic/angular';
import { PwaInstallService } from './services/pwa-install/pwa-install.service';
import { SwUpdate, VersionReadyEvent } from '@angular/service-worker';
import { filter } from 'rxjs/operators';

@Component({
  selector: 'app-root',
  templateUrl: 'app.component.html',
  styleUrls: ['app.component.scss'],
})
export class AppComponent {
  constructor(
    private platform: Platform,
    private pwaInstallService: PwaInstallService,
    private swUpdate: SwUpdate,
    private alertController: AlertController
  ) {
    this.initializeApp();
    this.setupUpdates();
  }

  initializeApp() {
    this.platform.ready().then(() => {
      // Forzar el modo iOS
      document.documentElement.setAttribute('mode', 'ios');
    });
  }

  setupUpdates() {
    if (this.swUpdate.isEnabled) {
      this.swUpdate.versionUpdates
        .pipe(filter((evt): evt is VersionReadyEvent => evt.type === 'VERSION_READY'))
        .subscribe(async () => {
          const alert = await this.alertController.create({
            header: 'Actualización disponible',
            message: 'Hay una nueva versión de la aplicación con mejoras y correcciones. ¿Deseas recargar para aplicarla?',
            backdropDismiss: false,
            buttons: [
              {
                text: 'Más tarde',
                role: 'cancel'
              },
              {
                text: 'Actualizar Ahora',
                handler: () => {
                  window.location.reload();
                }
              }
            ]
          });
          await alert.present();
        });
    }
  }
}
