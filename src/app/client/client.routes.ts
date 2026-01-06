import { Routes } from '@angular/router';
import { DashboardComponent } from './pages/dashboard/dashboard.component';
// import { OperationsComponent } from './pages/operations/operations.component';
import { OperationsList } from './pages/operations-list/operations-list';
import { Document } from './pages/document/document';
export const CLIENT_ROUTES: Routes = [
  {
    path: '',
    component: DashboardComponent,   
    children: [
      { path: '', redirectTo: 'operations', pathMatch: 'full' },
    //   { path: 'operations', component: OperationsComponent },
      { path: 'operations-list', component: OperationsList },
      { path: 'document', component: Document }
    ]
  }
];
