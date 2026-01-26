import { Routes } from '@angular/router';
import { LoginComponent } from './modules/auth/login.component';
import { authGuard, roleGuard } from './core/guards/auth.guard';

export const routes: Routes = [
    { path: 'auth/login', component: LoginComponent },
    {
        path: 'client',
        canActivate: [authGuard, roleGuard],
        data: { role: 'CLIENT' },
        children: [
            {
                path: 'dashboard',
                loadComponent: () => import('./modules/client/client-dashboard.component').then(m => m.ClientDashboardComponent)
            },
            {
                path: 'operations/new',
                loadComponent: () => import('./modules/client/new-operation.component').then(m => m.NewOperationComponent)
            },
            {
                path: 'operations/:id',
                loadComponent: () => import('./modules/client/operation-details.component').then(m => m.OperationDetailsComponent)
            },
            { path: '', redirectTo: 'dashboard', pathMatch: 'full' }
        ]
    },
    {
        path: 'agent',
        canActivate: [authGuard, roleGuard],
        data: { role: 'AGENT_BANCAIRE' },
        children: [
            {
                path: 'operations',
                loadComponent: () => import('./modules/agent/agent-dashboard.component').then(m => m.AgentDashboardComponent)
            },
            { path: '', redirectTo: 'operations', pathMatch: 'full' }
        ]
    },
    {
        path: 'admin',
        canActivate: [authGuard, roleGuard],
        data: { role: 'ADMIN' },
        children: [
            {
                path: 'users',
                loadComponent: () => import('./modules/admin/admin-dashboard.component').then(m => m.AdminDashboardComponent)
            },
            { path: '', redirectTo: 'users', pathMatch: 'full' }
        ]
    },
    { path: '', redirectTo: 'auth/login', pathMatch: 'full' },
    { path: '**', redirectTo: 'auth/login' }
];
