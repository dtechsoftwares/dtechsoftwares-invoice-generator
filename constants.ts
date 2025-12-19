
import { CompanySettings, InvoiceData, Currency } from './types';

export const THEME_COLORS: Record<string, Record<number, string>> = {
  Blue: {
    50: '#eff6ff',
    100: '#dbeafe',
    200: '#bfdbfe',
    300: '#93c5fd',
    400: '#60a5fa',
    500: '#3b82f6',
    600: '#2563eb',
    700: '#1d4ed8',
    800: '#1e40af',
    900: '#1e3a8a',
  },
  Purple: {
    50: '#faf5ff',
    100: '#f3e8ff',
    200: '#e9d5ff',
    300: '#d8b4fe',
    400: '#c084fc',
    500: '#a855f7',
    600: '#9333ea',
    700: '#7e22ce',
    800: '#6b21a8',
    900: '#581c87',
  },
  Green: {
    50: '#f0fdf4',
    100: '#dcfce7',
    200: '#bbf7d0',
    300: '#86efac',
    400: '#4ade80',
    500: '#22c55e',
    600: '#16a34a',
    700: '#15803d',
    800: '#166534',
    900: '#14532d',
  },
  Amber: {
    50: '#fffbeb',
    100: '#fef3c7',
    200: '#fde68a',
    300: '#fcd34d',
    400: '#fbbf24',
    500: '#f59e0b',
    600: '#d97706',
    700: '#b45309',
    800: '#92400e',
    900: '#78350f',
  },
  Rose: {
    50: '#fff1f2',
    100: '#ffe4e6',
    200: '#fecdd3',
    300: '#fda4af',
    400: '#fb7185',
    500: '#f43f5e',
    600: '#e11d48',
    700: '#be123c',
    800: '#9f1239',
    900: '#881337',
  },
  Slate: {
    50: '#f8fafc',
    100: '#f1f5f9',
    200: '#e2e8f0',
    300: '#cbd5e1',
    400: '#94a3b8',
    500: '#64748b',
    600: '#475569',
    700: '#334155',
    800: '#1e293b',
    900: '#0f172a',
  }
};

export const DEFAULT_COMPANY_SETTINGS: CompanySettings = {
  name: 'DTECH SOFTWARES',
  email: 'billing@dtechsoftwares.com',
  address: '123 Tech Park, Silicon Valley, CA 94025',
  phone: '+1 (555) 123-4567',
  logoUrl: null,
  watermarkText: 'CONFIDENTIAL',
  watermarkType: 'text',
  watermarkImageUrl: null,
  showWatermark: false,
  watermarkOpacity: 0.15,
  currency: Currency.USD,
  taxRate: 10,
  accentColor: '#2563eb', // Blue-600
  uiColor: 'Blue'
};

export const DEFAULT_INVOICE_DATA: InvoiceData = {
  number: 'INV-001',
  date: new Date().toISOString().split('T')[0],
  dueDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
  poNumber: '',
  client: {
    name: '',
    email: '',
    address: ''
  },
  items: [
    {
      id: '1',
      description: 'Software Development Services',
      quantity: 1,
      price: 150.00
    }
  ],
  notes: 'Thank you for your business!',
  terms: 'Payment is due within 15 days.'
};

export const CURRENCY_SYMBOLS: Record<Currency, string> = {
  [Currency.USD]: '$',
  [Currency.EUR]: '€',
  [Currency.GBP]: '£',
  [Currency.INR]: '₹',
  [Currency.CAD]: 'C$',
  [Currency.AUD]: 'A$',
  [Currency.JPY]: '¥',
  [Currency.GHS]: 'GH₵'
};
