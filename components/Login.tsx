import React, { useState } from 'react';
import { authService } from '../services/authService';
import { User, UserRole } from '../types';
import { EyeIcon, EyeOffIcon, SpinnerIcon } from './Icons';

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

    // Simulate network delay for better UX/Spinner visibility
    await new Promise(resolve => setTimeout(resolve, 800));

    if (isRegistering) {
      // Registration Logic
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
        role: UserRole.USER // Default role for self-registration
      };

      const created = authService.createUser(newUser);
      if (created) {
        setSuccessMessage('Account created successfully! Please sign in.');
        setIsRegistering(false);
        setPassword(''); // Clear password for security
        // We keep username populated for convenience
      } else {
        setError('Username is already taken');
      }
      setIsLoading(false);
    } else {
      // Login Logic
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
    <div className="min-h-screen bg-gray-100 flex items-center justify-center p-4">
      <div className="bg-white rounded-xl shadow-lg w-full max-w-md p-8">
        <div className="text-center mb-8">
          <h1 className="text-2xl font-bold text-gray-900 mb-2">DTECH<span className="text-primary-600">SOFTWARES</span></h1>
          <h2 className="text-xl font-semibold text-gray-700">
            {isRegistering ? 'Create Account' : 'Invoice Maker Login'}
          </h2>
          <p className="text-sm text-gray-500 mt-2">
            {isRegistering ? 'Sign up to get started' : 'Please sign in to continue'}
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          {error && (
            <div className="bg-red-50 text-red-600 p-3 rounded-lg text-sm text-center border border-red-100 animate-pulse">
              {error}
            </div>
          )}

          {successMessage && (
             <div className="bg-green-50 text-green-600 p-3 rounded-lg text-sm text-center border border-green-100">
              {successMessage}
            </div>
          )}
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Username</label>
            <input
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500 outline-none transition-colors"
              placeholder="Choose a username"
              required
              disabled={isLoading}
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Password</label>
            <div className="relative">
              <input
                type={showPassword ? "text" : "password"}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500 outline-none transition-colors pr-10"
                placeholder="••••••••"
                required
                disabled={isLoading}
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-700 focus:outline-none"
                tabIndex={-1}
              >
                {showPassword ? (
                  <EyeOffIcon className="w-5 h-5" />
                ) : (
                  <EyeIcon className="w-5 h-5" />
                )}
              </button>
            </div>
            {isRegistering && (
              <p className="text-xs text-gray-400 mt-1">Must be at least 6 characters</p>
            )}
          </div>

          <button
            type="submit"
            disabled={isLoading}
            className="w-full bg-primary-600 text-white py-2.5 rounded-lg font-medium hover:bg-primary-700 transition-colors focus:ring-4 focus:ring-primary-200 flex justify-center items-center gap-2 disabled:opacity-70 disabled:cursor-not-allowed"
          >
            {isLoading ? (
              <>
                <SpinnerIcon className="w-5 h-5" />
                <span>{isRegistering ? 'Creating Account...' : 'Signing In...'}</span>
              </>
            ) : (
              <span>{isRegistering ? 'Register' : 'Sign In'}</span>
            )}
          </button>

          <div className="text-center mt-6">
            <p className="text-sm text-gray-600">
              {isRegistering ? 'Already have an account?' : 'New here?'} {' '}
              <button
                type="button"
                onClick={toggleMode}
                className="text-primary-600 font-semibold hover:text-primary-700 hover:underline focus:outline-none"
              >
                {isRegistering ? 'Sign in' : 'Register'}
              </button>
            </p>
          </div>
        </form>
      </div>
    </div>
  );
};