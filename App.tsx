import React, { useState, useEffect } from 'react';
import { InvoiceData, CompanySettings, User, UserRole } from './types';
import { DEFAULT_INVOICE_DATA, DEFAULT_COMPANY_SETTINGS, THEME_COLORS } from './constants';
import { InvoiceEditor } from './components/InvoiceEditor';
import { InvoicePreview } from './components/InvoicePreview';
import { SettingsPanel } from './components/SettingsPanel';
import { PrinterIcon, SettingsIcon, SparklesIcon, UserIcon, LogOutIcon, SpinnerIcon } from './components/Icons';
import { authService } from './services/authService';
import { Login } from './components/Login';

const App: React.FC = () => {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [invoice, setInvoice] = useState<InvoiceData>(DEFAULT_INVOICE_DATA);
  const [settings, setSettings] = useState<CompanySettings>(DEFAULT_COMPANY_SETTINGS);
  const [activeTab, setActiveTab] = useState<'editor' | 'settings'>('editor');
  const [showMobilePreview, setShowMobilePreview] = useState(false);
  const [isAppLoading, setIsAppLoading] = useState(true);
  const [showWelcome, setShowWelcome] = useState(false);

  // Apply UI Theme
  useEffect(() => {
    const colorPalette = THEME_COLORS[settings.uiColor] || THEME_COLORS['Blue'];
    const root = document.documentElement;
    
    Object.entries(colorPalette).forEach(([shade, value]) => {
      root.style.setProperty(`--color-primary-${shade}`, value);
    });
  }, [settings.uiColor]);

  useEffect(() => {
    const initApp = async () => {
      // Initialize authentication
      authService.init();
      const user = authService.getCurrentUser();
      if (user) {
        setCurrentUser(user);
      }

      // Simulate loading essential resources/checking session with a Splash Screen delay
      await new Promise(resolve => setTimeout(resolve, 2200));
      setIsAppLoading(false);
      
      // Show welcome message on initial load if user is already logged in
      if (user) {
        setShowWelcome(true);
        setTimeout(() => setShowWelcome(false), 4000);
      }
    };

    initApp();
  }, []);

  const handleLogin = (user: User) => {
    setCurrentUser(user);
    // Show welcome message on manual login
    setShowWelcome(true);
    setTimeout(() => setShowWelcome(false), 4000);
  };

  const handleLogout = () => {
    authService.logout();
    setCurrentUser(null);
    setActiveTab('editor');
    setShowWelcome(false);
  };

  const handlePrint = () => {
    window.print();
  };

  if (isAppLoading) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-white relative overflow-hidden">
        <div className="absolute inset-0 bg-primary-50 opacity-50 pattern-dots"></div>
        <div className="relative z-10 flex flex-col items-center animate-fadeIn">
          <div className="mb-6 transform transition-all duration-700 hover:scale-105">
             {/* Logo Placeholder / Brand Icon */}
             <div className="w-20 h-20 bg-primary-600 rounded-2xl flex items-center justify-center shadow-primary-200 shadow-xl rotate-3">
               <svg xmlns="http://www.w3.org/2000/svg" className="h-12 w-12 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                </svg>
             </div>
          </div>
          <h1 className="text-3xl font-bold text-gray-900 tracking-tight mb-2">
            DTECH<span className="text-primary-600">SOFTWARES</span>
          </h1>
          <p className="text-gray-500 font-medium tracking-wide text-sm uppercase mb-8">Invoice Maker</p>
          
          <div className="flex flex-col items-center gap-3">
            <SpinnerIcon className="w-8 h-8 text-primary-600" />
            <span className="text-xs text-gray-400 font-medium animate-pulse">Initializing Application...</span>
          </div>
        </div>
        
        <div className="absolute bottom-8 text-center">
          <p className="text-xs text-gray-400">© {new Date().getFullYear()} DTECH SOFTWARES</p>
        </div>
      </div>
    );
  }

  if (!currentUser) {
    return <Login onLogin={handleLogin} />;
  }

  return (
    <div className="min-h-screen flex flex-col animate-fadeIn relative">
      {/* Welcome Toast Notification */}
      <div 
        className={`fixed top-24 left-1/2 transform -translate-x-1/2 z-[100] transition-all duration-500 ease-out ${
          showWelcome ? 'translate-y-0 opacity-100' : '-translate-y-10 opacity-0 pointer-events-none'
        }`}
      >
        <div className="bg-gray-900/90 backdrop-blur-sm text-white px-6 py-3 rounded-full shadow-2xl flex items-center gap-3 border border-gray-700/50">
          <div className="bg-green-500 rounded-full p-1 shadow-lg shadow-green-500/30">
            <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="3"><path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7"></path></svg>
          </div>
          <p className="text-sm font-medium pr-2">
            Welcome back, <span className="text-primary-400 font-bold">{currentUser.username}</span>!
          </p>
        </div>
      </div>

      {/* Top Bar */}
      <header className="bg-white border-b border-gray-200 sticky top-0 z-50 no-print">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
             <div className="bg-primary-600 text-white p-1.5 rounded-lg">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                </svg>
             </div>
            <h1 className="text-xl font-bold text-gray-900 tracking-tight hidden sm:block">DTECH<span className="text-primary-600">SOFTWARE'S</span> INVOICE MAKER</h1>
            <h1 className="text-xl font-bold text-gray-900 tracking-tight sm:hidden">DTECH<span className="text-primary-600">INVOICE</span></h1>
          </div>
          
          <div className="flex items-center gap-3">
            {/* User Profile & Logout */}
            <div className="flex items-center gap-2 mr-2 px-3 py-1.5 bg-gray-50 rounded-full border border-gray-100">
               <UserIcon className="w-4 h-4 text-gray-500" />
               <span className="text-xs font-semibold text-gray-700">{currentUser.username}</span>
               <span className={`text-[10px] px-1.5 py-0.5 rounded-full uppercase ${currentUser.role === UserRole.ADMIN ? 'bg-purple-100 text-purple-700' : 'bg-primary-100 text-primary-700'}`}>
                 {currentUser.role === 'ADMIN' ? 'Admin' : 'User'}
               </span>
            </div>

            <button
              onClick={handleLogout}
              className="p-2 text-gray-500 hover:text-red-600 hover:bg-red-50 rounded-md transition-colors"
              title="Logout"
            >
              <LogOutIcon className="w-5 h-5" />
            </button>

            <div className="h-6 w-px bg-gray-200 mx-1"></div>

            <button
              onClick={() => setActiveTab(activeTab === 'editor' ? 'settings' : 'editor')}
              className={`p-2 rounded-md transition-colors flex items-center gap-2 text-sm font-medium ${activeTab === 'settings' ? 'bg-primary-50 text-primary-700' : 'text-gray-600 hover:bg-gray-100'}`}
            >
              <SettingsIcon className="w-5 h-5" />
              <span className="hidden sm:inline">{activeTab === 'editor' ? 'Settings' : 'Back to Editor'}</span>
            </button>
            
            <button
              onClick={handlePrint}
              className="flex items-center gap-2 bg-gray-900 text-white px-4 py-2 rounded-md hover:bg-gray-800 transition-colors text-sm font-medium shadow-sm"
            >
              <PrinterIcon className="w-4 h-4" />
              <span className="hidden md:inline">Print / PDF</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-grow flex flex-col lg:flex-row overflow-hidden h-[calc(100vh-64px)]">
        
        {/* Left Panel: Editor/Settings */}
        <div className={`w-full lg:w-5/12 xl:w-1/3 bg-gray-50 overflow-y-auto border-r border-gray-200 p-4 sm:p-6 ${showMobilePreview ? 'hidden lg:block' : 'block'}`}>
          <div className="max-w-2xl mx-auto">
            {activeTab === 'editor' ? (
               <div className="animate-fadeIn">
                  <div className="flex items-center justify-between mb-6 no-print">
                     <div>
                       <h2 className="text-2xl font-bold text-gray-900">Edit Invoice</h2>
                       <p className="text-sm text-gray-500">Fill in the details below.</p>
                     </div>
                     <div className="lg:hidden">
                        <button onClick={() => setShowMobilePreview(true)} className="text-primary-600 text-sm font-medium">View Preview &rarr;</button>
                     </div>
                  </div>
                  
                  {!process.env.API_KEY && (
                    <div className="mb-6 p-4 bg-amber-50 border border-amber-200 rounded-lg flex items-start gap-3">
                      <SparklesIcon className="w-5 h-5 text-amber-600 flex-shrink-0 mt-0.5" />
                      <div>
                        <h4 className="text-sm font-bold text-amber-800">AI Features Unavailable</h4>
                        <p className="text-xs text-amber-700 mt-1">Add an API_KEY to enable smart descriptions and content generation.</p>
                      </div>
                    </div>
                  )}

                  <InvoiceEditor 
                    invoice={invoice} 
                    settings={settings} 
                    onUpdate={setInvoice} 
                  />
               </div>
            ) : (
               <div className="animate-fadeIn">
                  <div className="flex items-center justify-between mb-6">
                     <h2 className="text-2xl font-bold text-gray-900">Settings</h2>
                     <div className="lg:hidden">
                        <button onClick={() => setActiveTab('editor')} className="text-gray-500 text-sm">Cancel</button>
                     </div>
                  </div>
                  <SettingsPanel 
                    settings={settings} 
                    onUpdate={setSettings} 
                    currentUser={currentUser}
                  />
               </div>
            )}
          </div>
        </div>

        {/* Right Panel: Preview */}
        <div className={`w-full lg:w-7/12 xl:w-2/3 bg-gray-200 overflow-y-auto p-4 sm:p-8 flex flex-col items-center ${showMobilePreview ? 'block fixed inset-0 z-50' : 'hidden lg:flex'}`}>
           {/* Mobile Header for Preview */}
           <div className="lg:hidden w-full bg-white p-4 shadow-sm mb-4 rounded-lg flex justify-between items-center sticky top-0">
              <h3 className="font-bold">Preview</h3>
              <button onClick={() => setShowMobilePreview(false)} className="text-sm bg-gray-100 px-3 py-1 rounded">Back to Edit</button>
           </div>

          <div className="scale-[0.6] sm:scale-[0.7] md:scale-[0.85] xl:scale-100 origin-top transition-transform duration-300 ease-out">
             <InvoicePreview invoice={invoice} settings={settings} />
          </div>
          
          <div className="mt-8 text-gray-500 text-sm font-medium no-print text-center">
             <p>Powered by : DTECHSOFTWARES</p>
             <p className="text-xs opacity-60 mt-1">Secure Browser-Based Generation</p>
          </div>
        </div>

      </main>
    </div>
  );
};

export default App;