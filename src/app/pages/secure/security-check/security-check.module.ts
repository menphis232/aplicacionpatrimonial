import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

import { IonicModule } from '@ionic/angular';

import { SecurityCheckPageRoutingModule } from './security-check-routing.module';
import { CedisHeaderSelectorModule } from 'src/app/components/cedis-header-selector/cedis-header-selector.module';

import { SecurityCheckPage } from './security-check.page';
import { GuardSelectModalComponent } from './guard-select-modal.component';

@NgModule({
  imports: [
    CommonModule,
    FormsModule,
    IonicModule,
    SecurityCheckPageRoutingModule,
    CedisHeaderSelectorModule
  ],
  declarations: [SecurityCheckPage, GuardSelectModalComponent]
})
export class SecurityCheckPageModule {}
