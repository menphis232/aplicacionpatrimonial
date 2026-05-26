import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

import { IonicModule } from '@ionic/angular';

import { SecurityCheckDetailsPageRoutingModule } from './security-check-details-routing.module';

import { SecurityCheckDetailsPage } from './security-check-details.page';
import { ImageModalModule } from '../../../../components/image-modal/image-modal.module';

@NgModule({
  imports: [
    CommonModule,
    FormsModule,
    IonicModule,
    SecurityCheckDetailsPageRoutingModule,
    ImageModalModule
  ],
  declarations: [SecurityCheckDetailsPage]
})
export class SecurityCheckDetailsPageModule {}
