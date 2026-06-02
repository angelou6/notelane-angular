import { Routes } from '@angular/router';
import { authGuard, adminGuard } from './guards/auth.guard';
import { AuthComponent } from './components/auth/auth.component';
import { WorkspaceComponent } from './components/workspace/workspace.component';
import { AdminComponent } from './components/admin/admin.component';

export const routes: Routes = [
  { path: 'login', component: AuthComponent },
  {
    path: '',
    component: WorkspaceComponent,
    canActivate: [authGuard],
  },
  { path: 'shared', component: WorkspaceComponent, canActivate: [authGuard] },
  { path: 'trash', component: WorkspaceComponent, canActivate: [authGuard] },
  { path: ':type/:id', component: WorkspaceComponent, canActivate: [authGuard] },
  { path: 'shared/:type/:id', component: WorkspaceComponent, canActivate: [authGuard], data: { shared: true } },
  {
    path: 'admin',
    component: AdminComponent,
    canActivate: [authGuard, adminGuard],
  },
  { path: '**', redirectTo: 'login' },
];
