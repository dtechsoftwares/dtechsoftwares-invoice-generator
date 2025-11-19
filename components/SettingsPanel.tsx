import React from 'react';
import { CompanySettings, Currency, User, UserRole } from '../types';
import { UserManagement } from './UserManagement';
import { LockIcon } from './Icons';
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
      [name]: type === 'checkbox' ? checked : value
    });
  };

  const handleLogoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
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
    <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 space-y-8">
      
      {/* App Theme Section */}
      <div>
        <div className="flex justify-between items-center mb-1">
            <h2 className="text-xl font-bold text-gray-800">App Interface</h2>
        </div>
        <p className="text-sm text-gray-500 mb-6">Customize the look and feel of the application.</p>
        
        <div>
            <label className="block text-sm font-medium text-gray-700 mb-3">Color Theme</label>
            <div className="flex flex-wrap gap-4">
                {Object.keys(THEME_COLORS).map((colorName) => (
                    <button
                        key={colorName}
                        onClick={() => onUpdate({ ...settings, uiColor: colorName })}
                        className={`group relative w-10 h-10 rounded-full flex items-center justify-center transition-all ${settings.uiColor === colorName ? 'ring-2 ring-offset-2 ring-gray-400 scale-110' : 'hover:scale-105'}`}
                        style={{ backgroundColor: THEME_COLORS[colorName][500] }}
                        title={colorName}
                    >
                        {settings.uiColor === colorName && (
                            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-white" viewBox="0 0 20 20" fill="currentColor">
                                <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                            </svg>
                        )}
                    </button>
                ))}
            </div>
        </div>
      </div>

      <hr className="border-gray-100" />

      {/* Company Branding Section */}
      <div className={`relative ${!isAdmin ? 'opacity-75' : ''}`}>
        {!isAdmin && (
            <div className="absolute -top-2 -right-2 z-10 bg-gray-100 text-gray-500 px-2 py-1 rounded text-xs font-medium flex items-center gap-1 border border-gray-200">
                <LockIcon className="w-3 h-3" /> Admin Only
            </div>
        )}
        <h2 className="text-xl font-bold text-gray-800 mb-1">Company Branding</h2>
        <p className="text-sm text-gray-500 mb-6">Configure your company details and visual identity.</p>
        
        <div className={`space-y-4 ${!isAdmin ? 'pointer-events-none grayscale-[0.1]' : ''}`}>
           {/* Logo */}
           <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Company Logo</label>
            <div className="flex items-center gap-4">
              {settings.logoUrl && (
                <div className="h-16 w-16 border rounded-lg p-1 bg-gray-50 flex items-center justify-center">
                  <img src={settings.logoUrl} alt="Logo" className="max-h-full max-w-full object-contain" />
                </div>
              )}
              <label className={`cursor-pointer bg-white px-4 py-2 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 hover:bg-gray-50 ${!isAdmin ? 'cursor-not-allowed' : ''}`}>
                Upload Logo
                <input type="file" className="hidden" accept="image/*" onChange={handleLogoUpload} disabled={!isAdmin} />
              </label>
              {settings.logoUrl && isAdmin && (
                <button 
                  onClick={() => onUpdate({...settings, logoUrl: null})}
                  className="text-sm text-red-600 hover:text-red-700"
                >
                  Remove
                </button>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Company Name</label>
              <input
                type="text"
                name="name"
                value={settings.name}
                onChange={handleChange}
                disabled={!isAdmin}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-primary-500 focus:border-primary-500 outline-none transition-all disabled:bg-gray-50"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Accent Color (Invoice)</label>
              <div className="flex gap-2">
                <input
                  type="color"
                  name="accentColor"
                  value={settings.accentColor}
                  onChange={handleChange}
                  disabled={!isAdmin}
                  className="h-10 w-12 p-1 border border-gray-300 rounded cursor-pointer disabled:cursor-not-allowed"
                />
                <input
                  type="text"
                  name="accentColor"
                  value={settings.accentColor}
                  onChange={handleChange}
                  disabled={!isAdmin}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-primary-500 outline-none disabled:bg-gray-50"
                />
              </div>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Address</label>
            <input
              type="text"
              name="address"
              value={settings.address}
              onChange={handleChange}
              disabled={!isAdmin}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-primary-500 outline-none disabled:bg-gray-50"
            />
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
              <input
                type="email"
                name="email"
                value={settings.email}
                onChange={handleChange}
                disabled={!isAdmin}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-primary-500 outline-none disabled:bg-gray-50"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Phone</label>
              <input
                type="text"
                name="phone"
                value={settings.phone}
                onChange={handleChange}
                disabled={!isAdmin}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-primary-500 outline-none disabled:bg-gray-50"
              />
            </div>
          </div>
        </div>
      </div>

      <hr className="border-gray-100" />

      {/* Invoice Settings Section */}
      <div>
        <div className="flex justify-between items-center mb-1">
            <h2 className="text-xl font-bold text-gray-800">Invoice Settings</h2>
             {!isAdmin && (
                <div className="bg-gray-100 text-gray-500 px-2 py-1 rounded text-xs font-medium flex items-center gap-1 border border-gray-200">
                    <LockIcon className="w-3 h-3" /> Limited Access
                </div>
            )}
        </div>
        <p className="text-sm text-gray-500 mb-6">Control currency, taxes, and watermarks.</p>

        <div className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Currency</label>
              <select
                name="currency"
                value={settings.currency}
                onChange={handleChange}
                disabled={!isAdmin}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-primary-500 outline-none bg-white disabled:bg-gray-50"
              >
                {Object.values(Currency).map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Tax Rate (%)</label>
              <input
                type="number"
                name="taxRate"
                value={settings.taxRate}
                onChange={handleChange}
                disabled={!isAdmin}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-primary-500 outline-none disabled:bg-gray-50"
              />
            </div>
          </div>

          <div className="p-4 bg-gray-50 rounded-lg border border-gray-100">
            <div className="flex items-center justify-between mb-4">
              <label className="text-sm font-medium text-gray-900">Invoice Watermark</label>
              <div className={`relative inline-block w-12 mr-2 align-middle select-none transition duration-200 ease-in ${!isAdmin ? 'opacity-50 pointer-events-none' : ''}`}>
                <input 
                    type="checkbox" 
                    name="showWatermark" 
                    id="toggle" 
                    checked={settings.showWatermark}
                    onChange={handleChange}
                    disabled={!isAdmin}
                    className="toggle-checkbox absolute block w-6 h-6 rounded-full bg-white border-4 appearance-none cursor-pointer checked:right-0 checked:border-primary-600 border-gray-300"
                    style={{ right: settings.showWatermark ? '0' : 'auto', left: settings.showWatermark ? 'auto' : '0' }}
                />
                <label htmlFor="toggle" className={`toggle-label block overflow-hidden h-6 rounded-full cursor-pointer ${settings.showWatermark ? 'bg-primary-600' : 'bg-gray-300'}`}></label>
              </div>
            </div>
            
            {settings.showWatermark && (
              <div className={`space-y-4 mt-4 pt-4 border-t border-gray-200 ${!isAdmin ? 'opacity-50 pointer-events-none' : ''}`}>
                 <div className="flex gap-6">
                    <label className="flex items-center gap-2 cursor-pointer">
                        <input 
                            type="radio" 
                            name="watermarkType" 
                            value="text" 
                            checked={settings.watermarkType === 'text'} 
                            onChange={handleChange}
                            className="w-4 h-4 text-primary-600 focus:ring-primary-500 border-gray-300"
                        />
                        <span className="text-sm text-gray-700 font-medium">Text Watermark</span>
                    </label>
                    <label className="flex items-center gap-2 cursor-pointer">
                        <input 
                            type="radio" 
                            name="watermarkType" 
                            value="image" 
                            checked={settings.watermarkType === 'image'} 
                            onChange={handleChange}
                            className="w-4 h-4 text-primary-600 focus:ring-primary-500 border-gray-300"
                        />
                        <span className="text-sm text-gray-700 font-medium">Image Watermark</span>
                    </label>
                 </div>

                 {/* Watermark Opacity Slider */}
                 <div>
                    <div className="flex justify-between mb-1">
                        <label className="text-xs font-medium text-gray-500">Opacity</label>
                        <span className="text-xs text-gray-500">{Math.round(settings.watermarkOpacity * 100)}%</span>
                    </div>
                    <input 
                        type="range" 
                        min="1" 
                        max="100" 
                        value={settings.watermarkOpacity * 100} 
                        onChange={handleOpacityChange}
                        className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-primary-600"
                    />
                 </div>

                {settings.watermarkType === 'text' ? (
                  <div>
                    <label className="block text-xs font-medium text-gray-500 mb-1">Watermark Text</label>
                    <input
                      type="text"
                      name="watermarkText"
                      value={settings.watermarkText}
                      onChange={handleChange}
                      placeholder="e.g. DRAFT, PAID"
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-primary-500 outline-none"
                    />
                  </div>
                ) : (
                   <div>
                    <label className="block text-xs font-medium text-gray-500 mb-2">Watermark Image</label>
                    <div className="flex items-center gap-4">
                      {settings.watermarkImageUrl ? (
                        <div className="relative group">
                             <div className="h-20 w-20 border rounded-lg p-2 bg-white flex items-center justify-center overflow-hidden">
                                <img src={settings.watermarkImageUrl} alt="Watermark" className="max-h-full max-w-full object-contain" />
                             </div>
                             <button 
                                onClick={() => onUpdate({...settings, watermarkImageUrl: null})}
                                className="absolute -top-2 -right-2 bg-red-100 text-red-600 rounded-full p-1 hover:bg-red-200 shadow-sm"
                                title="Remove Image"
                             >
                                <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
                             </button>
                        </div>
                      ) : (
                         <label className="flex flex-col items-center justify-center w-full h-20 border-2 border-gray-300 border-dashed rounded-lg cursor-pointer bg-gray-50 hover:bg-gray-100">
                            <div className="flex flex-col items-center justify-center pt-2 pb-2">
                                <svg className="w-6 h-6 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12"></path></svg>
                                <p className="text-xs text-gray-500 mt-1">Click to upload</p>
                            </div>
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
      </div>

      {/* Admin Section: User Management */}
      {isAdmin && (
        <>
          <hr className="border-gray-100" />
          <div>
            <h2 className="text-xl font-bold text-gray-800 mb-1">User Management</h2>
            <p className="text-sm text-gray-500 mb-6">Create and manage admin and standard users.</p>
            <UserManagement />
          </div>
        </>
      )}
    </div>
  );
};