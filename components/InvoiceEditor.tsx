import React, { useState } from 'react';
import { InvoiceData, LineItem, CompanySettings } from '../types';
import { CURRENCY_SYMBOLS } from '../constants';
import { PlusIcon, TrashIcon, SparklesIcon } from './Icons';
import { expandItemDescription, generateInvoiceTerms, generateThankYouNote } from '../services/geminiService';

interface InvoiceEditorProps {
  invoice: InvoiceData;
  settings: CompanySettings;
  onUpdate: (invoice: InvoiceData) => void;
}

export const InvoiceEditor: React.FC<InvoiceEditorProps> = ({ invoice, settings, onUpdate }) => {
  const [isGenerating, setIsGenerating] = useState(false);

  const handleClientChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    onUpdate({
      ...invoice,
      client: { ...invoice.client, [e.target.name]: e.target.value }
    });
  };

  const handleDetailsChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    onUpdate({ ...invoice, [e.target.name]: e.target.value });
  };

  const handleItemChange = (id: string, field: keyof LineItem, value: any) => {
    onUpdate({
      ...invoice,
      items: invoice.items.map(item => 
        item.id === id ? { ...item, [field]: value } : item
      )
    });
  };

  const addItem = () => {
    const newItem: LineItem = {
      id: Date.now().toString(),
      description: '',
      quantity: 1,
      price: 0
    };
    onUpdate({ ...invoice, items: [...invoice.items, newItem] });
  };

  const removeItem = (id: string) => {
    onUpdate({
      ...invoice,
      items: invoice.items.filter(item => item.id !== id)
    });
  };

  // AI Handlers
  const handleExpandDescription = async (id: string, currentDesc: string) => {
    if (!currentDesc) return;
    setIsGenerating(true);
    const expanded = await expandItemDescription(currentDesc);
    handleItemChange(id, 'description', expanded);
    setIsGenerating(false);
  };

  const handleGenerateTerms = async () => {
    setIsGenerating(true);
    const terms = await generateInvoiceTerms("generic business");
    onUpdate({ ...invoice, terms });
    setIsGenerating(false);
  };

  const handleGenerateNote = async () => {
    setIsGenerating(true);
    const notes = await generateThankYouNote(invoice.client.name);
    onUpdate({ ...invoice, notes });
    setIsGenerating(false);
  };

  return (
    <div className="space-y-8">
      {/* Client Details */}
      <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
        <h3 className="text-lg font-semibold text-gray-800 mb-4 border-b pb-2">Bill To</h3>
        <div className="grid grid-cols-1 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Client Name</label>
            <input
              type="text"
              name="name"
              value={invoice.client.name}
              onChange={handleClientChange}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-primary-500 outline-none"
              placeholder="Enter client name"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
            <input
              type="email"
              name="email"
              value={invoice.client.email}
              onChange={handleClientChange}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-primary-500 outline-none"
              placeholder="client@example.com"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Billing Address</label>
            <input
              type="text"
              name="address"
              value={invoice.client.address}
              onChange={handleClientChange}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-primary-500 outline-none"
              placeholder="Street, City, Zip"
            />
          </div>
        </div>
      </div>

      {/* Invoice Details */}
      <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
        <h3 className="text-lg font-semibold text-gray-800 mb-4 border-b pb-2">Invoice Details</h3>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Invoice No</label>
            <input
              type="text"
              name="number"
              value={invoice.number}
              onChange={handleDetailsChange}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-primary-500 outline-none"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">PO Number</label>
            <input
              type="text"
              name="poNumber"
              value={invoice.poNumber}
              onChange={handleDetailsChange}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-primary-500 outline-none"
              placeholder="Optional"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Date</label>
            <input
              type="date"
              name="date"
              value={invoice.date}
              onChange={handleDetailsChange}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-primary-500 outline-none"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Due Date</label>
            <input
              type="date"
              name="dueDate"
              value={invoice.dueDate}
              onChange={handleDetailsChange}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-primary-500 outline-none"
            />
          </div>
        </div>
      </div>

      {/* Line Items */}
      <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
        <div className="flex justify-between items-center mb-4 border-b pb-2">
          <h3 className="text-lg font-semibold text-gray-800">Items</h3>
          <span className="text-xs text-gray-400">Currency: {settings.currency}</span>
        </div>
        <div className="space-y-4">
          {invoice.items.map((item, index) => (
            <div key={item.id} className="flex flex-col md:flex-row gap-3 items-start md:items-end bg-gray-50 p-3 rounded-lg group relative">
              <div className="flex-grow w-full">
                <label className="block text-xs font-medium text-gray-500 mb-1">Description</label>
                <div className="relative">
                  <input
                    type="text"
                    value={item.description}
                    onChange={(e) => handleItemChange(item.id, 'description', e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-primary-500 outline-none pr-10"
                    placeholder="Item description"
                  />
                  {/* AI Smart Fill Button */}
                  <button
                    onClick={() => handleExpandDescription(item.id, item.description)}
                    disabled={isGenerating || !item.description}
                    className="absolute right-2 top-1/2 -translate-y-1/2 text-purple-500 hover:text-purple-700 disabled:opacity-30 transition-colors"
                    title="AI Expand Description"
                  >
                    <SparklesIcon className="w-4 h-4" />
                  </button>
                </div>
              </div>
              <div className="w-full md:w-24">
                <label className="block text-xs font-medium text-gray-500 mb-1">Qty</label>
                <input
                  type="number"
                  value={item.quantity}
                  onChange={(e) => handleItemChange(item.id, 'quantity', parseFloat(e.target.value))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-primary-500 outline-none"
                  min="0"
                />
              </div>
              <div className="w-full md:w-32">
                <label className="block text-xs font-medium text-gray-500 mb-1">Price</label>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 text-sm">{CURRENCY_SYMBOLS[settings.currency]}</span>
                  <input
                    type="number"
                    value={item.price}
                    onChange={(e) => handleItemChange(item.id, 'price', parseFloat(e.target.value))}
                    className="w-full pl-7 pr-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-primary-500 outline-none"
                    min="0"
                    step="0.01"
                  />
                </div>
              </div>
              <button
                onClick={() => removeItem(item.id)}
                className="p-2 text-red-500 hover:bg-red-50 rounded-md transition-colors mb-[1px]"
                title="Remove Item"
              >
                <TrashIcon className="w-5 h-5" />
              </button>
            </div>
          ))}
          <button
            onClick={addItem}
            className="w-full py-3 border-2 border-dashed border-gray-300 rounded-lg text-gray-500 hover:border-primary-500 hover:text-primary-500 flex items-center justify-center gap-2 transition-all font-medium"
          >
            <PlusIcon className="w-5 h-5" />
            Add Item
          </button>
        </div>
      </div>

      {/* Footer Notes */}
      <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
             <div className="flex justify-between items-center mb-2">
                <label className="block text-sm font-medium text-gray-700">Notes</label>
                <button 
                  onClick={handleGenerateNote} 
                  disabled={isGenerating}
                  className="text-xs text-purple-600 hover:text-purple-800 flex items-center gap-1 disabled:opacity-50"
                >
                  <SparklesIcon className="w-3 h-3" /> Auto-Write
                </button>
             </div>
            <textarea
              name="notes"
              value={invoice.notes}
              onChange={handleDetailsChange}
              rows={3}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-primary-500 outline-none resize-none"
            />
          </div>
          <div>
             <div className="flex justify-between items-center mb-2">
                <label className="block text-sm font-medium text-gray-700">Terms & Conditions</label>
                 <button 
                  onClick={handleGenerateTerms} 
                  disabled={isGenerating}
                  className="text-xs text-purple-600 hover:text-purple-800 flex items-center gap-1 disabled:opacity-50"
                >
                  <SparklesIcon className="w-3 h-3" /> Generate
                </button>
             </div>
            <textarea
              name="terms"
              value={invoice.terms}
              onChange={handleDetailsChange}
              rows={3}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-primary-500 outline-none resize-none"
            />
          </div>
        </div>
      </div>
    </div>
  );
};