import { Component, computed } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { MenuItem } from 'primeng/api';
import { AvatarModule } from 'primeng/avatar';
import { ButtonModule } from 'primeng/button';
import { MenuModule } from 'primeng/menu';
import { AuthService } from '../../core/services/auth.service';

@Component({
  selector: 'app-main-layout',
  imports: [RouterOutlet, RouterLink, RouterLinkActive, ButtonModule, MenuModule, AvatarModule],
  template: `
    <div class="layout">
      <aside class="sidebar">
        <div class="brand">
          <i class="pi pi-phone"></i>
          <div>
            <strong>IHA</strong>
            <small>Call Center AI</small>
          </div>
        </div>
        <nav>
          @for (item of menuItems(); track item.label) {
            <a [routerLink]="item.routerLink" routerLinkActive="active">
              <i [class]="item.icon"></i>
              <span>{{ item.label }}</span>
            </a>
          }
        </nav>
        <div class="sidebar-footer">
          <p-avatar [label]="initials()" shape="circle" />
          <div class="user-info">
            <strong>{{ auth.currentUser()?.fullName }}</strong>
            <small>{{ auth.currentUser()?.role }}</small>
          </div>
          <p-button icon="pi pi-sign-out" [text]="true" severity="secondary" (onClick)="auth.logout()" />
        </div>
      </aside>
      <main class="content">
        <router-outlet />
      </main>
    </div>
  `,
  styles: [`
    .layout { display: flex; min-height: 100vh; background: #f4f6fb; }
    .sidebar {
      width: 260px; background: linear-gradient(180deg, #0f172a 0%, #1e293b 100%);
      color: #e2e8f0; display: flex; flex-direction: column; padding: 1.25rem;
    }
    .brand { display: flex; gap: .75rem; align-items: center; margin-bottom: 2rem; }
    .brand i { font-size: 1.5rem; color: #38bdf8; }
    .brand strong { display: block; font-size: 1.1rem; }
    .brand small { color: #94a3b8; }
    nav { display: flex; flex-direction: column; gap: .35rem; flex: 1; }
    nav a {
      display: flex; align-items: center; gap: .75rem; padding: .75rem 1rem;
      border-radius: 10px; color: #cbd5e1; text-decoration: none; transition: .2s;
    }
    nav a:hover, nav a.active { background: rgba(56,189,248,.15); color: #fff; }
    .sidebar-footer {
      display: flex; align-items: center; gap: .75rem; padding-top: 1rem;
      border-top: 1px solid rgba(255,255,255,.08);
    }
    .user-info { flex: 1; line-height: 1.2; }
    .user-info small { color: #94a3b8; }
    .content { flex: 1; padding: 1.5rem 2rem; overflow: auto; }
  `]
})
export class MainLayoutComponent {
  menuItems = computed<MenuItem[]>(() => {
    const role = this.auth.currentUser()?.role;
    const items: MenuItem[] = [];

    if (role === 'Agent' || role === 'Admin' || role === 'Supervisor') {
      items.push({ label: 'Agent Dashboard', icon: 'pi pi-th-large', routerLink: '/agent' });
      items.push({ label: 'Assist Console', icon: 'pi pi-headphones', routerLink: '/agent/assist/1' });
    }
    items.push({ label: 'Customers', icon: 'pi pi-users', routerLink: '/customers' });
    if (role === 'Supervisor' || role === 'Admin') {
      items.push({ label: 'Supervisor Dashboard', icon: 'pi pi-chart-bar', routerLink: '/supervisor' });
    }
    if (role === 'Admin') {
      items.push({ label: 'User Management', icon: 'pi pi-user-plus', routerLink: '/admin/users' });
      items.push({ label: 'Settings', icon: 'pi pi-cog', routerLink: '/admin/settings' });
    }
    return items;
  });

  initials = computed(() => {
    const name = this.auth.currentUser()?.fullName ?? '';
    return name.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase();
  });

  constructor(public auth: AuthService) {}
}
