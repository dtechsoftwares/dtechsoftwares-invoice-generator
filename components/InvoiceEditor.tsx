
import React, { useState } from 'react';
import { InvoiceData, LineItem, CompanySettings, Currency } from '../types';
import { CURRENCY_SYMBOLS } from '../constants';
import { PlusIcon, TrashIcon, SparklesIcon, EyeIcon } from './Icons';
import { expandItemDescription, generateInvoiceTerms, generateThankYouNote } from '../services/geminiService';

interface InvoiceEditorProps {
  invoice: InvoiceData;
  settings: CompanySettings;
  onUpdate: (invoice: InvoiceData) => void;
  onSettingsUpdate: (settings: CompanySettings) => void;
}

export const InvoiceEditor: React.FC<InvoiceEditorProps> = ({ invoice, settings, onUpdate, onSettingsUpdate }) => {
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

  const handleGlobalSettingsChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value, type } = e.target;
    let newValue: any = value;
    
    if (type === 'checkbox') {
      newValue = (e.target as HTMLInputElement).checked;
    } else if (type === 'number') {
      newValue = parseFloat(value) || 0;
    }

    onSettingsUpdate({
      ...settings,
      [name]: newValue
    });
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>, field: 'logoUrl' | 'watermarkImageUrl') => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 2 * 1024 * 1024) {
        alert("File is too large. Please use an image under 2MB.");
        return;
      }
      const reader = new FileReader();
      reader.onloadend = () => {
        onSettingsUpdate({ ...settings, [field]: reader.result as string });
      };
      reader.readAsDataURL(file);
    }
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

  const handleExpandDescription = async (id: string, currentDesc: string) => {
    if (!currentDesc) return;
    setIsGenerating(true);
    const expanded = await expandItemDescription(currentDesc);
    handleItemChange(id, 'description', expanded);
    setIsGenerating(false);
  };

  const handleGenerateTerms = async () => {
    setIsGenerating(true);
    const terms = await generateInvoiceTerms(settings.name);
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
    <div className="space-y-8 pb-20">
      {/* 1. BRANDING STUDIO (Logo & Watermark Previews) */}
      <div className="bg-gray-900 text-white p-6 rounded-[2rem] shadow-2xl space-y-8 border border-white/5">
          <div className="flex items-center justify-between">
              <div>
                  <h3 className="text-xs font-black uppercase tracking-[0.2em] text-primary-400">Branding Studio</h3>
                  <p className="text-[10px] text-gray-500 font-bold uppercase mt-1">Logo & Security Overlays</p>
              </div>
              <div className="flex items-center gap-2 bg-gray-800/50 p-1.5 rounded-full border border-white/5">
                  <span className="text-[9px] font-bold text-gray-400 uppercase tracking-widest px-2">Watermark</span>
                  <div className="relative inline-block w-10 h-5">
                      <input 
                          type="checkbox" 
                          name="showWatermark" 
                          id="wm-studio-toggle" 
                          checked={settings.showWatermark}
                          onChange={handleGlobalSettingsChange}
                          className="sr-only peer"
                      />
                      <label htmlFor="wm-studio-toggle" className="absolute cursor-pointer inset-0 bg-gray-700 rounded-full transition peer-checked:bg-primary-500"></label>
                      <div className="absolute left-1 top-1 bg-white w-3 h-3 rounded-full transition transform peer-checked:translate-x-5"></div>
                  </div>
              </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Logo Preview Area */}
              <div className="space-y-3">
                  <div className="flex justify-between items-center">
                    <label className="text-[9px] font-black text-gray-500 uppercase tracking-widest ml-1">Company Logo</label>
                    {settings.logoUrl && (
                        <button onClick={() => onSettingsUpdate({...settings, logoUrl: null})} className="text-red-400 hover:text-red-300 text-[9px] font-bold uppercase">Remove</button>
                    )}
                  </div>
                  <div className="group relative h-32 bg-gray-800/50 rounded-2xl border-2 border-dashed border-gray-700 flex flex-col items-center justify-center p-4 transition-all hover:border-primary-500/50 hover:bg-gray-800">
                      {settings.logoUrl ? (
                          <img src={settings.logoUrl} alt="Logo Preview" className="max-h-full max-w-full object-contain animate-fadeIn" />
                      ) : (
                          <div className="text-center space-y-2">
                              <div className="w-10 h-10 bg-gray-700 rounded-full mx-auto flex items-center justify-center text-gray-500">
                                  <PlusIcon className="w-5 h-5" />
                              </div>
                              <span className="block text-[8px] font-black text-gray-600 uppercase tracking-widest">No Logo Set</span>
                          </div>
                      )}
                      <label className="absolute inset-0 cursor-pointer flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity bg-gray-900/60 rounded-2xl backdrop-blur-[2px]">
                          <span className="bg-white text-gray-900 px-4 py-2 rounded-xl text-[9px] font-black uppercase tracking-widest shadow-xl">
                              {settings.logoUrl ? 'Change Image' : 'Upload Logo'}
                          </span>
                          <input type="file" className="hidden" accept="image/*" onChange={(e) => handleImageUpload(e, 'logoUrl')} />
                      </label>
                  </div>
              </div>

              {/* Watermark Preview Area */}
              <div className="space-y-3">
                  <div className="flex justify-between items-center">
                    <label className="text-[9px] font-black text-gray-500 uppercase tracking-widest ml-1">Watermark Asset</label>
                    {settings.watermarkImageUrl && settings.watermarkType === 'image' && (
                        <button onClick={() => onSettingsUpdate({...settings, watermarkImageUrl: null})} className="text-red-400 hover:text-red-300 text-[9px] font-bold uppercase">Clear</button>
                    )}
                  </div>
                  <div className={`group relative h-32 bg-gray-800/50 rounded-2xl border-2 border-dashed border-gray-700 flex flex-col items-center justify-center p-4 transition-all ${settings.showWatermark ? 'border-primary-500/30' : 'opacity-40 grayscale pointer-events-none'}`}>
                      {settings.watermarkType === 'image' ? (
                          settings.watermarkImageUrl ? (
                              <img src={settings.watermarkImageUrl} alt="Watermark Preview" className="max-h-full max-w-full object-contain grayscale opacity-40 animate-fadeIn" />
                          ) : (
                              <div className="text-center space-y-2">
                                  <div className="w-10 h-10 bg-gray-700 rounded-full mx-auto flex items-center justify-center text-gray-500">
                                      <PlusIcon className="w-5 h-5" />
                                  </div>
                                  <span className="block text-[8px] font-black text-gray-600 uppercase tracking-widest">Upload Asset</span>
                              </div>
                          )
                      ) : (
                          <div className="text-center">
                              <span className="text-2xl font-black text-gray-700 uppercase -rotate-12 block select-none border-2 border-gray-700 px-4 py-1 rounded">
                                  {settings.watermarkText || 'DRAFT'}
                              </span>
                          </div>
                      )}
                      
                      {settings.watermarkType === 'image' && (
                        <label className="absolute inset-0 cursor-pointer flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity bg-gray-900/60 rounded-2xl backdrop-blur-[2px]">
                            <span className="bg-white text-gray-900 px-4 py-2 rounded-xl text-[9px] font-black uppercase tracking-widest shadow-xl">
                                Select Image
                            </span>
                            <input type="file" className="hidden" accept="image/*" onChange={(e) => handleImageUpload(e, 'watermarkImageUrl')} />
                        </label>
                      )}
                  </div>
              </div>
          </div>

          {/* Configuration Grid */}
          <div className="grid grid-cols-2 gap-4 pt-4 border-t border-white/5">
              <div className="space-y-1.5">
                  <label className="block text-[9px] font-bold text-gray-500 uppercase tracking-widest ml-1">Currency</label>
                  <select
                    name="currency"
                    value={settings.currency}
                    onChange={handleGlobalSettingsChange}
                    className="w-full px-3 py-2.5 bg-gray-800 border border-gray-700 rounded-xl focus:ring-2 focus:ring-primary-500 outline-none font-bold text-xs transition-all text-white shadow-inner"
                  >
                    {Object.values(Currency).map((c) => (
                      <option key={c} value={c}>{c} ({CURRENCY_SYMBOLS[c]})</option>
                    ))}
                  </select>
              </div>
              <div className="space-y-1.5">
                  <label className="block text-[9px] font-bold text-gray-500 uppercase tracking-widest ml-1">Tax Rate %</label>
                  <input
                    type="number"
                    name="taxRate"
                    value={settings.taxRate}
                    onChange={handleGlobalSettingsChange}
                    step="0.1"
                    className="w-full px-3 py-2.5 bg-gray-800 border border-gray-700 rounded-xl focus:ring-2 focus:ring-primary-500 outline-none font-bold text-xs transition-all text-white shadow-inner"
                  />
              </div>
          </div>

          {/* Live Watermark Refinements */}
          {settings.showWatermark && (
            <div className="animate-fadeIn pt-4 border-t border-white/5 space-y-6">
               <div className="flex bg-gray-800 p-1.5 rounded-2xl border border-white/5">
                  <button 
                    onClick={() => onSettingsUpdate({...settings, watermarkType: 'text'})}
                    className={`flex-1 py-2 text-[8px] font-black uppercase rounded-xl transition-all ${settings.watermarkType === 'text' ? 'bg-primary-600 text-white shadow-lg' : 'text-gray-500 hover:text-gray-400'}`}
                  >
                    Use Text Legend
                  </button>
                  <button 
                    onClick={() => onSettingsUpdate({...settings, watermarkType: 'image'})}
                    className={`flex-1 py-2 text-[8px] font-black uppercase rounded-xl transition-all ${settings.watermarkType === 'image' ? 'bg-primary-600 text-white shadow-lg' : 'text-gray-500 hover:text-gray-400'}`}
                  >
                    Use Image Overlay
                  </button>
               </div>

               {settings.watermarkType === 'text' && (
                  <div className="animate-fadeIn">
                    <label className="block text-[9px] font-bold text-gray-500 uppercase tracking-widest mb-2 ml-1">Overlay Phrase</label>
                    <input
                        type="text"
                        name="watermarkText"
                        value={settings.watermarkText}
                        onChange={handleGlobalSettingsChange}
                        className="w-full px-4 py-3 bg-gray-800 border border-gray-700 rounded-2xl focus:ring-2 focus:ring-primary-500 outline-none font-black text-xs text-primary-400 placeholder-gray-600 uppercase tracking-[0.2em]"
                        placeholder="e.g. DRAFT"
                    />
                  </div>
               )}

               <div className="space-y-3">
                    <div className="flex justify-between items-center">
                        <label className="text-[9px] font-black text-gray-500 uppercase tracking-widest ml-1">Overlay Opacity</label>
                        <span className="text-[10px] font-black text-primary-400">{Math.round(settings.watermarkOpacity * 100)}%</span>
                    </div>
                    <input 
                        type="range" 
                        min="1" 
                        max="50" 
                        value={settings.watermarkOpacity * 100} 
                        onChange={(e) => onSettingsUpdate({...settings, watermarkOpacity: parseInt(e.target.value)/100})}
                        className="w-full h-1.5 bg-gray-800 rounded-full appearance-none cursor-pointer accent-primary-500"
                    />
               </div>
            </div>
          )}
      </div>

      {/* 2. Bill To */}
      <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
        <h3 className="text-sm font-black text-gray-900 uppercase tracking-widest mb-6 flex items-center gap-2">
            <span className="w-1.5 h-4 bg-primary-600 rounded-full"></span>
            Recipient Info
        </h3>
        <div className="grid grid-cols-1 gap-4">
          <div>
            <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1.5 ml-1">Client Name</label>
            <input
              type="text"
              name="name"
              value={invoice.client.name}
              onChange={handleClientChange}
              className="w-full px-4 py-2.5 bg-gray-50 border border-gray-100 rounded-xl focus:ring-2 focus:ring-primary-500 outline-none font-medium transition-all"
              placeholder="Full Name"
            />
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
                <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1.5 ml-1">Email</label>
                <input
                type="email"
                name="email"
                value={invoice.client.email}
                onChange={handleClientChange}
                className="w-full px-4 py-2.5 bg-gray-50 border border-gray-100 rounded-xl focus:ring-2 focus:ring-primary-500 outline-none font-medium transition-all"
                placeholder="client@email.com"
                />
            </div>
            <div>
                <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1.5 ml-1">Address</label>
                <input
                type="text"
                name="address"
                value={invoice.client.address}
                onChange={handleClientChange}
                className="w-full px-4 py-2.5 bg-gray-50 border border-gray-100 rounded-xl focus:ring-2 focus:ring-primary-500 outline-none font-medium transition-all"
                placeholder="Street, City, Country"
                />
            </div>
          </div>
        </div>
      </div>

      {/* 3. Document Info */}
      <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
        <h3 className="text-sm font-black text-gray-900 uppercase tracking-widest mb-6 flex items-center gap-2">
            <span className="w-1.5 h-4 bg-primary-600 rounded-full"></span>
            Invoice Detail
        </h3>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1.5 ml-1">Serial Number</label>
            <input
              type="text"
              name="number"
              value={invoice.number}
              onChange={handleDetailsChange}
              className="w-full px-4 py-2.5 bg-gray-50 border border-gray-100 rounded-xl focus:ring-2 focus:ring-primary-500 outline-none font-bold text-gray-800 transition-all"
            />
          </div>
          <div>
            <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1.5 ml-1">PO Reference</label>
            <input
              type="text"
              name="poNumber"
              value={invoice.poNumber}
              onChange={handleDetailsChange}
              className="w-full px-4 py-2.5 bg-gray-50 border border-gray-100 rounded-xl focus:ring-2 focus:ring-primary-500 outline-none font-medium transition-all"
              placeholder="Optional"
            />
          </div>
          <div>
            <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1.5 ml-1">Issue Date</label>
            <input
              type="date"
              name="date"
              value={invoice.date}
              onChange={handleDetailsChange}
              className="w-full px-4 py-2.5 bg-gray-50 border border-gray-100 rounded-xl focus:ring-2 focus:ring-primary-500 outline-none font-medium transition-all"
            />
          </div>
          <div>
            <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1.5 ml-1">Payment Due</label>
            <input
              type="date"
              name="dueDate"
              value={invoice.dueDate}
              onChange={handleDetailsChange}
              className="w-full px-4 py-2.5 bg-gray-50 border border-gray-100 rounded-xl focus:ring-2 focus:ring-primary-500 outline-none font-bold text-primary-600 transition-all"
            />
          </div>
        </div>
      </div>

      {/* 4. Line Items */}
      <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
        <div className="flex justify-between items-center mb-6">
          <h3 className="text-sm font-black text-gray-900 uppercase tracking-widest flex items-center gap-2">
              <span className="w-1.5 h-4 bg-primary-600 rounded-full"></span>
              Itemized Billing
          </h3>
          <span className="text-[10px] font-black text-gray-300 uppercase tracking-[0.2em]">{CURRENCY_SYMBOLS[settings.currency]}</span>
        </div>
        <div className="space-y-4">
          {invoice.items.map((item) => (
            <div key={item.id} className="flex flex-col gap-3 p-4 bg-gray-50/50 rounded-2xl border border-gray-100 relative group animate-fadeIn">
              <div className="flex-grow w-full">
                <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1.5 ml-1">Service / Item</label>
                <div className="relative">
                  <input
                    type="text"
                    value={item.description}
                    onChange={(e) => handleItemChange(item.id, 'description', e.target.value)}
                    className="w-full px-4 py-2.5 bg-white border border-gray-100 rounded-xl focus:ring-2 focus:ring-primary-500 outline-none font-medium transition-all pr-12"
                    placeholder="Describe service..."
                  />
                  <button
                    onClick={() => handleExpandDescription(item.id, item.description)}
                    disabled={isGenerating || !item.description}
                    className="absolute right-2 top-1/2 -translate-y-1/2 p-2 text-primary-500 hover:bg-primary-50 rounded-lg disabled:opacity-30 transition-all"
                    title="AI Expand"
                  >
                    <SparklesIcon className="w-4 h-4" />
                  </button>
                </div>
              </div>
              <div className="flex gap-3">
                <div className="w-24">
                    <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1.5 ml-1">Qty</label>
                    <input
                    type="number"
                    value={item.quantity}
                    onChange={(e) => handleItemChange(item.id, 'quantity', parseFloat(e.target.value) || 0)}
                    className="w-full px-4 py-2.5 bg-white border border-gray-100 rounded-xl focus:ring-2 focus:ring-primary-500 outline-none font-bold"
                    min="0"
                    />
                </div>
                <div className="flex-grow">
                    <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1.5 ml-1">Unit Price</label>
                    <div className="relative">
                    <span className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 text-xs font-bold">{CURRENCY_SYMBOLS[settings.currency]}</span>
                    <input
                        type="number"
                        value={item.price}
                        onChange={(e) => handleItemChange(item.id, 'price', parseFloat(e.target.value) || 0)}
                        className="w-full pl-9 pr-4 py-2.5 bg-white border border-gray-100 rounded-xl focus:ring-2 focus:ring-primary-500 outline-none font-bold"
                        min="0"
                        step="0.01"
                    />
                    </div>
                </div>
                <button
                    onClick={() => removeItem(item.id)}
                    className="self-end p-2.5 text-red-400 hover:text-red-600 hover:bg-red-50 rounded-xl transition-all"
                >
                    <TrashIcon className="w-5 h-5" />
                </button>
              </div>
            </div>
          ))}
          <button
            onClick={addItem}
            className="w-full py-4 border-2 border-dashed border-gray-200 rounded-2xl text-gray-400 hover:border-primary-400 hover:text-primary-600 hover:bg-primary-50 flex items-center justify-center gap-2 transition-all font-black text-xs uppercase tracking-widest"
          >
            <PlusIcon className="w-5 h-5" />
            Add Row
          </button>
        </div>
      </div>
    </div>
  );
};
