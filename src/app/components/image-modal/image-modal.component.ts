import { Component, Input } from '@angular/core';
import { ModalController } from '@ionic/angular';

@Component({
  selector: 'app-image-modal',
  template: `
    <ion-content class="ion-padding">
      <div class="modal-header">
        <ion-button fill="clear" (click)="dismiss()">
          <ion-icon name="close-outline"></ion-icon>
        </ion-button>
      </div>
      <div class="image-container">
        <img [src]="imageUrl" [alt]="image?.original_name">
      </div>
      <div class="image-info" *ngIf="image?.comment">
        <p>{{ image.comment }}</p>
      </div>
    </ion-content>
  `,
  styles: [`
    :host {
      --background: rgba(0,0,0,0.9);
    }
    .modal-header {
      position: fixed;
      top: 0;
      right: 0;
      z-index: 10;
      padding: 16px;
    }
    .modal-header ion-button {
      --color: white;
      --padding-start: 8px;
      --padding-end: 8px;
    }
    .image-container {
      display: flex;
      align-items: center;
      justify-content: center;
      min-height: 100%;
      padding: 20px;
    }
    .image-container img {
      max-width: 100%;
      max-height: 90vh;
      object-fit: contain;
    }
    .image-info {
      position: fixed;
      bottom: 0;
      left: 0;
      right: 0;
      background: rgba(0,0,0,0.7);
      color: white;
      padding: 16px;
      text-align: center;
    }
    ion-content {
      --background: rgba(0,0,0,0.9);
    }
  `]
})
export class ImageModalComponent {
  @Input() image: any;
  @Input() imageUrl: string;

  constructor(private modalController: ModalController) {}

  dismiss() {
    this.modalController.dismiss();
  }
} 