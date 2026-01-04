
export enum AppView {
  DASHBOARD = 'DASHBOARD',
  VOICE = 'VOICE',
  BILLS = 'BILLS',
  DOCTORS = 'DOCTORS',
  RESUME = 'RESUME',
  EMOTION = 'EMOTION',
  CHAT = 'CHAT',
  LOCATION = 'LOCATION'
}

export interface Bill {
  id: string;
  name: string;
  amount: number;
  dueDate: string;
  status: 'pending' | 'paid';
}

export interface Reminder {
  id: string;
  title: string;
  time: string;
}

export interface Doctor {
  name: string;
  specialty: string;
  distance: string;
  address: string;
  phone: string;
}

export interface BankAccount {
  id: string;
  bankName: string;
  accountNumber: string;
  balance: number;
  type: 'Savings' | 'Current';
  vpa?: string; // Real UPI ID
}
