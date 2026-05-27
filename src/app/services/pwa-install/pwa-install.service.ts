import { Injectable } from '@angular/core';
import { AlertController, Platform } from '@ionic/angular';

@Injectable({
  providedIn: 'root'
})
export class PwaInstallService {
  private deferredPrompt: any;

  constructor(private alertCtrl: AlertController, private platform: Platform) {
    this.initPwaPrompt();
  }

  private initPwaPrompt() {
    window.addEventListener('beforeinstallprompt', (e) => {
      // Previene que Chrome 67 y anteriores muestren el prompt automáticamente
      e.preventDefault();
      // Guardamos el evento para poder llamarlo luego
      this.deferredPrompt = e;
      console.log('Evento beforeinstallprompt capturado y guardado');
    });
  }

  /**
   * Verifica si estamos corriendo en la web y no como una PWA instalada (standalone)
   */
  public isRunningAsPwa(): boolean {
    // Si es modo standalone o si ya estamos en un dispositivo móvil nativo (Capacitor)
    return window.matchMedia('(display-mode: standalone)').matches || this.platform.is('capacitor');
  }

  public hasInstallPrompt(): boolean {
    return !!this.deferredPrompt;
  }

  public async promptInstall(): Promise<boolean> {
    if (localStorage.getItem('pwa-prompt-dismissed') === 'true') {
      return false;
    }

    const isIos = /iPad|iPhone|iPod/.test(navigator.userAgent) && !(window as any).MSStream;
    let message = 'Recomendamos instalar la aplicación para asegurarnos de que la cámara y otras funcionalidades trabajen de manera óptima y fluida. ¿Desea instalar la aplicación en su dispositivo?';
    
    if (!this.deferredPrompt) {
      if (isIos) {
        message = 'Para una mejor experiencia con la cámara y escáneres, por favor instale esta aplicación: toque el icono central de "Compartir" en la barra inferior de Safari y seleccione "Agregar a inicio".';
      } else {
        console.log('No hay prompt de instalación guardado y no es un iPhone.');
        return false;
      }
    }

    const buttons: any[] = [
      {
        text: 'Navegar sin instalar',
        role: 'cancel',
        handler: () => {
          localStorage.setItem('pwa-prompt-dismissed', 'true');
        }
      }
    ];

    if (this.deferredPrompt) {
      buttons.push({
        text: 'Instalar App',
        handler: async () => {
          localStorage.setItem('pwa-prompt-dismissed', 'true');
          this.deferredPrompt.prompt();
          const { outcome } = await this.deferredPrompt.userChoice;
          console.log(`User response to the install prompt: ${outcome}`);
          this.deferredPrompt = null;
        }
      });
    }

    const alert = await this.alertCtrl.create({
      header: 'Instalar Aplicación',
      message: message,
      buttons: buttons
    });

    await alert.present();

    const { role } = await alert.onDidDismiss();
    return role !== 'cancel';
  }
}
