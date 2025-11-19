import React from 'react';
import { InvoiceData, CompanySettings } from '../types';
import { CURRENCY_SYMBOLS } from '../constants';

interface InvoicePreviewProps {
  invoice: InvoiceData;
  settings: CompanySettings;
}

export const InvoicePreview: React.FC<InvoicePreviewProps> = ({ invoice, settings }) => {
  const currencySymbol = CURRENCY_SYMBOLS[settings.currency] || '$';

  const subtotal = invoice.items.reduce((acc, item) => acc + (item.quantity * item.price), 0);
  const taxAmount = subtotal * (settings.taxRate / 100);
  const total = subtotal + taxAmount;

  return (
    <div className="bg-white shadow-lg w-full max-w-[210mm] min-h-[297mm] p-12 relative mx-auto print-container text-sm md:text-base">
      {/* Watermark */}
      {settings.showWatermark && (
        <div 
            className="absolute inset-0 flex items-center justify-center pointer-events-none overflow-hidden z-0"
            style={{ opacity: settings.watermarkOpacity }}
        >
          {settings.watermarkType === 'image' && settings.watermarkImageUrl ? (
             <img 
               src={settings.watermarkImageUrl} 
               alt="Watermark" 
               className="w-3/4 h-3/4 object-contain grayscale"
             />
          ) : (
            <h1 className="text-8xl font-black text-gray-100 -rotate-45 uppercase select-none text-center break-words max-w-full" style={{ color: '#000' }}>
              {settings.watermarkText || 'DRAFT'}
            </h1>
          )}
        </div>
      )}

      <div className="relative z-10 flex flex-col h-full justify-between">
        <div>
          {/* Header */}
          <div className="flex justify-between items-start mb-12 border-b pb-8">
            <div className="w-1/2">
              {settings.logoUrl ? (
                <img 
                  src={settings.logoUrl} 
                  alt="Company Logo" 
                  className="h-20 object-contain mb-4 max-w-[200px]" 
                />
              ) : (
                <h1 className="text-3xl font-bold text-gray-800 mb-2 uppercase tracking-tight" style={{ color: settings.accentColor }}>
                  {settings.name}
                </h1>
              )}
              <div className="text-gray-500 text-sm space-y-1">
                <p className="font-medium text-gray-900">{settings.name}</p>
                <p className="whitespace-pre-wrap">{settings.address}</p>
                <p>{settings.email}</p>
                <p>{settings.phone}</p>
              </div>
            </div>
            <div className="w-1/2 text-right">
              <h2 className="text-4xl font-light text-gray-300 uppercase mb-6">Invoice</h2>
              <div className="space-y-2 text-gray-600">
                <div className="flex justify-end gap-4">
                  <span className="font-semibold">Invoice No:</span>
                  <span>{invoice.number}</span>
                </div>
                <div className="flex justify-end gap-4">
                  <span className="font-semibold">Date:</span>
                  <span>{invoice.date}</span>
                </div>
                <div className="flex justify-end gap-4">
                  <span className="font-semibold">Due Date:</span>
                  <span>{invoice.dueDate}</span>
                </div>
                 {invoice.poNumber && (
                  <div className="flex justify-end gap-4">
                    <span className="font-semibold">PO Number:</span>
                    <span>{invoice.poNumber}</span>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Bill To */}
          <div className="mb-12">
            <h3 className="text-gray-400 uppercase text-xs font-bold tracking-wider mb-3">Bill To</h3>
            <div className="text-gray-800">
              <p className="text-xl font-semibold mb-1">{invoice.client.name || 'Client Name'}</p>
              <p className="text-gray-600 whitespace-pre-line">{invoice.client.address || 'Client Address'}</p>
              <p className="text-gray-600 mt-1">{invoice.client.email}</p>
            </div>
          </div>

          {/* Items Table */}
          <div className="mb-8">
            <table className="w-full">
              <thead>
                <tr className="border-b-2 border-gray-100">
                  <th className="text-left py-3 px-2 text-gray-500 font-semibold uppercase text-xs">Description</th>
                  <th className="text-right py-3 px-2 text-gray-500 font-semibold uppercase text-xs w-24">Qty</th>
                  <th className="text-right py-3 px-2 text-gray-500 font-semibold uppercase text-xs w-32">Price</th>
                  <th className="text-right py-3 px-2 text-gray-500 font-semibold uppercase text-xs w-32">Amount</th>
                </tr>
              </thead>
              <tbody>
                {invoice.items.map((item) => (
                  <tr key={item.id} className="border-b border-gray-50">
                    <td className="py-4 px-2 text-gray-700">
                      <p className="font-medium">{item.description}</p>
                    </td>
                    <td className="py-4 px-2 text-right text-gray-600">{item.quantity}</td>
                    <td className="py-4 px-2 text-right text-gray-600">
                        {currencySymbol}{item.price.toFixed(2)}
                    </td>
                    <td className="py-4 px-2 text-right font-semibold text-gray-800">
                        {currencySymbol}{(item.quantity * item.price).toFixed(2)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Totals */}
          <div className="flex justify-end mb-12">
            <div className="w-1/2 lg:w-1/3 space-y-3">
              <div className="flex justify-between text-gray-600">
                <span>Subtotal</span>
                <span>{currencySymbol}{subtotal.toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-gray-600">
                <span>Tax ({settings.taxRate}%)</span>
                <span>{currencySymbol}{taxAmount.toFixed(2)}</span>
              </div>
              <div className="flex justify-between items-center pt-3 border-t-2 border-gray-100 text-xl font-bold text-gray-900">
                <span>Total</span>
                <span style={{ color: settings.accentColor }}>{currencySymbol}{total.toFixed(2)}</span>
              </div>
            </div>
          </div>

          {/* Notes & Terms */}
          <div className="grid grid-cols-2 gap-8 border-t pt-8">
            <div>
              <h4 className="font-bold text-gray-700 mb-2 text-sm uppercase">Notes</h4>
              <p className="text-gray-500 text-sm leading-relaxed">{invoice.notes}</p>
            </div>
            <div>
              <h4 className="font-bold text-gray-700 mb-2 text-sm uppercase">Terms & Conditions</h4>
              <p className="text-gray-500 text-sm leading-relaxed">{invoice.terms}</p>
            </div>
          </div>
        </div>

        {/* Footer Branding */}
        <div className="mt-12 pt-6 border-t border-gray-100 text-center">
          <p className="text-gray-400 text-xs font-semibold tracking-widest uppercase">
            Powered by : DTECHSOFTWARES
          </p>
        </div>
      </div>
    </div>
  );
};