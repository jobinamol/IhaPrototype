import { Component, OnInit, inject } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { DatePipe } from '@angular/common';
import { FormBuilder, ReactiveFormsModule } from '@angular/forms';
import { CardModule } from 'primeng/card';
import { TableModule } from 'primeng/table';
import { TextareaModule } from 'primeng/textarea';
import { SelectModule } from 'primeng/select';
import { ButtonModule } from 'primeng/button';
import { MessageModule } from 'primeng/message';
import { ApiService } from '../../../core/services/api.service';
import { AssistConsole } from '../../../core/models';

@Component({
  selector: 'app-assist-console',
  imports: [DatePipe, ReactiveFormsModule, CardModule, TableModule, TextareaModule, SelectModule, ButtonModule, MessageModule],
  template: `
    <div class="page-header">
      <div>
        <h2>Agent Assist Console</h2>
        <p>AI-powered customer context and call resolution</p>
      </div>
    </div>

    @if (data) {
      <div class="grid">
        <div class="col-left">
          <p-card header="Customer Profile">
            <div class="profile">
              <div><label>Name</label><strong>{{ data.customer.name }}</strong></div>
              <div><label>Phone</label><strong>{{ data.customer.phone }}</strong></div>
              <div><label>Email</label><strong>{{ data.customer.email }}</strong></div>
            </div>
          </p-card>

          <p-card header="AI Summary" styleClass="mt">
            <div class="ai-box">
              <p><strong>Customer asked:</strong> "{{ data.customerQuestion }}"</p>
              <p><strong>Intent:</strong> {{ data.intent }}</p>
              <p>{{ data.aiSummary }}</p>
            </div>
          </p-card>
        </div>

        <div class="col-right">
          <p-card header="Latest Orders">
            <p-table [value]="data.latestOrders">
              <ng-template #header><tr><th>Order #</th><th>Status</th><th>Items</th></tr></ng-template>
              <ng-template #body let-order>
                <tr>
                  <td>{{ order.orderNumber }}</td>
                  <td>{{ order.status }}</td>
                  <td>{{ itemNames(order) }}</td>
                </tr>
              </ng-template>
            </p-table>
          </p-card>

          <p-card header="Previous Calls" styleClass="mt">
            <p-table [value]="data.previousCalls">
              <ng-template #header><tr><th>Date</th><th>Intent</th><th>Outcome</th></tr></ng-template>
              <ng-template #body let-call>
                <tr>
                  <td>{{ call.callTime | date:'dd-MMM-yyyy' }}</td>
                  <td>{{ call.intent }}</td>
                  <td>{{ call.outcome }}</td>
                </tr>
              </ng-template>
            </p-table>
          </p-card>

          <p-card header="Call Resolution" styleClass="mt">
            <form [formGroup]="form" (ngSubmit)="save()">
              <label>Agent Notes</label>
              <textarea pTextarea formControlName="agentNotes" rows="4" class="w-full mb-3"></textarea>
              <label>Call Outcome</label>
              <p-select formControlName="outcome" [options]="outcomes" optionLabel="label" optionValue="value" styleClass="w-full mb-3" />
              @if (saved) { <p-message severity="success" text="Call saved successfully" styleClass="mb-3" /> }
              <p-button type="submit" label="Save" icon="pi pi-save" [loading]="saving" />
            </form>
          </p-card>
        </div>
      </div>
    }
  `,
  styles: [`
    .page-header { margin-bottom: 1.5rem; }
    .page-header h2 { margin: 0; }
    .grid { display: grid; grid-template-columns: 1fr 1.4fr; gap: 1rem; }
    .profile div, .ai-box p { margin-bottom: .75rem; }
    .profile label { display: block; color: #64748b; font-size: .85rem; }
    .ai-box { background: #eff6ff; border-left: 4px solid #3b82f6; padding: 1rem; border-radius: 8px; }
    .mt { display: block; margin-top: 1rem; }
    label { display: block; margin-bottom: .35rem; color: #475569; }
  `]
})
export class AssistConsoleComponent implements OnInit {
  private fb = inject(FormBuilder);
  private route = inject(ActivatedRoute);
  private api = inject(ApiService);

  data?: AssistConsole;
  customerId = 1;
  saving = false;
  saved = false;
  outcomes = [
    { label: 'Resolved', value: 'Resolved' },
    { label: 'Pending', value: 'Pending' },
    { label: 'Escalated', value: 'Escalated' }
  ];

  form = this.fb.group({ agentNotes: [''], outcome: ['Resolved'] });

  ngOnInit(): void {
    this.route.paramMap.subscribe(p => {
      this.customerId = +(p.get('customerId') ?? 1);
      this.load();
    });
  }

  load(): void {
    this.api.getAssistConsole(this.customerId).subscribe(d => this.data = d);
  }

  itemNames(order: { items: { productName: string }[] }): string {
    return order.items.map(i => i.productName).join(', ');
  }

  save(): void {
    if (!this.data) return;
    this.saving = true;
    this.api.saveCallLog({
      customerId: this.data.customer.id,
      intent: this.data.intent,
      outcome: this.form.value.outcome!,
      agentNotes: this.form.value.agentNotes ?? '',
      durationSeconds: 180
    }).subscribe({
      next: () => { this.saving = false; this.saved = true; this.load(); },
      error: () => this.saving = false
    });
  }
}
