/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Lock, User, ShieldAlert, KeyRound, Eye, EyeOff } from 'lucide-react';
import { AppUser } from '../types';

interface LoginViewProps {
  onLoginSuccess: (user: AppUser) => void;
}

export default function LoginView({ onLoginSuccess }: LoginViewProps) {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    // Artificial tiny lag for professional feeling
    setTimeout(() => {
      const lowerUser = username.trim().toLowerCase();
      const pWord = password.trim();

      if (lowerUser === 'admin' && pWord === 'NewlifeAdmin123!') {
        onLoginSuccess({
          username: 'admin',
          role: 'ADMIN',
          fullName: 'Newlife Administrator'
        });
      } else if (lowerUser === 'staff' && pWord === 'StaffNewlife123!') {
        onLoginSuccess({
          username: 'staff',
          role: 'STAFF',
          fullName: 'Operator Shift A'
        });
      } else if (lowerUser === 'guest' && pWord === 'NewlifeGuest123!') {
        onLoginSuccess({
          username: 'guest',
          role: 'GUEST',
          fullName: 'Guest Asset Viewer'
        });
      } else {
        setError('Invalid username or password credentials. Please verify security variables.');
        setLoading(false);
      }
    }, 600);
  };

  return (
    <div className="min-h-screen bg-slate-900 flex items-center justify-center p-4 relative overflow-hidden font-sans">
      
      {/* Decorative vector background */}
      <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-purple-500/10 rounded-full blur-3xl pointer-events-none" />
      
      <div className="w-full max-w-md bg-slate-800/65 backdrop-blur-md rounded-2xl border border-slate-700/50 shadow-2xl overflow-hidden p-8 z-10 transition-all duration-300">
        
        {/* Core Header */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-24 h-16 rounded-2xl bg-white border border-slate-200 shadow-xl mb-4 p-2.5 select-none shrink-0">
            <svg viewBox="0 0 110 60" fill="none" xmlns="http://www.w3.org/2000/svg" className="w-full h-full">
              {/* Yellow-gold node group */}
              <path 
                d="M 24 34 L 35 30 L 49 21" 
                stroke="#eab308" 
                strokeWidth="13" 
                strokeLinecap="round" 
                strokeLinejoin="round" 
              />
              <circle cx="49" cy="21" r="9" fill="#eab308" />
              <circle cx="35" cy="30" r="7.5" fill="#eab308" />
              <circle cx="24" cy="34" r="6.5" fill="#eab308" />
              <circle cx="19" cy="42" r="4.5" fill="#eab308" />

              {/* Black/Charcoal node group */}
              <path 
                d="M 70 36 L 81 27 L 91 38" 
                stroke="#1a1a1a" 
                strokeWidth="13" 
                strokeLinecap="round" 
                strokeLinejoin="round" 
              />
              <circle cx="70" cy="36" r="9.5" fill="#1a1a1a" />
              <circle cx="81" cy="27" r="7.5" fill="#1a1a1a" />
              <circle cx="91" cy="38" r="8.5" fill="#1a1a1a" />
              <circle cx="95" cy="23" r="4.5" fill="#1a1a1a" />
            </svg>
          </div>
          <h2 className="text-2xl font-bold tracking-tight text-white font-sans">Eafa Assets Portal Gateway</h2>
          <p className="text-sm text-slate-400 mt-1.5">Enter operational credentials to access your sheets</p>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="space-y-5">
          {error && (
            <div className="p-3.5 bg-red-500/10 border border-red-500/30 text-red-400 text-xs rounded-xl flex items-start gap-2.5 animate-bounce">
              <ShieldAlert className="w-4.5 h-4.5 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          {/* Username Input */}
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-slate-300 tracking-wider uppercase">User ID</label>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 flex items-center pl-3.5 text-slate-500 pointer-events-none">
                <User className="w-4.5 h-4.5" />
              </span>
              <input
                type="text"
                required
                placeholder="e.g. admin"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                className="w-full pl-10 pr-4 py-2.5 bg-slate-950/40 hover:bg-slate-950/60 font-mono text-sm text-white placeholder-slate-500 border border-slate-700 rounded-xl focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-all"
                disabled={loading}
              />
            </div>
          </div>

          {/* Password Input */}
          <div className="space-y-1.5">
            <div className="flex justify-between items-center">
              <label className="text-xs font-semibold text-slate-300 tracking-wider uppercase">Key Phrase</label>
              <div className="text-[10px] text-slate-400 font-mono lowercase select-none">Case Sensitive</div>
            </div>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 flex items-center pl-3.5 text-slate-500 pointer-events-none">
                <KeyRound className="w-4.5 h-4.5" />
              </span>
              <input
                type={showPassword ? "text" : "password"}
                required
                placeholder="••••••••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full pl-10 pr-10 py-2.5 bg-slate-950/40 hover:bg-slate-950/60 font-mono text-sm text-white placeholder-slate-500 border border-slate-700 rounded-xl focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-all"
                disabled={loading}
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute inset-y-0 right-0 flex items-center pr-3.5 text-slate-500 hover:text-slate-300"
                tabIndex={-1}
              >
                {showPassword ? <EyeOff className="w-4.5 h-4.5" /> : <Eye className="w-4.5 h-4.5" />}
              </button>
            </div>
          </div>

          {/* Submit Button */}
          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 px-4 bg-indigo-600 hover:bg-indigo-500 active:bg-indigo-700 text-white rounded-xl font-medium text-sm shadow-lg shadow-indigo-600/20 active:shadow-none hover:translate-y-[-1px] active:translate-y-[1px] transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-55"
          >
            {loading ? (
              <>
                <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                <span>Authorizing Security State...</span>
              </>
            ) : (
              <span>Unlock Operational Vault</span>
            )}
          </button>
        </form>

        {/* Footnote credentials */}
        <div className="mt-8 pt-6 border-t border-slate-700/40 text-center space-y-1 leading-relaxed select-text">
          <p className="text-[10px] tracking-wider text-slate-500 uppercase">Test Credentials Guide</p>
          <div className="text-xs text-slate-400 font-mono">
            Admin: <span className="text-indigo-400 select-all">admin</span> / Password: <span className="text-indigo-400 select-all">NewlifeAdmin123!</span>
          </div>
          <div className="text-xs text-slate-400 font-mono">
            Staff: <span className="text-purple-400 select-all">staff</span> / Password: <span className="text-purple-400 select-all">StaffNewlife123!</span>
          </div>
          <div className="text-xs text-slate-400 font-mono">
            Guest (View): <span className="text-amber-400 select-all">guest</span> / Password: <span className="text-amber-400 select-all">NewlifeGuest123!</span>
          </div>
        </div>

      </div>
    </div>
  );
}
