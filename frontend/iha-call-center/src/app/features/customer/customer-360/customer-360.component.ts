import { Component, OnInit } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { DatePipe } from '@angular/common';
import { CardModule } from 'primeng/card';
import { TabsModule } from 'primeng/tabs';
import { TableModule } from 'primeng/table';
import { TagModule } from 'primeng/tag';
import { ApiService } from '../../../core/services/api.service';
import { CustomerDetail } from '../../../core/models';

@Component({
  selector: 'app-customer-360',
  imports: [DatePipe, CardModule, TabsModule, TableModule, TagModule],
  template: `
    @if (customer) {
      <div class="page-header">
        <div>
          <h2>{{ customer.name }}</h2>
          <p>{{ customer.phone }} · {{ customer.email }} · {{ customer.language }}</p>
        </div>
      </div>

      <p-tabs value="0">
        <p-tablist>
          <p-tab value="0">Profile</p-tab>
          <p-tab value="1">Orders</p-tab>
          <p-tab value="2">Call History</p-tab>
          <p-tab value="3">Notes</p-tab>
        </p-tablist>
        <p-tabpanels>
          <p-tabpanel value="0">
            <p-card>
              <div class="profile-grid">
                <div><label>Name</label><strong>{{ customer.name }}</strong></div>
                <div><label>Phone</label><strong>{{ customer.phone }}</strong></div>
                <div><label>Email</label><strong>{{ customer.email }}</strong></div>
                <div><label>Language</label><strong>{{ customer.language }}</strong></div>
              </div>
            </p-card>
          </p-tabpanel>
          <p-tabpanel value="1">
            <p-table [value]="customer.orders">
              <ng-template #header><tr><th>Order #</th><th>Status</th><th>Date</th><th>Items</th></tr></ng-template>
              <ng-template #body let-order>
                <tr>
                  <td>#{{ order.orderNumber }}</td>
                  <td><p-tag [value]="order.status" /></td>
                  <td>{{ order.orderDate | date:'dd-MMM-yyyy' }}</td>
                  <td>
                    @for (item of order.items; track item.id) {
                      <span class="item-chip">{{ item.productName }} ({{ item.status }})</span>
                    }
                  </td>
                </tr>
              </ng-template>
            </p-table>
          </p-tabpanel>
          <p-tabpanel value="2">
            <p-table [value]="customer.callHistory">
              <ng-template #header><tr><th>Date</th><th>Intent</th><th>Outcome</th><th>Agent</th><th>Notes</th></tr></ng-template>
              <ng-template #body let-call>
                <tr>
                  <td>{{ call.callTime | date:'dd-MMM-yyyy' }}</td>
                  <td>{{ call.intent }}</td>
                  <td>{{ call.outcome }}</td>
                  <td>{{ call.agentName }}</td>
                  <td>{{ call.agentNotes }}</td>
                </tr>
              </ng-template>
            </p-table>
          </p-tabpanel>
          <p-tabpanel value="3">
            @for (note of customer.notes; track note.id) {
              <div class="note-card">
                <strong>{{ note.agentName }}</strong>
                <small>{{ note.createdAt | date:'dd-MMM-yyyy HH:mm' }}</small>
                <p>{{ note.note }}</p>
              </div>
            } @empty {
              <p class="empty">No agent notes yet.</p>
            }
          </p-tabpanel>
        </p-tabpanels>
      </p-tabs>
    }
  `,
  styles: [`
    .page-header { margin-bottom: 1.5rem; }
    .page-header h2 { margin: 0; }
    .profile-grid { display: grid; grid-template-columns: repeat(2, 1fr); gap: 1rem; }
    .profile-grid label { display: block; color: #64748b; font-size: .85rem; }
    .item-chip { display: inline-block; background: #f1f5f9; padding: .2rem .5rem; border-radius: 6px; margin-right: .35rem; font-size: .85rem; }
    .note-card { background: #fff; border: 1px solid #e2e8f0; border-radius: 10px; padding: 1rem; margin-bottom: .75rem; }
    .note-card small { color: #64748b; margin-left: .5rem; }
    .empty { color: #64748b; }
  `]
})
export class Customer360Component implements OnInit {
  customer?: CustomerDetail;

  constructor(private route: ActivatedRoute, private api: ApiService) {}

  ngOnInit(): void {
    this.route.paramMap.subscribe(p => {
      const id = +(p.get('id') ?? 1);
      this.api.getCustomer(id).subscribe(c => this.customer = c);
    });
  }
}
