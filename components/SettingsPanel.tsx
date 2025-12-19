
import React from 'react';
import { CompanySettings, Currency, User, UserRole } from '../types';
import { UserManagement } from './UserManagement';
import { LockIcon, TrashIcon, SparklesIcon, UserIcon } from './Icons';
import { THEME_COLORS } from '../constants';

interface SettingsPanelProps {
  settings: CompanySettings;
  onUpdate: (settings: CompanySettings) => void;
  currentUser: User | null;
}

export const SettingsPanel: React.FC<SettingsPanelProps> = ({ settings, onUpdate, currentUser }) => {
  const isAdmin = currentUser?.role === UserRole.ADMIN;

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value, type } = e.target;
    const checked = (e.target as HTMLInputElement).checked;

    onUpdate({
      ...settings,
      [name]: type === 'checkbox' ? checked : (type === 'number' ? (parseFloat(value) || 0) : value)
    });
  };

  const handleLogoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 2 * 1024 * 1024) {
        alert("Logo file is too large. Please use an image under 2MB.");
        return;
      }
      const reader = new FileReader();
      reader.onloadend = () => {
        onUpdate({ ...settings, logoUrl: reader.result as string });
      };
      reader.readAsDataURL(file);
    }
  };

  const handleWatermarkUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        onUpdate({ ...settings, watermarkImageUrl: reader.result as string });
      };
      reader.readAsDataURL(file);
    }
  };

  const handleOpacityChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    onUpdate({ ...settings, watermarkOpacity: parseFloat(e.target.value) / 100 });
  };

  return (
    <div className="space-y-8 pb-10">
      
      {/* 1. Interface / Theme */}
      <section className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6 overflow-hidden">
        <div className="flex items-center gap-3 mb-6">
            <div className="w-8 h-8 rounded-lg bg-primary-50 flex items-center justify-center text-primary-600">
                <SparklesIcon className="w-5 h-5" />
            </div>
            <div>
                <h3 className="text-lg font-black text-gray-900 leading-none tracking-tight uppercase text-xs">Application Theme</h3>
                <p className="text-[10px] text-gray-400 font-bold mt-1 uppercase tracking-wider">Workspace Color palette</p>
            </div>
        </div>
        
        <div className="grid grid-cols-1 gap-6">
            <div>
                <div className="flex flex-wrap gap-4">
                    {Object.keys(THEME_COLORS).map((colorName) => (
                        <button
                            key={colorName}
                            onClick={() => onUpdate({ ...settings, uiColor: colorName })}
                            className={`group relative w-12 h-12 rounded-2xl flex items-center justify-center transition-all ${settings.uiColor === colorName ? 'ring-4 ring-offset-2 ring-primary-200 scale-110 shadow-lg' : 'hover:scale-105 opacity-60 hover:opacity-100'}`}
                            style={{ backgroundColor: THEME_COLORS[colorName][500] }}
                            title={colorName}
                        >
                            {settings.uiColor === colorName && (
                                <div className="bg-white/30 p-1.5 rounded-full backdrop-blur-sm">
                                    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-white" viewBox="0 0 20 20" fill="currentColor">
                                        <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                                    </svg>
                                </div>
                            )}
                        </button>
                    ))}
                </div>
            </div>
        </div>
      </section>

      {/* 2. Global Branding (Admin Only) */}
      <section className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6 relative">
        {!isAdmin && (
            <div className="absolute inset-0 z-20 bg-white/60 backdrop-blur-[1px] flex items-center justify-center rounded-2xl cursor-not-allowed">
                <div className="bg-gray-900 text-white px-5 py-2.5 rounded-xl flex items-center gap-3 shadow-2xl scale-90">
                    <LockIcon className="w-4 h-4 text-primary-400" />
                    <span className="text-[10px] font-black uppercase tracking-[0.2em]">Manager Access Only</span>
                </div>
            </div>
        )}
        
        <div className="flex items-center gap-3 mb-8">
            <div className="w-8 h-8 rounded-lg bg-gray-100 flex items-center justify-center text-gray-600">
                <UserIcon className="w-5 h-5" />
            </div>
            <div>
                <h3 className="text-lg font-black text-gray-900 leading-none tracking-tight uppercase text-xs">Global Branding</h3>
                <p className="text-[10px] text-gray-400 font-bold mt-1 uppercase tracking-wider">Company Identity Defaults</p>
            </div>
        </div>
        
        <div className="space-y-6">
           <div className="p-5 bg-gray-50 rounded-2xl border border-dashed border-gray-200">
            <label className="block text-[10px] font-black text-gray-400 uppercase tracking-widest mb-4">Official Business Logo</label>
            <div className="flex items-center gap-6">
              <div className="h-24 w-24 bg-white border border-gray-100 rounded-2xl p-3 shadow-sm flex items-center justify-center overflow-hidden">
                {settings.logoUrl ? (
                  <img src={settings.logoUrl} alt="Logo" className="max-h-full max-w-full object-contain" />
                ) : (
                  <div className="text-gray-200 flex flex-col items-center">
                    <svg className="w-10 h-10" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"></path></svg>
                  </div>
                )}
              </div>
              <div className="space-y-3">
                <label className="inline-flex items-center px-5 py-2.5 bg-gray-900 text-white rounded-xl text-[10px] font-black uppercase tracking-widest cursor-pointer hover:bg-black transition-all shadow-xl">
                    Replace Image
                    <input type="file" className="hidden" accept="image/*" onChange={handleLogoUpload} />
                </label>
                {settings.logoUrl && (
                    <button 
                        onClick={() => onUpdate({...settings, logoUrl: null})}
                        className="block text-[10px] text-red-500 font-black uppercase tracking-widest hover:underline"
                    >
                        Delete Logo
                    </button>
                )}
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4">
            <div>
              <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1.5 ml-1">Business Name</label>
              <input
                type="text"
                name="name"
                value={settings.name}
                onChange={handleChange}
                className="w-full px-4 py-2.5 bg-gray-50 border border-gray-100 rounded-xl focus:ring-2 focus:ring-primary-500 outline-none font-bold text-gray-800 transition-all"
              />
            </div>
            <div>
              <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1.5 ml-1">Office Address</label>
              <input
                type="text"
                name="address"
                value={settings.address}
                onChange={handleChange}
                className="w-full px-4 py-2.5 bg-gray-50 border border-gray-100 rounded-xl focus:ring-2 focus:ring-primary-500 outline-none font-medium text-gray-800 transition-all"
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
                <div>
                <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1.5 ml-1">Public Email</label>
                <input
                    type="email"
                    name="email"
                    value={settings.email}
                    onChange={handleChange}
                    className="w-full px-4 py-2.5 bg-gray-50 border border-gray-100 rounded-xl focus:ring-2 focus:ring-primary-500 outline-none font-medium text-gray-800 transition-all"
                />
                </div>
                <div>
                <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1.5 ml-1">Phone Line</label>
                <input
                    type="text"
                    name="phone"
                    value={settings.phone}
                    onChange={handleChange}
                    className="w-full px-4 py-2.5 bg-gray-50 border border-gray-100 rounded-xl focus:ring-2 focus:ring-primary-500 outline-none font-medium text-gray-800 transition-all"
                />
                </div>
            </div>
          </div>
        </div>
      </section>

      {/* 3. Global Financial Defaults & Watermark (Accessible) */}
      <section className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
        <div className="flex items-center gap-3 mb-8">
            <div className="w-8 h-8 rounded-lg bg-green-50 flex items-center justify-center text-green-600">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 7h6m0 10v-3m-3 3h.01M9 17h.01M9 14h.01M12 14h.01M15 11h.01M12 11h.01M9 11h.01M7 21h10a2 2 0 002-2V5a2 2 0 00-2-2H7a2 2 0 00-2 2v14a2 2 0 002 2z"></path></svg>
            </div>
            <div>
                <h3 className="text-lg font-black text-gray-900 leading-none tracking-tight uppercase text-xs">Finance & Security</h3>
                <p className="text-[10px] text-gray-400 font-bold mt-1 uppercase tracking-wider">Currency, tax and document protection</p>
            </div>
        </div>

        <div className="space-y-6">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1.5 ml-1">Default Currency</label>
              <select
                name="currency"
                value={settings.currency}
                onChange={handleChange}
                className="w-full px-4 py-2.5 bg-gray-50 border border-gray-100 rounded-xl focus:ring-2 focus:ring-primary-500 outline-none font-bold text-gray-800 transition-all shadow-sm"
              >
                {Object.values(Currency).map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1.5 ml-1">Default Tax (%)</label>
              <input
                type="number"
                name="taxRate"
                value={settings.taxRate}
                onChange={handleChange}
                step="0.1"
                min="0"
                className="w-full px-4 py-2.5 bg-gray-50 border border-gray-100 rounded-xl focus:ring-2 focus:ring-primary-500 outline-none font-bold text-gray-800 transition-all shadow-sm"
              />
            </div>
          </div>

          <div className="p-6 bg-primary-50/30 rounded-2xl border border-primary-100 space-y-5">
            <div className="flex items-center justify-between">
              <div>
                <label className="text-xs font-black text-gray-900 uppercase tracking-widest">Document Watermark</label>
                <p className="text-[10px] text-gray-400 font-bold uppercase tracking-wider mt-1">Show "DRAFT" or logo behind text</p>
              </div>
              <div className="relative inline-block w-12 h-6 transition duration-200 ease-in">
                <input 
                    type="checkbox" 
                    name="showWatermark" 
                    id="wm-toggle-settings" 
                    checked={settings.showWatermark}
                    onChange={handleChange}
                    className="sr-only peer"
                />
                <label htmlFor="wm-toggle-settings" className="absolute cursor-pointer inset-0 bg-gray-200 rounded-full transition peer-checked:bg-primary-600"></label>
                <div className="absolute left-1 top-1 bg-white w-4 h-4 rounded-full transition transform peer-checked:translate-x-6"></div>
              </div>
            </div>
            
            {settings.showWatermark && (
              <div className="space-y-6 animate-fadeIn pt-4 border-t border-primary-100">
                 <div className="flex bg-white p-1 rounded-xl border border-primary-100">
                    <button 
                        onClick={() => onUpdate({...settings, watermarkType: 'text'})}
                        className={`flex-1 py-2 text-[10px] font-black uppercase tracking-widest rounded-lg transition-all ${settings.watermarkType === 'text' ? 'bg-gray-900 text-white shadow-lg' : 'text-gray-400 hover:text-gray-600'}`}
                    >
                        Text Legend
                    </button>
                    <button 
                        onClick={() => onUpdate({...settings, watermarkType: 'image'})}
                        className={`flex-1 py-2 text-[10px] font-black uppercase tracking-widest rounded-lg transition-all ${settings.watermarkType === 'image' ? 'bg-gray-900 text-white shadow-lg' : 'text-gray-400 hover:text-gray-600'}`}
                    >
                        Image Overlay
                    </button>
                 </div>

                 <div>
                    <div className="flex justify-between mb-2">
                        <label className="text-[10px] font-black text-gray-400 uppercase tracking-wider">Visual Strength</label>
                        <span className="text-[10px] font-black text-primary-600">{Math.round(settings.watermarkOpacity * 100)}%</span>
                    </div>
                    <input 
                        type="range" 
                        min="1" 
                        max="80" 
                        value={settings.watermarkOpacity * 100} 
                        onChange={handleOpacityChange}
                        className="w-full h-2 bg-gray-200 rounded-full appearance-none cursor-pointer accent-primary-600"
                    />
                 </div>

                {settings.watermarkType === 'text' ? (
                  <div>
                    <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1.5 ml-1">Overlay Text</label>
                    <input
                      type="text"
                      name="watermarkText"
                      value={settings.watermarkText}
                      onChange={handleChange}
                      placeholder="e.g. PAID, COPY, DRAFT"
                      className="w-full px-4 py-2.5 bg-white border border-gray-100 rounded-xl focus:ring-2 focus:ring-primary-500 outline-none font-black text-sm uppercase tracking-widest"
                    />
                  </div>
                ) : (
                   <div>
                    <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-3 ml-1">Overlay Asset</label>
                    <div className="flex items-center gap-5">
                      {settings.watermarkImageUrl ? (
                        <div className="relative">
                             <div className="h-16 w-16 bg-white border border-primary-100 rounded-2xl p-2 flex items-center justify-center overflow-hidden shadow-sm">
                                <img src={settings.watermarkImageUrl} alt="Watermark" className="max-h-full max-w-full object-contain grayscale opacity-50" />
                             </div>
                             <button 
                                onClick={() => onUpdate({...settings, watermarkImageUrl: null})}
                                className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full p-1 shadow-lg border-2 border-white hover:scale-110 transition-transform"
                             >
                                <svg xmlns="http://www.w3.org/2000/svg" width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
                             </button>
                        </div>
                      ) : (
                         <label className="flex flex-col items-center justify-center w-full h-16 bg-white border-2 border-primary-100 border-dashed rounded-2xl cursor-pointer hover:bg-primary-50/50 transition-colors">
                            <span className="text-[9px] font-black text-primary-400 uppercase tracking-widest">Select Watermark Image</span>
                            <input type="file" className="hidden" accept="image/*" onChange={handleWatermarkUpload} />
                        </label>
                      )}
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </section>

      {/* 4. Team Access (Admin Only) */}
      {isAdmin && (
        <section className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6 overflow-hidden">
          <div className="flex items-center gap-3 mb-8">
            <div className="w-8 h-8 rounded-lg bg-purple-50 flex items-center justify-center text-purple-600">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z"></path></svg>
            </div>
            <div>
                <h3 className="text-lg font-black text-gray-900 leading-none tracking-tight uppercase text-xs">Team Access</h3>
                <p className="text-[10px] text-gray-400 font-bold mt-1 uppercase tracking-wider">Manage Multi-user permissions</p>
            </div>
          </div>
          <UserManagement />
        </section>
      )}
    </div>
  );
};
