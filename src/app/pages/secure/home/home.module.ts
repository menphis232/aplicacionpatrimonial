import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

import { IonicModule } from '@ionic/angular';

import { HomePageRoutingModule } from './home-routing.module';
import { CedisHeaderSelectorModule } from 'src/app/components/cedis-header-selector/cedis-header-selector.module';

import { HomePage } from './home.page';

@NgModule({
  imports: [
    CommonModule,
    FormsModule,
    IonicModule,
    HomePageRoutingModule,
    CedisHeaderSelectorModule
  ],
  declarations: [HomePage]
})
export class HomePageModule {}
