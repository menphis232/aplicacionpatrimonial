import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';

const routes: Routes = [
  {
    path: '',
    loadChildren: () => import('./../../pages/secure/home/home.module').then(m => m.HomePageModule)
  },
  {
    path: 'home',
    loadChildren: () => import('./../../pages/secure/home/home.module').then(m => m.HomePageModule)
  },
  {
    path: 'styleguide',
    loadChildren: () => import('./styleguide/styleguide.module').then(m => m.StyleguidePageModule)
  },
  {
    path: 'settings',
    loadChildren: () => import('./settings/settings.module').then(m => m.SettingsPageModule)
  },
  {
    path: 'settings/profile/edit',
    loadChildren: () => import('./profile/edit/edit.module').then( m => m.EditPageModule)
  },
  {
    path: 'payments/detail',
    loadChildren: () => import('./payments/payment-detail/payment-detail.module').then( m => m.PaymentDetailPageModule)
  },
  {
    path: 'security-check-add',
    loadChildren: () => import('./security-check/security-check-add/security-check-add.module').then( m => m.SecurityCheckAddPageModule)
  },
  {
    path: 'security-check',
    loadChildren: () => import('./security-check/security-check.module').then( m => m.SecurityCheckPageModule)
  },
  {
    path: 'security-check-details/:id',
    loadChildren: () => import('./security-check/security-check-details/security-check-details.module').then( m => m.SecurityCheckDetailsPageModule)
  },
  {
    path: 'list-vulnerability',
    loadChildren: () => import('./vulnerability/list-vulnerability/list-vulnerability.module').then( m => m.ListVulnerabilityPageModule)
  },
  {
    path: 'add-vulnerability',
    loadChildren: () => import('./vulnerability/add-vulnerability/add-vulnerability.module').then( m => m.AddVulnerabilityPageModule)
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class SecureRoutingModule { }
