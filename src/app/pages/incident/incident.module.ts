import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

import { IonicModule } from '@ionic/angular';

import { IncidentPageRoutingModule } from './incident-routing.module';
import { CedisHeaderSelectorModule } from 'src/app/components/cedis-header-selector/cedis-header-selector.module';

import { IncidentPage } from './incident.page';

@NgModule({
  imports: [
    CommonModule,
    FormsModule,
    IonicModule,
    IncidentPageRoutingModule,
    CedisHeaderSelectorModule
  ],
  declarations: [IncidentPage]
})
export class IncidentPageModule {}
