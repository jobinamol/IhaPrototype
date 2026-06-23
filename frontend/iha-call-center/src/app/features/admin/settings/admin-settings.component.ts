import { Component, OnInit, inject } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { CardModule } from 'primeng/card';
import { InputTextModule } from 'primeng/inputtext';
import { TextareaModule } from 'primeng/textarea';
import { ButtonModule } from 'primeng/button';
import { TabsModule } from 'primeng/tabs';
import { MessageModule } from 'primeng/message';
import { ApiService } from '../../../core/services/api.service';

@Component({
  selector: 'app-admin-settings',
  imports: [ReactiveFormsModule, CardModule, InputTextModule, TextareaModule, ButtonModule, TabsModule, MessageModule],
  template: `
    <div class="page-header">
      <div>
        <h2>System Settings</h2>
        <p>Configure integrations and AI preferences</p>
      </div>
    </div>

    <p-tabs value="0">
      <p-tablist>
        <p-tab value="0">Shopify</p-tab>
        <p-tab value="1">Xtend</p-tab>
        <p-tab value="2">AI Settings</p-tab>
      </p-tablist>
      <p-tabpanels>
        <p-tabpanel value="0">
          <p-card>
            <form [formGroup]="shopifyForm" (ngSubmit)="save('Shopify', shopifyForm)">
              <div class="field"><label>Store URL</label><input pInputText formControlName="StoreUrl" class="w-full" /></div>
              <div class="field"><label>Access Token</label><input pInputText formControlName="AccessToken" class="w-full" /></div>
              <p-button type="submit" label="Save Shopify Settings" icon="pi pi-save" />
            </form>
          </p-card>
        </p-tabpanel>
        <p-tabpanel value="1">
          <p-card>
            <form [formGroup]="xtendForm" (ngSubmit)="save('Xtend', xtendForm)">
              <div class="field"><label>API URL</label><input pInputText formControlName="ApiUrl" class="w-full" /></div>
              <div class="field"><label>SIP Details</label><textarea pTextarea formControlName="SipDetails" rows="3" class="w-full"></textarea></div>
              <p-button type="submit" label="Save Xtend Settings" icon="pi pi-save" />
            </form>
          </p-card>
        </p-tabpanel>
        <p-tabpanel value="2">
          <p-card>
            <form [formGroup]="aiForm" (ngSubmit)="save('AI', aiForm)">
              <div class="field"><label>Supported Languages (comma-separated)</label><input pInputText formControlName="SupportedLanguages" class="w-full" /></div>
              <p class="hint">Demo languages: Malayalam, English</p>
              <p-button type="submit" label="Save AI Settings" icon="pi pi-save" />
            </form>
          </p-card>
        </p-tabpanel>
      </p-tabpanels>
    </p-tabs>

    @if (saved) { <p-message severity="success" text="Settings saved" styleClass="mt-3" /> }
  `,
  styles: [`
    .page-header { margin-bottom: 1.5rem; }
    .page-header h2 { margin: 0; }
    .field { margin-bottom: 1rem; display: flex; flex-direction: column; gap: .35rem; }
    .hint { color: #64748b; font-size: .9rem; margin-bottom: 1rem; }
    .mt-3 { margin-top: 1rem; display: block; }
  `]
})
export class AdminSettingsComponent implements OnInit {
  private api = inject(ApiService);
  private fb = inject(FormBuilder);

  shopifyForm = this.fb.group({ StoreUrl: [''], AccessToken: [''] });
  xtendForm = this.fb.group({ ApiUrl: [''], SipDetails: [''] });
  aiForm = this.fb.group({ SupportedLanguages: ['Malayalam,English'] });
  saved = false;

  ngOnInit(): void {
    this.api.getSettings('Shopify').subscribe(s => this.shopifyForm.patchValue(s.values));
    this.api.getSettings('Xtend').subscribe(s => this.xtendForm.patchValue(s.values));
    this.api.getSettings('AI').subscribe(s => this.aiForm.patchValue(s.values));
  }

  save(category: string, form: FormGroup): void {
    this.api.saveSettings(category, form.getRawValue() as Record<string, string>).subscribe(() => {
      this.saved = true;
      setTimeout(() => this.saved = false, 3000);
    });
  }
}
