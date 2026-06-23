import { Component, OnInit, inject } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { CardModule } from 'primeng/card';
import { TableModule } from 'primeng/table';
import { DialogModule } from 'primeng/dialog';
import { InputTextModule } from 'primeng/inputtext';
import { PasswordModule } from 'primeng/password';
import { SelectModule } from 'primeng/select';
import { ButtonModule } from 'primeng/button';
import { ApiService } from '../../../core/services/api.service';

@Component({
  selector: 'app-admin-users',
  imports: [ReactiveFormsModule, CardModule, TableModule, DialogModule, InputTextModule, PasswordModule, SelectModule, ButtonModule],
  template: `
    <div class="page-header">
      <div>
        <h2>User Management</h2>
        <p>Create agents and supervisors</p>
      </div>
      <p-button label="Create User" icon="pi pi-plus" (onClick)="showDialog = true" />
    </div>

    <p-card>
      <p-table [value]="users">
        <ng-template #header><tr><th>Username</th><th>Full Name</th><th>Email</th><th>Role</th><th>Status</th></tr></ng-template>
        <ng-template #body let-u>
          <tr>
            <td>{{ u.username }}</td>
            <td>{{ u.fullName }}</td>
            <td>{{ u.email }}</td>
            <td>{{ u.role }}</td>
            <td>{{ u.isActive ? 'Active' : 'Inactive' }}</td>
          </tr>
        </ng-template>
      </p-table>
    </p-card>

    <p-dialog header="Create User" [(visible)]="showDialog" [modal]="true" [style]="{ width: '450px' }">
      <form [formGroup]="form" (ngSubmit)="create()">
        <div class="field"><label>Username</label><input pInputText formControlName="username" class="w-full" /></div>
        <div class="field"><label>Password</label><p-password formControlName="password" [feedback]="false" styleClass="w-full" inputStyleClass="w-full" /></div>
        <div class="field"><label>Full Name</label><input pInputText formControlName="fullName" class="w-full" /></div>
        <div class="field"><label>Email</label><input pInputText formControlName="email" class="w-full" /></div>
        <div class="field">
          <label>Role</label>
          <p-select formControlName="role" [options]="roles" optionLabel="label" optionValue="value" styleClass="w-full" />
        </div>
        <p-button type="submit" label="Create" icon="pi pi-check" [loading]="saving" />
      </form>
    </p-dialog>
  `,
  styles: [`
    .page-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 1.5rem; }
    .page-header h2 { margin: 0; }
    .field { margin-bottom: 1rem; display: flex; flex-direction: column; gap: .35rem; }
  `]
})
export class AdminUsersComponent implements OnInit {
  private api = inject(ApiService);
  private fb = inject(FormBuilder);

  users: any[] = [];
  showDialog = false;
  saving = false;
  roles = [{ label: 'Agent', value: 'Agent' }, { label: 'Supervisor', value: 'Supervisor' }];

  form = this.fb.group({
    username: ['', Validators.required],
    password: ['', Validators.required],
    fullName: ['', Validators.required],
    email: ['', Validators.required],
    role: ['Agent', Validators.required]
  });

  ngOnInit(): void { this.load(); }

  load(): void { this.api.getUsers().subscribe(u => this.users = u); }

  create(): void {
    if (this.form.invalid) return;
    this.saving = true;
    this.api.createUser(this.form.getRawValue() as any).subscribe({
      next: () => { this.saving = false; this.showDialog = false; this.form.reset({ role: 'Agent' }); this.load(); },
      error: () => this.saving = false
    });
  }
}
