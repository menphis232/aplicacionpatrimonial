import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { IonicModule } from '@ionic/angular';

import { CedisHeaderSelectorComponent } from './cedis-header-selector.component';

@NgModule({
  declarations: [
    CedisHeaderSelectorComponent
  ],
  imports: [
    CommonModule,
    IonicModule
  ],
  exports: [
    CedisHeaderSelectorComponent
  ]
})
export class CedisHeaderSelectorModule { }