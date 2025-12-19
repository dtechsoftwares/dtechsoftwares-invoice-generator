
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
    <div 
        id="invoice-render-target"
        className="bg-white shadow-lg w-full max-w-[210mm] min-h-[297mm] p-12 relative mx-auto print-container text-sm md:text-base overflow-hidden"
    >
      {/* Watermark - Correctly centered and scaled */}
      {settings.showWatermark && (
        <div 
            className="absolute inset-0 flex items-center justify-center pointer-events-none z-0 overflow-hidden"
            style={{ opacity: settings.watermarkOpacity }}
        >
          {settings.watermarkType === 'image' && settings.watermarkImageUrl ? (
             <img 
               src={settings.watermarkImageUrl} 
               alt="Watermark" 
               className="w-2/3 max-h-[50%] object-contain grayscale"
             />
          ) : (
            <h1 className="text-[10rem] font-black -rotate-45 uppercase select-none text-center leading-none text-gray-900/10 whitespace-nowrap">
              {settings.watermarkText || 'DRAFT'}
            </h1>
          )}
        </div>
      )}

      <div className="relative z-10 flex flex-col h-full justify-between">
        <div>
          {/* Header with improved Logo handling */}
          <div className="flex justify-between items-start mb-12 border-b border-gray-100 pb-8">
            <div className="w-1/2">
              {settings.logoUrl ? (
                <img 
                  src={settings.logoUrl} 
                  alt="Company Logo" 
                  className="h-20 object-contain mb-4 max-w-full block" 
                />
              ) : (
                <h1 className="text-3xl font-black mb-2 uppercase tracking-tight text-primary-600">
                  {settings.name}
                </h1>
              )}
              <div className="text-gray-500 text-xs space-y-1">
                <p className="font-bold text-gray-900 uppercase tracking-wide">{settings.name}</p>
                <p className="whitespace-pre-wrap leading-relaxed">{settings.address}</p>
                <p className="font-medium text-gray-400">{settings.email} • {settings.phone}</p>
              </div>
            </div>
            <div className="w-1/2 text-right">
              <h2 className="text-5xl font-black text-gray-100 uppercase mb-6 tracking-tighter">Invoice</h2>
              <div className="space-y-2 text-gray-600">
                <div className="flex justify-end gap-4">
                  <span className="font-bold text-gray-400 uppercase text-[10px] tracking-widest self-center">No</span>
                  <span className="font-mono text-gray-900">{invoice.number}</span>
                </div>
                <div className="flex justify-end gap-4">
                  <span className="font-bold text-gray-400 uppercase text-[10px] tracking-widest self-center">Issued</span>
                  <span className="text-gray-900">{invoice.date}</span>
                </div>
                <div className="flex justify-end gap-4">
                  <span className="font-bold text-gray-400 uppercase text-[10px] tracking-widest self-center">Due</span>
                  <span className="text-gray-900 font-bold">{invoice.dueDate}</span>
                </div>
                 {invoice.poNumber && (
                  <div className="flex justify-end gap-4">
                    <span className="font-bold text-gray-400 uppercase text-[10px] tracking-widest self-center">PO</span>
                    <span className="text-gray-900">{invoice.poNumber}</span>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Bill To */}
          <div className="mb-12 bg-gray-50/50 p-6 rounded-2xl border border-gray-100/50">
            <h3 className="text-primary-600 uppercase text-[10px] font-black tracking-[0.2em] mb-4">Recipient Details</h3>
            <div className="text-gray-800">
              <p className="text-2xl font-black text-gray-900 mb-1">{invoice.client.name || 'Client Name'}</p>
              <p className="text-gray-500 font-medium whitespace-pre-line leading-relaxed">{invoice.client.address || 'Client Address'}</p>
              <p className="text-primary-600 font-bold mt-2 text-sm">{invoice.client.email}</p>
            </div>
          </div>

          {/* Items Table */}
          <div className="mb-10">
            <table className="w-full">
              <thead>
                <tr className="border-b-2 border-gray-900">
                  <th className="text-left py-4 px-2 text-gray-900 font-black uppercase text-[10px] tracking-widest">Description</th>
                  <th className="text-right py-4 px-2 text-gray-900 font-black uppercase text-[10px] tracking-widest w-24">Qty</th>
                  <th className="text-right py-4 px-2 text-gray-900 font-black uppercase text-[10px] tracking-widest w-32">Rate</th>
                  <th className="text-right py-4 px-2 text-gray-900 font-black uppercase text-[10px] tracking-widest w-32">Amount</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {invoice.items.map((item) => (
                  <tr key={item.id} className="group">
                    <td className="py-5 px-2">
                      <p className="font-bold text-gray-900">{item.description || 'New Service Item'}</p>
                    </td>
                    <td className="py-5 px-2 text-right text-gray-500 font-mono">{item.quantity}</td>
                    <td className="py-5 px-2 text-right text-gray-500 font-mono">
                        {currencySymbol}{item.price.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                    </td>
                    <td className="py-5 px-2 text-right font-black text-gray-900">
                        {currencySymbol}{(item.quantity * item.price).toLocaleString(undefined, { minimumFractionDigits: 2 })}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Totals */}
          <div className="flex justify-end mb-16">
            <div className="w-1/2 lg:w-2/5 space-y-4">
              <div className="flex justify-between text-gray-400 font-bold text-xs uppercase tracking-wider">
                <span>Subtotal</span>
                <span className="text-gray-900">{currencySymbol}{subtotal.toLocaleString(undefined, { minimumFractionDigits: 2 })}</span>
              </div>
              <div className="flex justify-between text-gray-400 font-bold text-xs uppercase tracking-wider">
                <span>Tax ({settings.taxRate}%)</span>
                <span className="text-gray-900">{currencySymbol}{taxAmount.toLocaleString(undefined, { minimumFractionDigits: 2 })}</span>
              </div>
              <div className="flex justify-between items-center pt-5 border-t-4 border-gray-900">
                <span className="text-gray-900 font-black text-sm uppercase tracking-widest">Total Amount</span>
                <span className="text-3xl font-black text-primary-600">{currencySymbol}{total.toLocaleString(undefined, { minimumFractionDigits: 2 })}</span>
              </div>
            </div>
          </div>

          {/* Notes & Terms */}
          <div className="grid grid-cols-2 gap-12 border-t border-gray-100 pt-10">
            <div>
              <h4 className="font-black text-gray-900 mb-3 text-[10px] uppercase tracking-widest">Additional Notes</h4>
              <p className="text-gray-500 text-xs leading-relaxed italic">{invoice.notes || 'No additional notes provided.'}</p>
            </div>
            <div>
              <h4 className="font-black text-gray-900 mb-3 text-[10px] uppercase tracking-widest">Payment Terms</h4>
              <p className="text-gray-500 text-xs leading-relaxed">{invoice.terms || 'Standard 30-day payment terms apply.'}</p>
            </div>
          </div>
        </div>

        {/* Footer Branding */}
        <div className="mt-20 pt-8 border-t border-gray-100 flex justify-between items-center">
          <p className="text-gray-300 text-[9px] font-black tracking-[0.4em] uppercase">
            Official Invoice • DTECH SOFTWARES
          </p>
          <div className="flex gap-2">
            <div className="w-2 h-2 rounded-full bg-primary-200"></div>
            <div className="w-2 h-2 rounded-full bg-primary-400"></div>
            <div className="w-2 h-2 rounded-full bg-primary-600"></div>
          </div>
        </div>
      </div>
    </div>
  );
};
