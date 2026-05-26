import { Component, Input } from '@angular/core';
import { ModalController } from '@ionic/angular';

@Component({
  selector: 'app-guard-select-modal',
  templateUrl: './guard-select-modal.component.html',
  styleUrls: ['./guard-select-modal.component.scss']
})
export class GuardSelectModalComponent {
  @Input() guards: any[] = [];

  constructor(private modalController: ModalController) {}

  selectGuard(guard: any) {
    this.modalController.dismiss({ selectedGuard: guard });
  }

  cancel() {
    this.modalController.dismiss();
  }
}
