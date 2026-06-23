import { Component, EventEmitter, Input, OnChanges, Output } from '@angular/core';
import { Router } from '@angular/router';
import { DialogModule } from 'primeng/dialog';
import { ButtonModule } from 'primeng/button';
import { ApiService } from '../../../core/services/api.service';
import { IncomingCall } from '../../../core/models';

@Component({
  selector: 'app-incoming-call',
  imports: [DialogModule, ButtonModule],
  template: `
    <p-dialog header="Incoming Call" [(visible)]="visible" [modal]="true" [closable]="false" [style]="{ width: '420px' }">
      <div class="call-popup">
        <div class="ringing"><i class="pi pi-phone"></i></div>
        <p class="phone">{{ call?.phone ?? '9876543210' }}</p>
        @if (call) {
          <div class="lookup">
            <div><label>Customer</label><strong>{{ call.customerName }}</strong></div>
            <div><label>Latest Order</label><strong>#{{ call.latestOrder ?? 'N/A' }}</strong></div>
            <div><label>Order Status</label><strong>{{ call.orderStatus ?? 'N/A' }}</strong></div>
          </div>
        }
      </div>
      <ng-template #footer>
        <p-button label="Reject" severity="danger" [outlined]="true" (onClick)="reject()" />
        <p-button label="Accept Call" icon="pi pi-check" (onClick)="accept()" />
      </ng-template>
    </p-dialog>
  `,
  styles: [`
    .call-popup { text-align: center; }
    .ringing i {
      font-size: 3rem; color: #059669; animation: pulse 1s infinite;
      background: #ecfdf5; padding: 1rem; border-radius: 50%;
    }
    @keyframes pulse { 0%,100% { transform: scale(1); } 50% { transform: scale(1.08); } }
    .phone { font-size: 1.5rem; font-weight: 700; margin: 1rem 0; }
    .lookup { text-align: left; background: #f8fafc; border-radius: 10px; padding: 1rem; }
    .lookup div { display: flex; justify-content: space-between; padding: .35rem 0; }
    .lookup label { color: #64748b; }
  `]
})
export class IncomingCallComponent implements OnChanges {
  @Input() visible = false;
  @Output() visibleChange = new EventEmitter<boolean>();
  @Output() accepted = new EventEmitter<IncomingCall>();

  call?: IncomingCall;

  constructor(private api: ApiService, private router: Router) {}

  ngOnChanges(): void {
    if (this.visible && !this.call) {
      this.api.simulateCall('9876543210').subscribe(c => this.call = c);
    }
  }

  accept(): void {
    if (!this.call) return;
    this.api.acceptCall(this.call.id).subscribe(() => {
      this.accepted.emit(this.call!);
      this.visibleChange.emit(false);
      this.router.navigate(['/agent/assist', this.call!.customerId || 1]);
    });
  }

  reject(): void {
    if (this.call) this.api.rejectCall(this.call.id).subscribe();
    this.visibleChange.emit(false);
  }
}
