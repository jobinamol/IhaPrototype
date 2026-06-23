import { Routes } from '@angular/router';
import { authGuard, roleGuard } from './core/guards/auth.guard';
import { LoginComponent } from './features/auth/login/login.component';
import { MainLayoutComponent } from './layout/main-layout/main-layout.component';
import { AgentDashboardComponent } from './features/agent/dashboard/agent-dashboard.component';
import { AssistConsoleComponent } from './features/agent/assist-console/assist-console.component';
import { CustomerListComponent } from './features/customer/customer-list/customer-list.component';
import { Customer360Component } from './features/customer/customer-360/customer-360.component';
import { SupervisorDashboardComponent } from './features/supervisor/dashboard/supervisor-dashboard.component';
import { AdminUsersComponent } from './features/admin/users/admin-users.component';
import { AdminSettingsComponent } from './features/admin/settings/admin-settings.component';

export const routes: Routes = [
  { path: 'login', component: LoginComponent },
  {
    path: '',
    component: MainLayoutComponent,
    canActivate: [authGuard],
    children: [
      { path: '', redirectTo: 'agent', pathMatch: 'full' },
      { path: 'agent', component: AgentDashboardComponent, canActivate: [roleGuard('Agent', 'Admin', 'Supervisor')] },
      { path: 'agent/assist/:customerId', component: AssistConsoleComponent, canActivate: [roleGuard('Agent', 'Admin', 'Supervisor')] },
      { path: 'customers', component: CustomerListComponent },
      { path: 'customers/:id', component: Customer360Component },
      { path: 'supervisor', component: SupervisorDashboardComponent, canActivate: [roleGuard('Supervisor', 'Admin')] },
      { path: 'admin/users', component: AdminUsersComponent, canActivate: [roleGuard('Admin')] },
      { path: 'admin/settings', component: AdminSettingsComponent, canActivate: [roleGuard('Admin')] }
    ]
  },
  { path: '**', redirectTo: '' }
];
