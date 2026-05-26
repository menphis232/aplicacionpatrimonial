import { Injectable } from '@angular/core';
import { ModalController } from '@ionic/angular';
import { FarmSelectorComponent } from '../../components/farm-selector/farm-selector.component';
import { FarmService, FarmType, Farm } from '../../services/farm/farm.service';

export interface FarmSelectionInfo {
  hasSelection: boolean;
  farmType?: FarmType | null;
  farm?: Farm | null;
}

@Injectable({
  providedIn: 'root'
})
export class FarmSelectorService {

  constructor(
    private modalController: ModalController,
    private farmService: FarmService
  ) {}

  /**
   * Abre el modal de selección de centro de distribución.
   * Retorna true si el usuario confirmó la selección, false si canceló.
   */
  async selectFarm(): Promise<boolean> {
    const modal = await this.modalController.create({
      component: FarmSelectorComponent,
      cssClass: 'farm-selector-modal',
      backdropDismiss: false
    });
    await modal.present();
    const { data } = await modal.onWillDismiss();
    return data?.confirmed === true;
  }

  /**
   * Devuelve la información actual de selección para mostrar en el header.
   */
  getCurrentSelectionInfo(): FarmSelectionInfo {
    const farmType = this.farmService.getSelectedFarmType();
    const farm = this.farmService.getSelectedFarm();
    const hasSelection = !!(farmType || farm);
    return {
      hasSelection,
      farmType: farmType || undefined,
      farm: farm || undefined
    };
  }
}
