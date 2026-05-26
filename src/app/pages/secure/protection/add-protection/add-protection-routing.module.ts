import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';

import { AddProtectionPage } from './add-protection.page';

const routes: Routes = [
  {
    path: '',
    component: AddProtectionPage
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class AddProtectionPageRoutingModule {}
