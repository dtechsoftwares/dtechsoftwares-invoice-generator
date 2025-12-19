
export enum Currency {
  USD = 'USD',
  EUR = 'EUR',
  GBP = 'GBP',
  INR = 'INR',
  CAD = 'CAD',
  AUD = 'AUD',
  JPY = 'JPY',
  GHS = 'GHS'
}

export enum UserRole {
  ADMIN = 'ADMIN',
  USER = 'USER'
}

export interface User {
  username: string;
  password?: string;
  role: UserRole;
}

export interface LineItem {
  id: string;
  description: string;
  quantity: number;
  price: number;
}

export interface CompanySettings {
  name: string;
  email: string;
  address: string;
  phone: string;
  logoUrl: string | null;
  watermarkText: string;
  watermarkType: 'text' | 'image';
  watermarkImageUrl: string | null;
  showWatermark: boolean;
  watermarkOpacity: number;
  currency: Currency;
  taxRate: number;
  accentColor: string;
  uiColor: string;
}

export interface ClientDetails {
  name: string;
  email: string;
  address: string;
}

export interface InvoiceData {
  number: string;
  date: string;
  dueDate: string;
  poNumber: string;
  client: ClientDetails;
  items: LineItem[];
  notes: string;
  terms: string;
}
