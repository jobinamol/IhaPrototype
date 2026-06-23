import { Component, OnInit } from '@angular/core';
import { CardModule } from 'primeng/card';
import { ChartModule } from 'primeng/chart';
import { TableModule } from 'primeng/table';
import { ApiService } from '../../../core/services/api.service';
import { SupervisorDashboard } from '../../../core/models';

@Component({
  selector: 'app-supervisor-dashboard',
  imports: [CardModule, ChartModule, TableModule],
  template: `
    <div class="page-header">
      <div>
        <h2>Supervisor Dashboard</h2>
        <p>Team performance and AI automation metrics</p>
      </div>
    </div>

    @if (data) {
      <div class="stats-grid">
        <p-card><div class="stat"><span>Total Calls</span><strong>{{ data.totalCalls }}</strong></div></p-card>
        <p-card><div class="stat success"><span>AI Resolved</span><strong>{{ data.aiResolved }}</strong></div></p-card>
        <p-card><div class="stat warn"><span>Escalated</span><strong>{{ data.escalated }}</strong></div></p-card>
        <p-card><div class="stat info"><span>AI Success Rate</span><strong>{{ data.aiSuccessRate }}%</strong></div></p-card>
      </div>

      <div class="charts-grid">
        <p-card header="Daily Call Volume">
          <p-chart type="bar" [data]="volumeChart" [options]="chartOptions" />
        </p-card>
        <p-card header="Escalation Reasons">
          <p-chart type="doughnut" [data]="escalationChart" [options]="chartOptions" />
        </p-card>
      </div>

      <p-card header="Agent Performance" styleClass="mt">
        <p-table [value]="data.agentPerformance">
          <ng-template #header><tr><th>Agent</th><th>Calls</th><th>Avg Duration</th></tr></ng-template>
          <ng-template #body let-row>
            <tr><td>{{ row.agent }}</td><td>{{ row.calls }}</td><td>{{ row.avgDuration }}</td></tr>
          </ng-template>
        </p-table>
      </p-card>
    }
  `,
  styles: [`
    .page-header { margin-bottom: 1.5rem; }
    .page-header h2 { margin: 0; }
    .stats-grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 1rem; margin-bottom: 1.5rem; }
    .stat span { color: #64748b; }
    .stat strong { font-size: 1.75rem; display: block; margin-top: .25rem; }
    .stat.success strong { color: #059669; }
    .stat.warn strong { color: #d97706; }
    .stat.info strong { color: #2563eb; }
    .charts-grid { display: grid; grid-template-columns: 1.2fr 1fr; gap: 1rem; }
    .mt { display: block; margin-top: 1rem; }
  `]
})
export class SupervisorDashboardComponent implements OnInit {
  data?: SupervisorDashboard;
  volumeChart: any;
  escalationChart: any;
  chartOptions = { plugins: { legend: { position: 'bottom' } }, maintainAspectRatio: false };

  constructor(private api: ApiService) {}

  ngOnInit(): void {
    this.api.getSupervisorDashboard().subscribe(d => {
      this.data = d;
      this.volumeChart = {
        labels: d.dailyCallVolume.map(x => x.date),
        datasets: [{ label: 'Calls', data: d.dailyCallVolume.map(x => x.count), backgroundColor: '#3b82f6' }]
      };
      this.escalationChart = {
        labels: d.escalationReasons.map(x => x.reason),
        datasets: [{ data: d.escalationReasons.map(x => x.count), backgroundColor: ['#ef4444', '#f59e0b', '#8b5cf6', '#06b6d4'] }]
      };
    });
  }
}
