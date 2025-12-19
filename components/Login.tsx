
import React, { useState } from 'react';
import { authService } from '../services/authService';
import { User, UserRole } from '../types';
import { EyeIcon, EyeOffIcon, SpinnerIcon, LockIcon } from './Icons';

interface LoginProps {
  onLogin: (user: User) => void;
}

export const Login: React.FC<LoginProps> = ({ onLogin }) => {
  const [isRegistering, setIsRegistering] = useState(false);
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccessMessage('');
    setIsLoading(true);

    await new Promise(resolve => setTimeout(resolve, 800));

    if (isRegistering) {
      if (username.length < 3) {
        setError('Username must be at least 3 characters');
        setIsLoading(false);
        return;
      }
      if (password.length < 6) {
        setError('Password must be at least 6 characters');
        setIsLoading(false);
        return;
      }

      const newUser: User = {
        username,
        password,
        role: UserRole.USER
      };

      const created = authService.createUser(newUser);
      if (created) {
        setSuccessMessage('Account created successfully! Please sign in.');
        setIsRegistering(false);
        setPassword('');
      } else {
        setError('Username is already taken');
      }
      setIsLoading(false);
    } else {
      const user = authService.login(username, password);
      if (user) {
        onLogin(user);
      } else {
        setError('Invalid username or password');
        setIsLoading(false);
      }
    }
  };

  const toggleMode = () => {
    setIsRegistering(!isRegistering);
    setError('');
    setSuccessMessage('');
    setUsername('');
    setPassword('');
  };

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center p-6 relative overflow-hidden">
      <div className="absolute inset-0 bg-primary-50/30 pattern-dots"></div>
      
      <div className="bg-white rounded-3xl shadow-2xl w-full max-w-md p-10 relative z-10 border border-gray-100">
        <div className="text-center mb-10">
          <div className="w-16 h-16 bg-primary-600 rounded-2xl mx-auto flex items-center justify-center text-white shadow-xl shadow-primary-200 mb-6 transform transition-transform hover:rotate-6">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-10 w-10" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
            </svg>
          </div>
          <h1 className="text-3xl font-black text-gray-900 tracking-tight leading-none">DTECH<span className="text-primary-600">SOFTWARES</span></h1>
          <p className="text-[10px] text-gray-400 font-bold uppercase tracking-[0.2em] mt-2">Enterprise Billing Gateway</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          {error && (
            <div className="bg-red-50 text-red-600 p-4 rounded-xl text-xs font-bold text-center border border-red-100 animate-fadeIn">
              {error}
            </div>
          )}

          {successMessage && (
             <div className="bg-green-50 text-green-600 p-4 rounded-xl text-xs font-bold text-center border border-green-100 animate-fadeIn">
              {successMessage}
            </div>
          )}
          
          <div className="space-y-4">
            <div>
              <label className="block text-[10px] font-bold text-gray-500 uppercase tracking-widest mb-1.5 ml-1">Username</label>
              <input
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                className="w-full px-5 py-3 bg-gray-50 border border-gray-200 rounded-2xl focus:ring-2 focus:ring-primary-500 outline-none transition-all font-semibold text-gray-800"
                placeholder="Enter your id"
                required
                disabled={isLoading}
              />
            </div>

            <div>
              <label className="block text-[10px] font-bold text-gray-500 uppercase tracking-widest mb-1.5 ml-1">Secure Password</label>
              <div className="relative">
                <input
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full px-5 py-3 bg-gray-50 border border-gray-200 rounded-2xl focus:ring-2 focus:ring-primary-500 outline-none transition-all font-semibold text-gray-800 pr-12"
                  placeholder="••••••••"
                  required
                  disabled={isLoading}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                  tabIndex={-1}
                >
                  {showPassword ? (
                    <EyeOffIcon className="w-5 h-5" />
                  ) : (
                    <EyeIcon className="w-5 h-5" />
                  )}
                </button>
              </div>
            </div>
          </div>

          <button
            type="submit"
            disabled={isLoading}
            className="w-full bg-primary-600 text-white py-4 rounded-2xl font-black text-sm uppercase tracking-widest hover:bg-primary-700 transition-all shadow-xl shadow-primary-100 flex justify-center items-center gap-2 active:scale-95 disabled:opacity-70 disabled:active:scale-100"
          >
            {isLoading ? (
              <>
                <SpinnerIcon className="w-5 h-5" />
                <span>Authenticating...</span>
              </>
            ) : (
              <span>{isRegistering ? 'Create Account' : 'Sign In'}</span>
            )}
          </button>

          <div className="text-center pt-2">
            <button
              type="button"
              onClick={toggleMode}
              className="text-[11px] text-gray-400 font-bold uppercase tracking-wider hover:text-primary-600 transition-colors"
            >
              {isRegistering ? 'Back to Login' : 'Need an Account? Request Access'}
            </button>
          </div>
        </form>

        {!isRegistering && (
          <div className="mt-10 p-4 bg-gray-50 rounded-2xl border border-gray-100">
            <div className="flex items-center gap-3 mb-2">
                <LockIcon className="w-4 h-4 text-primary-500" />
                <span className="text-[10px] font-bold text-gray-600 uppercase tracking-widest">Admin Access Hint</span>
            </div>
            <p className="text-[10px] text-gray-400 font-medium leading-relaxed">
                Use <span className="text-primary-600 font-bold">admin / password123</span> to access branding, watermark and team management features.
            </p>
          </div>
        )}
      </div>
      
      <div className="absolute bottom-8 text-[10px] text-gray-300 font-bold uppercase tracking-[0.4em]">
        DTECH SOFTWARES © {new Date().getFullYear()}
      </div>
    </div>
  );
};
