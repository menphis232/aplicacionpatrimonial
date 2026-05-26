import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';

import { ProtectionDetailsPage } from './protection-details.page';

const routes: Routes = [
  {
    path: '',
    component: ProtectionDetailsPage
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class ProtectionDetailsPageRoutingModule {}
