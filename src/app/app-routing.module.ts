import { NgModule } from '@angular/core';
import { PreloadAllModules, RouterModule, Routes } from '@angular/router';
import { AuthGuard } from './guards/auth.guard';
import { PublicGuard } from './guards/public.guard';
import { LocationStrategy, HashLocationStrategy } from '@angular/common';

const routes: Routes = [
  {
    path: '',
    redirectTo: 'signin',
    pathMatch: 'full'
  },
  {
    path: '',
    loadChildren: () => import('./pages/secure/secure.module').then(m => m.SecureModule),
     canActivate: [AuthGuard]
  },
  {
    path: 'signin',
    loadChildren: () => import('./pages/public/signin/signin.module').then(m => m.SigninPageModule),
     canActivate: [PublicGuard]
  },
  {
    path: 'welcome',
    redirectTo: 'home',
    pathMatch: 'full'
  },
  {
    path: 'signup',
    loadChildren: () => import('./pages/public/signup/signup.module').then(m => m.SignupPageModule),
    // canActivate: [PublicGuard] // Prevent for signed in users
  },
  {
    path: 'password-reset',
    loadChildren: () => import('./pages/public/password-reset/password-reset.module').then( m => m.PasswordResetPageModule),
    // canActivate: [PublicGuard] // Prevent for signed in users
  },
  {
    path: 'incident',
    loadChildren: () => import('./pages/incident/incident.module').then( m => m.IncidentPageModule)
  },
  {
    path: 'incident-add',
    loadChildren: () => import('./pages/incident-add/incident-add.module').then( m => m.IncidentAddPageModule)
  },
  {
    path: 'incident-details/:id',
    loadChildren: () => import('./pages/incident-details/incident-details.module').then( m => m.IncidentDetailsPageModule)
  },
  {
    path: 'list-vulnerability',
    loadChildren: () => import('./secure/vulnerability/list-vulnerability/list-vulnerability.module').then( m => m.ListVulnerabilityPageModule)
  },
  {
    path: 'vulnerability-details/:id',
    loadChildren: () => import('./pages/vulnerability-details/vulnerability-details.module').then( m => m.VulnerabilityDetailsPageModule)
  },
  {
    path: 'add-vulnerability',
    loadChildren: () => import('./secure/vulnerability/add-vulnerability/add-vulnerability.module').then( m => m.AddVulnerabilityPageModule)
  },
  {
    path: 'incident-details',
    loadChildren: () => import('./pages/incident-details/incident-details.module').then( m => m.IncidentDetailsPageModule)
  },
  {
    path: 'list-protection',
    loadChildren: () => import('./pages/secure/protection/list-protection/list-protection.module').then( m => m.ListProtectionPageModule)
  },
  {
    path: 'protection-details/:id',
    loadChildren: () => import('./pages/secure/protection/protection-details/protection-details.module').then( m => m.ProtectionDetailsPageModule)
  },
  {
    path: 'add-protection',
    loadChildren: () => import('./pages/secure/protection/add-protection/add-protection.module').then( m => m.AddProtectionPageModule)
  },
  {
    path: 'vulnerability-details',
    loadChildren: () => import('./pages/vulnerability-details/vulnerability-details.module').then( m => m.VulnerabilityDetailsPageModule)
  },
  {
    path: 'vulnerability-points',
    loadChildren: () => import('./vulnerability-points/vulnerability-points.module').then(m => m.VulnerabilityPointsModule)
  },
  {
    path: 'edit-vulnerability/:id',
    loadChildren: () => import('./pages/secure/vulnerability/add-vulnerability/add-vulnerability.module')
      .then(m => m.AddVulnerabilityPageModule)
  },
  {
    path: 'edit-protection/:id',
    loadChildren: () => import('./pages/secure/protection/add-protection/add-protection.module')
      .then(m => m.AddProtectionPageModule)
  }
];
@NgModule({
  imports: [
    RouterModule.forRoot(routes, { 
      useHash: true  // Esto activa el modo hash
    })
  ],
  exports: [RouterModule],
  providers: [
    { provide: LocationStrategy, useClass: HashLocationStrategy }
  ]
})
export class AppRoutingModule { }
