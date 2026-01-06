import { Routes } from '@angular/router';
import { LoginComponent } from './auth/pages/login.component';

export const routes: Routes = [
  { path: '', redirectTo: 'auth', pathMatch: 'full' },
 
  { path: 'auth', component: LoginComponent },

  { path: 'client', loadChildren: () => import('./client/client.routes').then(r => r.CLIENT_ROUTES) }
];