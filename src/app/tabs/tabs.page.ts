import { Component } from '@angular/core';
import { ActionSheetController } from '@ionic/angular';
import { Router } from '@angular/router';

@Component({
  selector: 'app-tabs',
  templateUrl: 'tabs.page.html',
  styleUrls: ['tabs.page.scss']
})
export class TabsPage {

  constructor(
    private actionSheetController: ActionSheetController,
    private router: Router
  ) {}

  // Select action
  async selectAction() {

    const actionSheet = await this.actionSheetController.create({
      header: 'Elegir una acción',
      cssClass: 'custom-action-sheet',
      buttons: [
        {
          text: 'Agregar Incidente',
          icon: 'alert-circle-outline',
          handler: () => {
            this.router.navigate(['/incident-add']);
          }
        },
        {
          text: 'Agregar Punto de Vulnerabilidad',
          icon: 'warning-outline',
          handler: () => {
            this.router.navigate(['/vulnerability-points/add']);
          }
        },
        {
          text: 'Nueva Evaluación de Vulnerabilidad',
          icon: 'bandage-outline',
          handler: () => {
            this.router.navigate(['/add-vulnerability']);
          }
        },
        {
          text: 'Iniciar Recorrido',
          icon: 'walk-outline',
          handler: () => {
            this.router.navigate(['/security-check-add']);
          }
        },
        {
          text: 'Cancelar',
          icon: 'close',
          role: 'cancel'
        }]
    });
    await actionSheet.present();
  }
}
