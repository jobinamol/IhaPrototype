import { Component, inject } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { ButtonModule } from 'primeng/button';
import { CardModule } from 'primeng/card';
import { InputTextModule } from 'primeng/inputtext';
import { PasswordModule } from 'primeng/password';
import { MessageModule } from 'primeng/message';
import { AuthService } from '../../../core/services/auth.service';
import { LoginResponse } from '../../../core/models';

@Component({
  selector: 'app-login',
  imports: [ReactiveFormsModule, CardModule, InputTextModule, PasswordModule, ButtonModule, MessageModule],
  template: `
    <div class="login-page">
      <p-card class="login-card">
        <ng-template #header>
          <div class="login-header">
            <i class="pi pi-phone"></i>
            <h1>IHA Call Center</h1>
            <p>AI-Powered Customer Support Platform</p>
          </div>
        </ng-template>
        <form [formGroup]="form" (ngSubmit)="submit()">
          <div class="field">
            <label>Username</label>
            <input pInputText formControlName="username" placeholder="admin" class="w-full" />
          </div>
          <div class="field">
            <label>Password</label>
            <p-password formControlName="password" [feedback]="false" [toggleMask]="true" styleClass="w-full" inputStyleClass="w-full" />
          </div>
          @if (error) {
            <p-message severity="error" [text]="error" styleClass="w-full mb-3" />
          }
          <p-button type="submit" label="Sign In" icon="pi pi-sign-in" styleClass="w-full" [loading]="loading" />
        </form>
        <div class="demo-accounts">
          <small>Demo: admin / Admin@123 · supervisor / Supervisor@123 · agent / Agent@123</small>
        </div>
      </p-card>
    </div>
  `,
  styles: [`
    .login-page {
      min-height: 100vh; display: grid; place-items: center;
      background: radial-gradient(circle at top, #1e3a5f, #0f172a);
    }
    .login-card { width: 420px; }
    .login-header { text-align: center; padding: 1.5rem 1rem 0; }
    .login-header i { font-size: 2.5rem; color: #38bdf8; }
    .login-header h1 { margin: .5rem 0 0; color: #0f172a; }
    .login-header p { color: #64748b; margin: .25rem 0 0; }
    .field { margin-bottom: 1rem; display: flex; flex-direction: column; gap: .35rem; }
    .demo-accounts { margin-top: 1rem; text-align: center; color: #64748b; }
    :host ::ng-deep .p-password, :host ::ng-deep .p-password input { width: 100%; }
  `]
})
export class LoginComponent {
  private fb = inject(FormBuilder);
  private auth = inject(AuthService);
  private router = inject(Router);

  form = this.fb.group({
    username: ['', Validators.required],
    password: ['', Validators.required]
  });
  loading = false;
  error = '';

  submit(): void {
    if (this.form.invalid) return;
    this.loading = true;
    this.error = '';
    const { username, password } = this.form.getRawValue();
    this.auth.login(username!, password!).subscribe({
      next: (user: LoginResponse) => {
        this.loading = false;
        const route = user.role === 'Admin' ? '/admin/users' : user.role === 'Supervisor' ? '/supervisor' : '/agent';
        this.router.navigate([route]);
      },
      error: () => {
        this.loading = false;
        this.error = 'Invalid username or password';
      }
    });
  }
}
