import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../../environments/environment';
import {
  AgentDashboard,
  AssistConsole,
  CallLog,
  Customer,
  CustomerDetail,
  IncomingCall,
  LoginResponse,
  SupervisorDashboard
} from '../models';

@Injectable({ providedIn: 'root' })
export class ApiService {
  private base = environment.apiUrl;

  constructor(private http: HttpClient) {}

  login(username: string, password: string) {
    return this.http.post<LoginResponse>(`${this.base}/auth/login`, { username, password });
  }

  getCustomers() {
    return this.http.get<Customer[]>(`${this.base}/customers`);
  }

  getCustomer(id: number) {
    return this.http.get<CustomerDetail>(`${this.base}/customers/${id}`);
  }

  lookupCustomer(phone: string) {
    return this.http.get<IncomingCall>(`${this.base}/customers/lookup/${phone}`);
  }

  getAgentDashboard() {
    return this.http.get<AgentDashboard>(`${this.base}/dashboard/agent`);
  }

  getSupervisorDashboard() {
    return this.http.get<SupervisorDashboard>(`${this.base}/dashboard/supervisor`);
  }

  getActiveCalls() {
    return this.http.get<{ id: number; customer: string; intent: string; status: string }[]>(`${this.base}/calls/active`);
  }

  simulateCall(phone: string) {
    return this.http.post<IncomingCall>(`${this.base}/calls/simulate`, { phone });
  }

  acceptCall(id: number) {
    return this.http.post(`${this.base}/calls/${id}/accept`, {});
  }

  rejectCall(id: number) {
    return this.http.post(`${this.base}/calls/${id}/reject`, {});
  }

  getAssistConsole(customerId: number) {
    return this.http.get<AssistConsole>(`${this.base}/calls/${customerId}/assist`);
  }

  saveCallLog(payload: {
    customerId: number;
    activeCallId?: number;
    intent: string;
    outcome: string;
    agentNotes: string;
    durationSeconds: number;
  }) {
    return this.http.post<CallLog>(`${this.base}/calllogs`, payload);
  }

  getUsers() {
    return this.http.get<{ id: number; username: string; fullName: string; email: string; role: string; isActive: boolean }[]>(`${this.base}/users`);
  }

  createUser(payload: { username: string; password: string; fullName: string; email: string; role: string }) {
    return this.http.post(`${this.base}/users`, payload);
  }

  getSettings(category: string) {
    return this.http.get<{ values: Record<string, string> }>(`${this.base}/settings/${category}`);
  }

  saveSettings(category: string, values: Record<string, string>) {
    return this.http.put(`${this.base}/settings/${category}`, { values });
  }

  getOrders() {
    return this.http.get<unknown[]>(`${this.base}/orders`);
  }
}
