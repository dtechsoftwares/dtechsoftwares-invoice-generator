
import React, { useState, useEffect } from 'react';
import { InvoiceData, CompanySettings, User, UserRole } from './types';
import { DEFAULT_INVOICE_DATA, DEFAULT_COMPANY_SETTINGS, THEME_COLORS } from './constants';
import { InvoiceEditor } from './components/InvoiceEditor';
import { InvoicePreview } from './components/InvoicePreview';
import { SettingsPanel } from './components/SettingsPanel';
import { PrinterIcon, SettingsIcon, SparklesIcon, UserIcon, LogOutIcon, SpinnerIcon, EyeIcon } from './components/Icons';
import { authService } from './services/authService';
import { Login } from './components/Login';

const App: React.FC = () => {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  
  // Persistence Keys
  const SETTINGS_KEY = 'dtech_invoice_settings';
  const INVOICE_KEY = 'dtech_invoice_data';

  // State initialization with local storage
  const [invoice, setInvoice] = useState<InvoiceData>(() => {
    const saved = localStorage.getItem(INVOICE_KEY);
    return saved ? JSON.parse(saved) : DEFAULT_INVOICE_DATA;
  });
  
  const [settings, setSettings] = useState<CompanySettings>(() => {
    const saved = localStorage.getItem(SETTINGS_KEY);
    return saved ? JSON.parse(saved) : DEFAULT_COMPANY_SETTINGS;
  });

  const [activeTab, setActiveTab] = useState<'editor' | 'settings'>('editor');
  const [showMobilePreview, setShowMobilePreview] = useState(false);
  const [isAppLoading, setIsAppLoading] = useState(true);
  const [showWelcome, setShowWelcome] = useState(false);
  const [isGeneratingPdf, setIsGeneratingPdf] = useState(false);

  // Persistence Effects
  useEffect(() => {
    localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
  }, [settings]);

  useEffect(() => {
    localStorage.setItem(INVOICE_KEY, JSON.stringify(invoice));
  }, [invoice]);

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
      authService.init();
      const user = authService.getCurrentUser();
      if (user) {
        setCurrentUser(user);
      }

      // Splash Screen Simulation
      await new Promise(resolve => setTimeout(resolve, 1200));
      setIsAppLoading(false);
      
      if (user) {
        setShowWelcome(true);
        setTimeout(() => setShowWelcome(false), 4000);
      }
    };

    initApp();
  }, []);

  const handleLogin = (user: User) => {
    setCurrentUser(user);
    setShowWelcome(true);
    setTimeout(() => setShowWelcome(false), 4000);
  };

  const handleLogout = () => {
    authService.logout();
    setCurrentUser(null);
    setActiveTab('editor');
    setShowWelcome(false);
  };

  const handlePrint = async () => {
    const element = document.getElementById('invoice-render-target');
    if (!element) {
        alert("Invoice element not found. Please try again.");
        return;
    }

    setIsGeneratingPdf(true);

    const opt = {
      margin: 0,
      filename: `DTECH_${invoice.number || 'INVOICE'}.pdf`,
      image: { type: 'jpeg', quality: 0.98 },
      html2canvas: { scale: 2, useCORS: true, letterRendering: true },
      jsPDF: { unit: 'mm', format: 'a4', orientation: 'portrait' }
    };

    try {
        // Use html2pdf.js to generate the PDF
        // @ts-ignore
        await html2pdf().set(opt).from(element).save();
    } catch (error) {
        console.error("PDF Generation Error:", error);
        // Fallback to standard print if library fails
        window.print();
    } finally {
        setIsGeneratingPdf(false);
    }
  };

  if (isAppLoading) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-white relative overflow-hidden">
        <div className="absolute inset-0 bg-primary-50 opacity-50 pattern-dots"></div>
        <div className="relative z-10 flex flex-col items-center animate-fadeIn">
          <div className="mb-6 transform transition-all duration-700 hover:scale-110">
             <div className="w-24 h-24 bg-primary-600 rounded-3xl flex items-center justify-center shadow-2xl shadow-primary-200 rotate-3 transition-transform hover:rotate-0">
               <svg xmlns="http://www.w3.org/2000/svg" className="h-14 w-14 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                </svg>
             </div>
          </div>
          <h1 className="text-4xl font-black text-gray-900 tracking-tight mb-2 uppercase">
            DTECH<span className="text-primary-600">SOFTWARES</span>
          </h1>
          <p className="text-gray-400 font-bold tracking-widest text-xs uppercase mb-12">Robust Invoice System</p>
          
          <div className="flex flex-col items-center gap-4">
            <SpinnerIcon className="w-10 h-10 text-primary-600" />
            <span className="text-xs text-gray-400 font-bold animate-pulse uppercase tracking-widest">Initialising Core...</span>
          </div>
        </div>
      </div>
    );
  }

  if (!currentUser) {
    return <Login onLogin={handleLogin} />;
  }

  return (
    <div className="min-h-screen flex flex-col animate-fadeIn relative bg-gray-50/50">
      {/* Welcome Toast Notification */}
      <div 
        className={`fixed top-6 left-1/2 transform -translate-x-1/2 z-[100] transition-all duration-700 ease-[cubic-bezier(0.23,1,0.32,1)] ${
          showWelcome ? 'translate-y-0 opacity-100' : '-translate-y-20 opacity-0 pointer-events-none'
        }`}
      >
        <div className="bg-gray-900 text-white px-8 py-4 rounded-2xl shadow-2xl flex items-center gap-4 border border-white/10">
          <div className="bg-primary-500 rounded-xl p-2 shadow-lg shadow-primary-500/40">
            <SparklesIcon className="w-5 h-5 text-white" />
          </div>
          <div>
            <p className="text-[10px] text-gray-400 font-black uppercase tracking-[0.2em]">Verified Gateway Access</p>
            <p className="text-sm font-bold">
              Welcome back, <span className="text-primary-400">{currentUser.username}</span>
            </p>
          </div>
        </div>
      </div>

      {/* Top Navigation */}
      <header className="bg-white border-b border-gray-100 sticky top-0 z-50 no-print shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between">
          <div className="flex items-center gap-4">
             <div className="bg-primary-600 text-white p-2 rounded-xl shadow-lg shadow-primary-200">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                </svg>
             </div>
             <div>
                <h1 className="text-xl font-black text-gray-900 tracking-tight leading-none uppercase">DTECH<span className="text-primary-600">SOFTWARES</span></h1>
                <p className="text-[9px] text-gray-400 font-black uppercase tracking-[0.2em] mt-1">Enterprise Billing Studio</p>
             </div>
          </div>
          
          <div className="flex items-center gap-4">
            <div className="hidden md:flex items-center gap-3 mr-2 px-4 py-2 bg-gray-50 rounded-2xl border border-gray-100">
               <div className="w-8 h-8 rounded-full bg-primary-100 flex items-center justify-center text-primary-700 font-bold text-xs">
                 {currentUser.username[0].toUpperCase()}
               </div>
               <div className="flex flex-col">
                 <span className="text-xs font-black text-gray-900 leading-tight">{currentUser.username}</span>
                 <span className={`text-[8px] font-black uppercase tracking-widest ${currentUser.role === UserRole.ADMIN ? 'text-purple-600' : 'text-primary-600'}`}>
                   {currentUser.role}
                 </span>
               </div>
            </div>

            <div className="flex items-center gap-2">
                <button
                onClick={() => setActiveTab(activeTab === 'editor' ? 'settings' : 'editor')}
                className={`p-2.5 rounded-xl transition-all flex items-center gap-2 text-xs font-black uppercase tracking-widest ${activeTab === 'settings' ? 'bg-primary-600 text-white shadow-lg shadow-primary-200' : 'text-gray-400 hover:bg-gray-100 hover:text-gray-900'}`}
                title="Application Settings"
                >
                <SettingsIcon className="w-5 h-5" />
                <span className="hidden sm:inline">{activeTab === 'editor' ? 'Configure' : 'Editor'}</span>
                </button>
                
                <button
                onClick={handlePrint}
                disabled={isGeneratingPdf}
                className={`flex items-center gap-2 ${isGeneratingPdf ? 'bg-gray-400' : 'bg-gray-900 hover:bg-black'} text-white px-5 py-2.5 rounded-xl transition-all text-xs font-black uppercase tracking-widest shadow-xl active:scale-95`}
                >
                {isGeneratingPdf ? (
                    <SpinnerIcon className="w-4 h-4" />
                ) : (
                    <PrinterIcon className="w-4 h-4" />
                )}
                <span className="hidden md:inline">{isGeneratingPdf ? 'Generating...' : 'Print Ready'}</span>
                </button>

                <div className="h-8 w-px bg-gray-100 mx-1"></div>

                <button
                onClick={handleLogout}
                className="p-2.5 text-gray-300 hover:text-red-600 hover:bg-red-50 rounded-xl transition-colors"
                title="Logout"
                >
                <LogOutIcon className="w-5 h-5" />
                </button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Workspace */}
      <main className="flex-grow flex flex-col lg:flex-row overflow-hidden h-[calc(100vh-80px)]">
        
        {/* Left Control Panel */}
        <div className={`w-full lg:w-5/12 xl:w-4/12 bg-white overflow-y-auto border-r border-gray-100 p-4 sm:p-8 ${showMobilePreview ? 'hidden lg:block' : 'block'}`}>
          <div className="max-w-2xl mx-auto pb-12">
            {activeTab === 'editor' ? (
               <div className="animate-fadeIn">
                  <div className="flex items-center justify-between mb-8">
                     <div>
                       <h2 className="text-3xl font-black text-gray-900 tracking-tight uppercase">Invoice <span className="text-primary-600">Editor</span></h2>
                       <p className="text-xs text-gray-400 font-bold uppercase tracking-widest mt-1">Compose billing details in real-time</p>
                     </div>
                     <button onClick={() => setShowMobilePreview(true)} className="lg:hidden p-2.5 bg-primary-50 text-primary-600 rounded-xl">
                        <EyeIcon className="w-5 h-5" />
                     </button>
                  </div>
                  
                  {!process.env.API_KEY && (
                    <div className="mb-8 p-5 bg-gradient-to-br from-amber-50 to-orange-50 border border-amber-100 rounded-2xl flex items-start gap-4">
                      <div className="bg-white p-2 rounded-xl shadow-sm">
                        <SparklesIcon className="w-5 h-5 text-amber-500" />
                      </div>
                      <div>
                        <h4 className="text-[10px] font-black text-amber-900 uppercase tracking-widest">AI Assist Mode: Offline</h4>
                        <p className="text-[10px] text-amber-700 font-medium mt-1 leading-relaxed">Connect Gemini API to unlock smart descriptions and automated payment terms.</p>
                      </div>
                    </div>
                  )}

                  <InvoiceEditor 
                    invoice={invoice} 
                    settings={settings} 
                    onUpdate={setInvoice} 
                    onSettingsUpdate={setSettings}
                  />
               </div>
            ) : (
               <div className="animate-fadeIn">
                  <div className="mb-8">
                     <h2 className="text-3xl font-black text-gray-900 tracking-tight uppercase">App <span className="text-primary-600">Admin</span></h2>
                     <p className="text-xs text-gray-400 font-bold uppercase tracking-widest mt-1">Global settings and team workspace</p>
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

        {/* Right Preview Panel */}
        <div className={`w-full lg:w-7/12 xl:w-8/12 bg-gray-50/50 overflow-y-auto p-4 sm:p-12 flex flex-col items-center ${showMobilePreview ? 'block fixed inset-0 z-[60]' : 'hidden lg:flex'}`}>
           {/* Preview Toggle for Mobile */}
           <div className="lg:hidden w-full bg-white p-4 shadow-xl mb-6 rounded-2xl flex justify-between items-center sticky top-0 z-[70] border border-gray-100">
              <div className="flex items-center gap-3">
                 <div className="p-2 bg-primary-600 text-white rounded-lg">
                    <EyeIcon className="w-4 h-4" />
                 </div>
                 <h3 className="text-xs font-black text-gray-900 uppercase tracking-widest">Live Document Preview</h3>
              </div>
              <button 
                onClick={() => setShowMobilePreview(false)} 
                className="text-[10px] bg-gray-900 text-white font-black uppercase tracking-widest px-5 py-2.5 rounded-xl shadow-lg"
              >
                Close View
              </button>
           </div>

          <div className="scale-[0.55] sm:scale-[0.65] md:scale-[0.8] lg:scale-[0.8] xl:scale-[0.95] 2xl:scale-100 origin-top transition-all duration-500 ease-[cubic-bezier(0.23,1,0.32,1)] shadow-[0_40px_100px_-20px_rgba(0,0,0,0.15)] rounded-sm border border-gray-200/50">
             <InvoicePreview invoice={invoice} settings={settings} />
          </div>
          
          <div className="mt-16 mb-8 text-gray-300 text-[10px] font-black tracking-[0.6em] no-print text-center uppercase">
             Infrastructure Verified • DTECH SOFTWARES
          </div>
        </div>

      </main>
    </div>
  );
};

export default App;
