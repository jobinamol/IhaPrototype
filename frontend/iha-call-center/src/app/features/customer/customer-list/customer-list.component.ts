import { Component, OnInit } from '@angular/core';
import { RouterLink } from '@angular/router';
import { CardModule } from 'primeng/card';
import { TableModule } from 'primeng/table';
import { ButtonModule } from 'primeng/button';
import { ApiService } from '../../../core/services/api.service';
import { Customer } from '../../../core/models';

@Component({
  selector: 'app-customer-list',
  imports: [CardModule, TableModule, ButtonModule, RouterLink],
  template: `
    <div class="page-header">
      <div>
        <h2>Unified Customer Platform</h2>
        <p>360° view of customers, orders, and call history</p>
      </div>
    </div>
    <p-card>
      <p-table [value]="customers">
        <ng-template #header>
          <tr><th>Name</th><th>Phone</th><th>Email</th><th>Language</th><th></th></tr>
        </ng-template>
        <ng-template #body let-c>
          <tr>
            <td>{{ c.name }}</td>
            <td>{{ c.phone }}</td>
            <td>{{ c.email }}</td>
            <td>{{ c.language }}</td>
            <td><a pButton label="View 360" icon="pi pi-eye" [routerLink]="['/customers', c.id]" class="p-button-sm p-button-outlined"></a></td>
          </tr>
        </ng-template>
      </p-table>
    </p-card>
  `,
  styles: [`
    .page-header { margin-bottom: 1.5rem; }
    .page-header h2 { margin: 0; }
  `]
})
export class CustomerListComponent implements OnInit {
  customers: Customer[] = [];
  constructor(private api: ApiService) {}
  ngOnInit(): void { this.api.getCustomers().subscribe(c => this.customers = c); }
}
