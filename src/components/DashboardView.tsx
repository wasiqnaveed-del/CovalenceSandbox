/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { 
  ResponsiveContainer, 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  Tooltip, 
  PieChart, 
  Pie, 
  Cell, 
  Legend, 
  AreaChart, 
  Area 
} from 'recharts';
import { 
  Package, 
  Wrench, 
  AlertTriangle, 
  DollarSign, 
  ShieldAlert, 
  Activity, 
  ArrowUpRight 
} from 'lucide-react';
import { AppDatabase } from '../types';

interface DashboardViewProps {
  db: AppDatabase;
  onNavigateToTab: (tab: string) => void;
}

const COLORS = ['#6366f1', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6'];

export default function DashboardView({ db, onNavigateToTab }: DashboardViewProps) {
  
  // --- Calculate stats ---
  const totalAssetsCount = db.assets.reduce((sum, a) => sum + (a.quantity || 1), 0);
  
  // Total inventory capital
  const totalHoldingsValue = db.assets.reduce((sum, a) => {
    const q = a.quantity || 1;
    const price = a.purchasePrice || 0;
    return sum + (price * q);
  }, 0);

  // All time operating expenses (Sum of maintenance values + breakdown repair costs + operational receipts)
  const totalMaintenanceExp = db.maintenance.reduce((sum, m) => sum + (m.cost || 0), 0);
  const totalBreakdownExp = db.breakdowns.reduce((sum, b) => sum + (b.cost || 0), 0);
  const totalGeneralExp = db.expenses.reduce((sum, e) => sum + (e.amount || 0), 0);
  const totalOperatingOutlay = totalMaintenanceExp + totalBreakdownExp + totalGeneralExp;

  // Count active breakdowns
  const openBreakdowns = db.breakdowns.filter(b => b.status !== 'Resolved').length;

  // Active services
  const upcomingSchedulesCount = db.schedules.filter(s => s.status === 'Scheduled').length;

  // --- Prepare category charts data ---
  const categoryMap: Record<string, { name: string; value: number; count: number }> = {};
  db.assets.forEach(a => {
    const cat = a.category || 'Other';
    const netValue = (a.purchasePrice || 0) * (a.quantity || 1);
    if (!categoryMap[cat]) {
      categoryMap[cat] = { name: cat, value: 0, count: 0 };
    }
    categoryMap[cat].value += netValue;
    categoryMap[cat].count += a.quantity || 1;
  });
  const categoryChartData = Object.values(categoryMap);

  // --- Prepare status shares pie details ---
  const statusCounts = { Active: 0, Maintenance: 0, Broken: 0, Disposed: 0 };
  db.assets.forEach(a => {
    const status = a.status || 'Active';
    if (statusCounts[status] !== undefined) {
      statusCounts[status] += a.quantity || 1;
    }
  });
  const statusChartData = Object.entries(statusCounts).map(([name, value]) => ({ name, value })).filter(d => d.value > 0);

  // --- Compile recent issues for feeds ---
  const criticalIssues = db.breakdowns.filter(b => b.status !== 'Resolved').slice(0, 4);
  const upcomingServices = db.schedules.filter(s => s.status === 'Scheduled').slice(0, 4);

  return (
    <div className="flex-1 p-6 space-y-6 overflow-y-auto font-sans">
      
      {/* Intro Greetings Banner */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold tracking-tight text-slate-800">Operational Oversight Console</h2>
          <p className="text-xs text-slate-500 mt-0.5">Real-time indicators synchronized across physical assets and maintenance databases.</p>
        </div>
        <div className="flex items-center gap-2 bg-emerald-50 text-emerald-700 hover:bg-emerald-100 border border-emerald-100 px-3 py-1.5 rounded-xl text-xs font-semibold cursor-pointer select-none">
          <Activity className="w-4.5 h-4.5 animate-pulse text-emerald-500 shrink-0" />
          <span>Systems Healthy & Integrated</span>
        </div>
      </div>

      {/* KPI Bento Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        
        {/* Card 1: Asset Value */}
        <div className="bg-white rounded-2xl border border-slate-100 p-5 shadow-xs flex items-start gap-4 hover:shadow-md hover:border-slate-200/80 transition-all">
          <div className="p-3 bg-indigo-50 text-indigo-600 rounded-xl">
            <Package className="w-5 h-5" />
          </div>
          <div className="space-y-1.5">
            <p className="text-[10px] font-bold tracking-wider text-slate-400 uppercase">Capital Inventory Holdings</p>
            <h3 className="text-xl font-bold text-slate-800 tracking-tight">
              PKR {totalHoldingsValue.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
            </h3>
            <p className="text-[11px] text-slate-500 font-mono">
              Count: <span className="font-bold text-indigo-600 font-sans">{totalAssetsCount}</span> items in stock
            </p>
          </div>
        </div>

        {/* Card 2: Operating layout */}
        <div className="bg-white rounded-2xl border border-slate-100 p-5 shadow-xs flex items-start gap-4 hover:shadow-md hover:border-slate-200/80 transition-all">
          <div className="p-3 bg-emerald-50 text-emerald-600 rounded-xl">
            <DollarSign className="w-5 h-5" />
          </div>
          <div className="space-y-1.5">
            <p className="text-[10px] font-bold tracking-wider text-slate-400 uppercase">Combined Operating Costs</p>
            <h3 className="text-xl font-bold text-slate-800 tracking-tight">
              PKR {totalOperatingOutlay.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
            </h3>
            <p className="text-[11px] text-slate-500 font-mono">
              Incidentals: <span className="font-bold text-emerald-600 font-sans">PKR {totalGeneralExp.toLocaleString()}</span> POs
            </p>
          </div>
        </div>

        {/* Card 3: Active incidents list */}
        <div className="bg-white rounded-2xl border border-slate-100 p-5 shadow-xs flex items-start gap-4 hover:shadow-md hover:border-slate-200/80 transition-all">
          <div className="p-3 bg-rose-50 text-rose-600 rounded-xl">
            <AlertTriangle className="w-5 h-5" />
          </div>
          <div className="space-y-1.5">
            <p className="text-[10px] font-bold tracking-wider text-slate-400 uppercase">Pending Incident Reports</p>
            <h3 className="text-xl font-bold text-slate-800 tracking-tight">{openBreakdowns} Active</h3>
            <p className="text-[11px] text-slate-500 flex items-center gap-1">
              <span className="w-2 h-2 rounded-full bg-rose-500 animate-ping shrink-0" />
              <span>Downtime loss tracking active</span>
            </p>
          </div>
        </div>

        {/* Card 4: Maintenance tracker */}
        <div className="bg-white rounded-2xl border border-slate-100 p-5 shadow-xs flex items-start gap-4 hover:shadow-md hover:border-slate-200/80 transition-all">
          <div className="p-3 bg-amber-50 text-amber-600 rounded-xl">
            <Wrench className="w-5 h-5" />
          </div>
          <div className="space-y-1.5">
            <p className="text-[10px] font-bold tracking-wider text-slate-400 uppercase">Upcoming Service Intervals</p>
            <h3 className="text-xl font-bold text-slate-800 tracking-tight">{upcomingSchedulesCount} Queued</h3>
            <p className="text-[11px] text-slate-500">Scheduled prevention cycles</p>
          </div>
        </div>

      </div>

      {/* Visual Analytics Sections (Graphs) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Left column: Categories investment Bar chart */}
        <div className="bg-white rounded-2xl border border-slate-100 p-5 shadow-xs lg:col-span-8 flex flex-col space-y-4">
          <div className="flex justify-between items-center">
            <div>
              <h4 className="text-sm font-bold text-slate-800">Operational Value by Inventory Category</h4>
              <p className="text-xs text-slate-400">Sum of purchase pricing grouped by asset category label</p>
            </div>
            <button
              onClick={() => onNavigateToTab('reports')}
              className="text-xs font-semibold text-indigo-600 hover:text-indigo-700 flex items-center gap-0.5"
            >
              <span>Full Analytics</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="h-72 w-full text-xs">
            {categoryChartData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={categoryChartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <XAxis dataKey="name" stroke="#94a3b8" fontSize={10} tickLine={false} />
                  <YAxis stroke="#94a3b8" fontSize={10} tickLine={false} tickFormatter={(v) => `PKR ${v}`} />
                  <Tooltip formatter={(value) => [`PKR ${value.toLocaleString()}`, "Book Value"]} />
                  <Bar dataKey="value" radius={[6, 6, 0, 0]} fill="#6366f1">
                    {categoryChartData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full flex items-center justify-center text-slate-400 font-sans">
                No asset inventory logged yet. Click Asset Catalog tab.
              </div>
            )}
          </div>
        </div>

        {/* Right column: Distribution status Pie chart */}
        <div className="bg-white rounded-2xl border border-slate-100 p-5 shadow-xs lg:col-span-4 flex flex-col space-y-4">
          <div>
            <h4 className="text-sm font-bold text-slate-800">Asset Health Distribution</h4>
            <p className="text-xs text-slate-400">Distribution of logged asset units by operational status</p>
          </div>

          <div className="h-56 w-full flex items-center justify-center text-xs">
            {statusChartData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={statusChartData}
                    cx="50%"
                    cy="48%"
                    innerRadius={50}
                    outerRadius={75}
                    paddingAngle={3}
                    dataKey="value"
                  >
                    {statusChartData.map((entry, index) => {
                      let color = '#3b82f6';
                      if (entry.name === 'Active') color = '#10b981';
                      if (entry.name === 'Maintenance') color = '#f59e0b';
                      if (entry.name === 'Broken') color = '#ef4444';
                      if (entry.name === 'Disposed') color = '#64748b';
                      return <Cell key={`cell-${index}`} fill={color} />;
                    })}
                  </Pie>
                  <Tooltip formatter={(value) => [`${value} units`, "Holdings"]} />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <div className="text-slate-400 font-sans">No records logged.</div>
            )}
          </div>

          <div className="grid grid-cols-2 gap-2 text-[11px] font-sans pb-1">
            <div className="flex items-center gap-1.5 text-slate-600">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 shrink-0" />
              <span>Active: {statusCounts.Active}</span>
            </div>
            <div className="flex items-center gap-1.5 text-slate-600">
              <span className="w-2.5 h-2.5 rounded-full bg-amber-500 shrink-0" />
              <span>Maintenance: {statusCounts.Maintenance}</span>
            </div>
            <div className="flex items-center gap-1.5 text-slate-600">
              <span className="w-2.5 h-2.5 rounded-full bg-rose-500 shrink-0" />
              <span>Broken: {statusCounts.Broken}</span>
            </div>
            <div className="flex items-center gap-1.5 text-slate-600">
              <span className="w-2.5 h-2.5 rounded-full bg-slate-500 shrink-0" />
              <span>Disposed: {statusCounts.Disposed}</span>
            </div>
          </div>
        </div>

      </div>

      {/* Critical Feeds */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        
        {/* Left Panel: Active Incident break-downs */}
        <div className="bg-white rounded-2xl border border-slate-100 p-5 shadow-xs flex flex-col space-y-4">
          <div className="flex justify-between items-center">
            <h4 className="text-sm font-bold text-slate-800 flex items-center gap-1.5">
              <ShieldAlert className="w-4.5 h-4.5 text-rose-500" />
              Critical Breakdown & Failure Incidents
            </h4>
            <span className="text-[10px] font-mono font-bold bg-rose-50 text-rose-600 px-2 py-0.5 rounded-full uppercase">
              {criticalIssues.length} Unresolved
            </span>
          </div>

          <div className="space-y-3 flex-1 overflow-y-auto pr-1">
            {criticalIssues.length > 0 ? (
              criticalIssues.map((issue) => {
                const asset = db.assets.find(a => a.id === issue.assetId);
                return (
                  <div key={issue.id} className="p-3 bg-rose-50/50 hover:bg-rose-50 border border-rose-100/50 rounded-xl flex items-start gap-3 transition-all">
                    <span className={`w-2 h-2 rounded-full mt-1.5 shrink-0 ${issue.severity === 'Critical' ? 'bg-red-500 animate-ping' : 'bg-amber-500'}`} />
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-bold text-slate-800 truncate">{asset ? asset.name : "Unknown Asset"}</span>
                        <span className="text-[10px] uppercase font-mono tracking-wider font-bold text-rose-700">{issue.severity}</span>
                      </div>
                      <p className="text-xs text-slate-500 line-clamp-1 mt-0.5">{issue.description}</p>
                      <div className="flex items-center justify-between text-[10px] text-slate-400 font-mono mt-2">
                        <span>Reported: {issue.reportedDate}</span>
                        <span>Downtime: {issue.downtimeHours}h</span>
                      </div>
                    </div>
                  </div>
                );
              })
            ) : (
              <div className="text-center py-8 text-xs text-slate-400 font-sans">
                Excellent! All machine breakdowns have been resolved.
              </div>
            )}
          </div>
        </div>

        {/* Right Panel: Preventative Services list */}
        <div className="bg-white rounded-2xl border border-slate-100 p-5 shadow-xs flex flex-col space-y-4">
          <div className="flex justify-between items-center">
            <h4 className="text-sm font-bold text-slate-800 flex items-center gap-1.5">
              <Wrench className="w-4.5 h-4.5 text-indigo-500" />
              Upcoming Scheduled Service & Calibrations
            </h4>
            <span className="text-[10px] font-mono font-bold bg-indigo-50 text-indigo-600 px-2 py-0.5 rounded-full uppercase">
              {upcomingServices.length} Next up
            </span>
          </div>

          <div className="space-y-3 flex-1 overflow-y-auto pr-1">
            {upcomingServices.length > 0 ? (
              upcomingServices.map((service) => {
                const asset = db.assets.find(a => a.id === service.assetId);
                return (
                  <div key={service.id} className="p-3 bg-indigo-50/20 hover:bg-indigo-50 border border-indigo-100/40 rounded-xl flex items-start gap-3 transition-all">
                    <span className="w-2 h-2 rounded-full bg-indigo-500 mt-1.5 shrink-0" />
                    <div className="flex-1 min-w-0 font-sans">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-bold text-slate-800 truncate">{service.eventName}</span>
                        <span className="text-[10px] font-mono text-indigo-600 font-semibold">{service.frequency}</span>
                      </div>
                      <p className="text-xs text-slate-500 line-clamp-2 mt-0.5">{asset ? `Asset: ${asset.name}` : "General operational log"}</p>
                      <div className="flex items-center justify-between text-[10px] text-slate-400 font-mono mt-1.5">
                        <span>Date: {service.scheduledDate}</span>
                        <span>Assigned: {service.staffAssigned}</span>
                      </div>
                    </div>
                  </div>
                );
              })
            ) : (
              <div className="text-center py-8 text-xs text-slate-400 font-sans">
                No preventative tasks scheduled for the next 7 days.
              </div>
            )}
          </div>
        </div>

      </div>

    </div>
  );
}
