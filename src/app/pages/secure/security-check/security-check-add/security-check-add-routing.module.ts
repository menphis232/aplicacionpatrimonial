import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';

import { SecurityCheckAddPage } from './security-check-add.page';

const routes: Routes = [
  {
    path: '',
    component: SecurityCheckAddPage
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class SecurityCheckAddPageRoutingModule {}
