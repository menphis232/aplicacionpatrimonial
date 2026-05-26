import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';

import { ListProtectionPage } from './list-protection.page';

const routes: Routes = [
  {
    path: '',
    component: ListProtectionPage
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class ListProtectionPageRoutingModule {}
