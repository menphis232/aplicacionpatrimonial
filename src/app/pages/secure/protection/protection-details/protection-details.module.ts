import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

import { IonicModule } from '@ionic/angular';

import { ProtectionDetailsPageRoutingModule } from './protection-details-routing.module';

import { ProtectionDetailsPage } from './protection-details.page';

@NgModule({
  imports: [
    CommonModule,
    FormsModule,
    IonicModule,
    ProtectionDetailsPageRoutingModule
  ],
  declarations: [ProtectionDetailsPage]
})
export class ProtectionDetailsPageModule {}
