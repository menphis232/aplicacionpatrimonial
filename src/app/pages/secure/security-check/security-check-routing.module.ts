import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';

import { SecurityCheckPage } from './security-check.page';

const routes: Routes = [
  {
    path: '',
    component: SecurityCheckPage
  },
  {
    path: 'security-check-add',
    loadChildren: () => import('./security-check-add/security-check-add.module').then( m => m.SecurityCheckAddPageModule)
  },
  {
    path: 'security-check-details',
    loadChildren: () => import('./security-check-details/security-check-details.module').then( m => m.SecurityCheckDetailsPageModule)
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class SecurityCheckPageRoutingModule {}
