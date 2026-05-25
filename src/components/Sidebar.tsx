/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { 
  BarChart3, 
  Package, 
  Settings, 
  LogOut, 
  Wrench, 
  AlertTriangle, 
  DollarSign, 
  CalendarRange, 
  FileText,
  User,
  ShieldAlert,
  QrCode
} from 'lucide-react';
import { AppUser } from '../types';

interface SidebarProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  user: AppUser;
  onLogout: () => void;
}

export default function Sidebar({ activeTab, setActiveTab, user, onLogout }: SidebarProps) {
  const menuItems = [
    { id: 'dashboard', name: 'Dashboard', icon: BarChart3 },
    { id: 'assets', name: 'Asset Catalog', icon: Package },
    { id: 'qr-inspector', name: 'QR Quick Inspector', icon: QrCode },
    { id: 'maintenance', name: 'Maintenance', icon: Wrench },
    { id: 'breakdowns', name: 'Breakdown Logs', icon: AlertTriangle },
    { id: 'expenses', name: 'Operating Expenses', icon: DollarSign },
    { id: 'schedules', name: 'Service Schedules', icon: CalendarRange },
    { id: 'reports', name: 'Reporting Engine', icon: FileText },
  ];

  return (
    <div className="w-64 bg-slate-900 border-r border-slate-800 flex flex-col h-full text-slate-300">
      
      {/* Brand Profile Header */}
      <div className="p-6 border-b border-slate-800 flex items-center gap-3">
        <div className="w-10 h-10 rounded-xl bg-white flex items-center justify-center p-1.5 shadow-md shadow-slate-950/20 select-none shrink-0 border border-slate-200">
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
        <div>
          <h1 className="text-sm font-bold tracking-tight text-white leading-tight">Eafa Assets Operations</h1>
          <p className="text-[10px] text-slate-400 tracking-wider uppercase mt-0.5">Control Center</p>
        </div>
      </div>

      {/* Role Indicator Card */}
      <div className="px-4 py-3 m-4 bg-slate-800/40 rounded-xl border border-slate-700/30 flex items-center gap-2.5">
        <div className="p-1.5 rounded-lg bg-indigo-500/10 text-indigo-400">
          <User className="w-4 h-4" />
        </div>
        <div className="flex-1 min-w-0">
          <div className="text-xs font-semibold text-slate-100 truncate">{user.fullName}</div>
          <div className="flex items-center gap-1 mt-0.5">
            {user.role === 'ADMIN' ? (
              <span className="inline-flex items-center text-[9px] font-mono font-bold tracking-wider px-1.5 py-0.5 bg-emerald-500/15 text-emerald-400 rounded-full">
                ADMIN ACCESS
              </span>
            ) : user.role === 'STAFF' ? (
              <span className="inline-flex items-center text-[9px] font-mono font-bold tracking-wider px-1.5 py-0.5 bg-indigo-500/15 text-indigo-400 rounded-full">
                STAFF LOGS LOCK
              </span>
            ) : (
              <span className="inline-flex items-center text-[9px] font-mono font-bold tracking-wider px-1.5 py-0.5 bg-amber-500/15 text-amber-400 rounded-full">
                GUEST READ ONLY
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Navigation Group */}
      <nav className="flex-1 px-3 py-2 space-y-1 overflow-y-auto">
        {menuItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-medium transition-all duration-150 cursor-pointer ${
                isActive 
                  ? 'bg-indigo-600/95 text-white shadow-md shadow-indigo-600/10' 
                  : 'hover:bg-slate-800 text-slate-400 hover:text-slate-200'
              }`}
            >
              <Icon className={`w-4 h-4 shrink-0 ${isActive ? 'text-white' : 'text-slate-400'}`} />
              <span>{item.name}</span>
            </button>
          );
        })}
      </nav>

      {/* Logout Footer Section */}
      <div className="p-4 border-t border-slate-800 space-y-3">
        <button
          onClick={onLogout}
          className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-medium bg-slate-950/20 hover:bg-red-500/10 hover:text-red-400 text-slate-400 transition-all cursor-pointer"
        >
          <LogOut className="w-4 h-4" />
          <span>Exit Account Gateway</span>
        </button>
        <div className="text-center text-[9px] text-slate-500 font-mono select-none">
          powered by <a href="mailto:wasiqnaveed@covalence.work" className="hover:text-amber-400 underline transition-all">wasiqnaveed@covalence.work</a>
        </div>
      </div>

    </div>
  );
}
