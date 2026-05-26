import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { IonicModule } from '@ionic/angular';

import { FarmSelectorComponent } from './farm-selector.component';

@NgModule({
  declarations: [
    FarmSelectorComponent
  ],
  imports: [
    CommonModule,
    FormsModule,
    IonicModule
  ],
  exports: [
    FarmSelectorComponent
  ]
})
export class FarmSelectorModule { }