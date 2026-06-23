import { Component, OnInit } from '@angular/core';
import { RouterLink } from '@angular/router';
import { CardModule } from 'primeng/card';
import { TableModule } from 'primeng/table';
import { TagModule } from 'primeng/tag';
import { ButtonModule } from 'primeng/button';
import { ApiService } from '../../../core/services/api.service';
import { AgentDashboard, IncomingCall } from '../../../core/models';
import { IncomingCallComponent } from '../incoming-call/incoming-call.component';

@Component({
  selector: 'app-agent-dashboard',
  imports: [CardModule, TableModule, TagModule, ButtonModule, RouterLink, IncomingCallComponent],
  template: `
    <div class="page-header">
      <div>
        <h2>Agent Dashboard</h2>
        <p>Monitor live calls and daily performance</p>
      </div>
      <p-button label="Simulate Incoming Call" icon="pi pi-phone" (onClick)="showIncoming = true" />
    </div>

    <div class="stats-grid">
      <p-card><div class="stat"><span>Today's Calls</span><strong>{{ dashboard?.todaysCalls ?? '—' }}</strong></div></p-card>
      <p-card><div class="stat success"><span>AI Resolved</span><strong>{{ dashboard?.aiResolved ?? '—' }}</strong></div></p-card>
      <p-card><div class="stat warn"><span>Escalated</span><strong>{{ dashboard?.escalated ?? '—' }}</strong></div></p-card>
    </div>

    <p-card header="Live Call Queue">
      <p-table [value]="dashboard?.queue ?? []" [paginator]="false">
        <ng-template #header>
          <tr><th>Customer</th><th>Intent</th><th>Status</th><th></th></tr>
        </ng-template>
        <ng-template #body let-row>
          <tr>
            <td>{{ row.customer }}</td>
            <td>{{ row.intent }}</td>
            <td><p-tag [value]="row.status" [severity]="statusSeverity(row.status)" /></td>
            <td><a pButton label="Assist" icon="pi pi-headphones" [routerLink]="['/agent/assist', row.customerId]" class="p-button-sm"></a></td>
          </tr>
        </ng-template>
      </p-table>
    </p-card>

    <app-incoming-call [(visible)]="showIncoming" (accepted)="onCallAccepted($event)" />
  `,
  styles: [`
    .page-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 1.5rem; }
    .page-header h2 { margin: 0; color: #0f172a; }
    .page-header p { margin: .25rem 0 0; color: #64748b; }
    .stats-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 1rem; margin-bottom: 1.5rem; }
    .stat { display: flex; flex-direction: column; gap: .35rem; }
    .stat span { color: #64748b; font-size: .9rem; }
    .stat strong { font-size: 2rem; color: #0f172a; }
    .stat.success strong { color: #059669; }
    .stat.warn strong { color: #d97706; }
  `]
})
export class AgentDashboardComponent implements OnInit {
  dashboard?: AgentDashboard;
  showIncoming = false;

  constructor(private api: ApiService) {}

  ngOnInit(): void {
    this.api.getAgentDashboard().subscribe(d => this.dashboard = d);
  }

  statusSeverity(status: string): 'success' | 'warn' | 'info' | 'danger' {
    if (status === 'Live') return 'success';
    if (status === 'Waiting') return 'warn';
    return 'info';
  }

  onCallAccepted(call: IncomingCall): void {
    this.showIncoming = false;
  }
}
