export interface LoginResponse {
  token: string;
  username: string;
  fullName: string;
  role: string;
  userId: number;
}

export interface Customer {
  id: number;
  name: string;
  phone: string;
  email: string;
  language: string;
}

export interface OrderItem {
  id: number;
  productName: string;
  status: string;
}

export interface Order {
  id: number;
  orderNumber: string;
  status: string;
  orderDate: string;
  items: OrderItem[];
}

export interface CallLog {
  id: number;
  customerId: number;
  customerName: string;
  agentName?: string;
  callTime: string;
  durationSeconds: number;
  intent: string;
  outcome: string;
  agentNotes?: string;
}

export interface AgentNote {
  id: number;
  note: string;
  agentName: string;
  createdAt: string;
}

export interface CustomerDetail extends Customer {
  orders: Order[];
  callHistory: CallLog[];
  notes: AgentNote[];
}

export interface AgentDashboard {
  todaysCalls: number;
  aiResolved: number;
  escalated: number;
  queue: ActiveQueueItem[];
}

export interface ActiveQueueItem {
  id: number;
  customerId: number;
  customer: string;
  intent: string;
  status: string;
}

export interface IncomingCall {
  id: number;
  customerId: number;
  phone: string;
  customerName: string;
  latestOrder?: string;
  orderStatus?: string;
}

export interface AssistConsole {
  customer: Customer;
  aiSummary: string;
  customerQuestion: string;
  intent: string;
  latestOrders: Order[];
  previousCalls: CallLog[];
}

export interface SupervisorDashboard {
  totalCalls: number;
  aiResolved: number;
  escalated: number;
  aiSuccessRate: number;
  dailyCallVolume: { date: string; count: number }[];
  escalationReasons: { reason: string; count: number }[];
  agentPerformance: { agent: string; calls: number; avgDuration: string }[];
}
