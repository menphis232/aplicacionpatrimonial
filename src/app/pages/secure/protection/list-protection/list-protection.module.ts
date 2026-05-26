import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

import { IonicModule } from '@ionic/angular';

import { ListProtectionPageRoutingModule } from './list-protection-routing.module';

import { ListProtectionPage } from './list-protection.page';

@NgModule({
  imports: [
    CommonModule,
    FormsModule,
    IonicModule,
    ListProtectionPageRoutingModule
  ],
  declarations: [ListProtectionPage]
})
export class ListProtectionPageModule {}
