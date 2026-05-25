/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { 
  ResponsiveContainer, 
  AreaChart, 
  Area, 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  Tooltip, 
  Cell, 
  CartesianGrid 
} from 'recharts';
import { FileText, Download, TrendingUp, DollarSign, Clock, LayoutGrid, CheckCircle2, Lock } from 'lucide-react';
import { AppDatabase, AppUser } from '../types';
import { exportDatabaseToPDF } from '../utils/reports';

interface ReportsViewProps {
  db: AppDatabase;
  user: AppUser;
}

const SHADES = ['#5b21b6', '#6366f1', '#3b82f6', '#06b6d4', '#10b981', '#f59e0b', '#ef4444'];

export default function ReportsView({ db, user }: ReportsViewProps) {
  
  // --- Trigger Custom PDF Export ---
  const handleExportPDF = () => {
    exportDatabaseToPDF(db, "Unified Operational Audit & Inventory Report");
  };

  // --- Compute Finance & Outlays ---
  const totalHoldingsValue = db.assets.reduce((sum, a) => sum + ((a.purchasePrice || 0) * (a.quantity || 1)), 0);
  
  const mCost = db.maintenance.reduce((sum, m) => sum + (m.cost || 0), 0);
  const bCost = db.breakdowns.reduce((sum, b) => sum + (b.cost || 0), 0);
  const expCost = db.expenses.reduce((sum, e) => sum + (e.amount || 0), 0);
  const totalOutlay = mCost + bCost + expCost;

  // Pie chart replacement for cost breakdown
  const costBreakdownData = [
    { name: 'Incidental Expenses', value: expCost, color: '#6366f1' },
    { name: 'Emergency Breakdowns', value: bCost, color: '#f43f5e' },
    { name: 'Preventative Maint', value: mCost, color: '#10b981' }
  ].filter(d => d.value > 0);

  // Category values grouped for Recharts Area
  const catSummaryMap: Record<string, { category: string; capital: number; maintenance: number }> = {};
  
  // Base categories
  db.assets.forEach(a => {
    const cat = a.category || 'Other';
    if (!catSummaryMap[cat]) {
      catSummaryMap[cat] = { category: cat, capital: 0, maintenance: 0 };
    }
    catSummaryMap[cat].capital += (a.purchasePrice || 0) * (a.quantity || 1);
  });

  // Maintenance costs mapping to categories
  db.maintenance.forEach(m => {
    const asset = db.assets.find(a => a.id === m.assetId);
    const cat = asset ? asset.category : 'Other';
    if (!catSummaryMap[cat]) {
      catSummaryMap[cat] = { category: cat, capital: 0, maintenance: 0 };
    }
    catSummaryMap[cat].maintenance += m.cost || 0;
  });

  const summaryChartData = Object.values(catSummaryMap);

  // Downtime rates summary
  const totalDowntimeHours = db.breakdowns.reduce((sum, b) => sum + (b.downtimeHours || 0), 0);
  const resolvedCount = db.breakdowns.filter(b => b.status === "Resolved").length;
  const resolutionSpeedPercentage = db.breakdowns.length > 0 
    ? Math.round((resolvedCount / db.breakdowns.length) * 100) 
    : 100;

  return (
    <div className="flex-1 p-6 space-y-6 overflow-y-auto font-sans">
      
      {/* View Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold tracking-tight text-slate-800">Operational Auditing Engine</h2>
          <p className="text-xs text-slate-500 mt-0.5">Generate compliance files, evaluate capital outlays, and export full reports to standard A4 letter PDF format.</p>
        </div>

        {user.role === 'ADMIN' ? (
          <button
            onClick={handleExportPDF}
            className="inline-flex items-center justify-center gap-1.5 px-4.5 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-bold shadow-lg shadow-indigo-600/10 hover:shadow-xl active:shadow-none hover:-translate-y-0.5 transition-all cursor-pointer"
          >
            <Download className="w-4 h-4" />
            <span>Launch Official PDF Audit</span>
          </button>
        ) : (
          <button
            disabled
            className="inline-flex items-center justify-center gap-1.5 px-4.5 py-2.5 bg-slate-100 text-slate-400 border border-slate-200 rounded-xl text-xs font-semibold cursor-not-allowed select-none"
            title="PDF exports are restricted to administrator accounts only."
          >
            <Lock className="w-3.5 h-3.5 text-slate-400" />
            <span>Launch PDF Audit (Admin Only)</span>
          </button>
        )}
      </div>

      {/* KPI Ledger Summary row */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        
        {/* Metric 1 */}
        <div className="bg-white p-5 rounded-2xl border border-slate-100 flex items-start gap-4">
          <div className="p-3 bg-indigo-50 text-indigo-600 rounded-xl">
            <TrendingUp className="w-5 h-5" />
          </div>
          <div>
            <p className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">Book Inventory Holdings</p>
            <h3 className="text-xl font-bold text-slate-800 tracking-tight mt-1">
              PKR {totalHoldingsValue.toLocaleString(undefined, { minimumFractionDigits: 2 })}
            </h3>
            <p className="text-[11px] text-slate-400 mt-0.5">Physical assets logged capital cost</p>
          </div>
        </div>

        {/* Metric 2 */}
        <div className="bg-white p-5 rounded-2xl border border-slate-100 flex items-start gap-4">
          <div className="p-3 bg-emerald-50 text-emerald-600 rounded-xl">
            <DollarSign className="w-5 h-5" />
          </div>
          <div>
            <p className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">Accumulated Budget Costs</p>
            <h3 className="text-xl font-bold text-slate-800 tracking-tight mt-1">
              PKR {totalOutlay.toLocaleString(undefined, { minimumFractionDigits: 2 })}
            </h3>
            <p className="text-[11px] text-slate-400 mt-0.5">Total outflows across all operations</p>
          </div>
        </div>

        {/* Metric 3 */}
        <div className="bg-white p-5 rounded-2xl border border-slate-100 flex items-start gap-4">
          <div className="p-3 bg-amber-50 text-amber-600 rounded-xl">
            <Clock className="w-5 h-5" />
          </div>
          <div>
            <p className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">Accumulated Downtime Damage</p>
            <h3 className="text-xl font-bold text-slate-800 tracking-tight mt-1">{totalDowntimeHours} Lost Hours</h3>
            <p className="text-[11px] text-slate-400 mt-0.5">Speed index: {resolutionSpeedPercentage}% resolved</p>
          </div>
        </div>

      </div>

      {/* Graphs Analytics grids */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Area graph Left: Category Capital Investment Stack */}
        <div className="bg-white rounded-2xl border border-slate-100 p-5 shadow-xs lg:col-span-7 flex flex-col space-y-4">
          <div>
            <h4 className="text-sm font-bold text-slate-800">Operational Assets vs Maintenance Value by Category</h4>
            <p className="text-xs text-slate-400">Comparing book holding costs to active cumulative preventative expenses</p>
          </div>

          <div className="h-72 w-full text-xs">
            {summaryChartData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={summaryChartData} margin={{ top: 10, right: 10, left: -10, bottom: 0 }}>
                  <CartesianGrid stroke="#f1f5f9" strokeDasharray="3 3" vertical={false} />
                  <XAxis dataKey="category" stroke="#94a3b8" fontSize={9.5} tickLine={false} />
                  <YAxis stroke="#94a3b8" fontSize={9.5} tickLine={false} tickFormatter={(v) => `PKR ${v}`} />
                  <Tooltip formatter={(value) => [`PKR ${value.toLocaleString()}`, "Book Value"]} />
                  <Area type="monotone" dataKey="capital" stackId="1" stroke="#6366f1" fill="#818cf8" fillOpacity={0.15} name="Total Asset Holdings" />
                  <Area type="monotone" dataKey="maintenance" stackId="2" stroke="#10b981" fill="#34d399" fillOpacity={0.1} name="Maintenance Cost outlays" />
                </AreaChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full flex items-center justify-center text-slate-400 select-none">No active database records found.</div>
            )}
          </div>
        </div>

        {/* Bar chart Right: Money Outflows Breakdown */}
        <div className="bg-white rounded-2xl border border-slate-100 p-5 shadow-xs lg:col-span-5 flex flex-col space-y-4">
          <div>
            <h4 className="text-sm font-bold text-slate-800 font-sans">Corporate Cost Outflows Analysis</h4>
            <p className="text-xs text-slate-400">Comparing emergency repairs, incidental slips, and scheduled preventative measures</p>
          </div>

          <div className="h-56 w-full text-xs flex items-center justify-center">
            {costBreakdownData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={costBreakdownData} layout="vertical" margin={{ top: 10, right: 10, left: 30, bottom: 10 }}>
                  <XAxis type="number" stroke="#94a3b8" fontSize={9.5} tickLine={false} tickFormatter={(v) => `PKR ${v}`} />
                  <YAxis type="category" dataKey="name" stroke="#64748b" fontSize={9.5} tickLine={false} width={100} />
                  <Tooltip formatter={(v) => [`PKR ${v.toLocaleString()}`, "Spent"]} />
                  <Bar dataKey="value" radius={[0, 4, 4, 0]} barSize={18}>
                    {costBreakdownData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="text-slate-400 select-none">No expenditures cataloged.</div>
            )}
          </div>

          {/* Table summary of outlays inside widget */}
          <div className="border-t border-slate-100 pt-3.5 space-y-2 text-xs font-sans">
            <div className="flex justify-between items-center text-slate-500 font-medium">
              <span>Scheduled Preventive Care:</span>
              <span className="font-mono text-slate-700 font-bold">PKR {mCost.toLocaleString()}</span>
            </div>
            <div className="flex justify-between items-center text-slate-500 font-medium font-sans">
              <span>Emergency Downtime Fixes:</span>
              <span className="font-mono text-slate-700 font-bold">PKR {bCost.toLocaleString()}</span>
            </div>
            <div className="flex justify-between items-center text-slate-500 font-medium">
              <span>Approved General Vouchers:</span>
              <span className="font-mono text-slate-700 font-bold">PKR {expCost.toLocaleString()}</span>
            </div>
          </div>
        </div>

      </div>

      {/* PDF Export Checklist and Guideline */}
      <div className="bg-indigo-50/50 p-5 rounded-2xl border border-indigo-150/40 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div className="flex items-start gap-3.5">
          <div className="p-2.5 bg-indigo-600 text-white rounded-xl shadow-md">
            <FileText className="w-5 h-5" />
          </div>
          <div>
            <h4 className="text-sm font-bold text-slate-800">Compliance & Regulatory Safety Auditing</h4>
            <p className="text-xs text-slate-500 max-w-[500px] leading-relaxed mt-0.5 font-sans">
              This report compiles data lines matching accounting standards and tracks asset health checklists. Perfect for annual general audits.
            </p>
          </div>
        </div>
        {user.role === 'ADMIN' ? (
          <button
            onClick={handleExportPDF}
            className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold rounded-xl shadow-md space-x-1.5 transition-all cursor-pointer"
          >
            <span>Compile Compliance PDF</span>
          </button>
        ) : (
          <button
            disabled
            className="px-4 py-2 bg-slate-100 text-slate-400 border border-slate-200 text-xs font-bold rounded-xl cursor-not-allowed select-none inline-flex items-center gap-1.5"
            title="PDF exports are restricted to administrator accounts only."
          >
            <Lock className="w-3.5 h-3.5 text-slate-400" />
            <span>Compile PDF (Admin Only)</span>
          </button>
        )}
      </div>

      {/* System Activity Audit Log Trail Ledger */}
      <div className="bg-white rounded-2xl border border-slate-100 p-5 shadow-xs flex flex-col space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-100 pb-3">
          <div>
            <h4 className="text-sm font-bold text-slate-800">Security System Audit Log Trail</h4>
            <p className="text-xs text-slate-400">Chronological history of all data modification actions, updates, creations, and operator actions</p>
          </div>
          <span className="inline-flex items-center gap-1.5 text-[10px] font-mono font-bold tracking-wider px-2 py-1 bg-indigo-50 text-indigo-600 rounded-lg">
            <span>{db.auditLogs?.length || 0} Records Captured</span>
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-slate-100 text-[10px] text-slate-400 uppercase tracking-wider font-semibold">
                <th className="py-2.5 px-3">Timestamp</th>
                <th className="py-2.5 px-3">Authorized Operator</th>
                <th className="py-2.5 px-3">Action Type</th>
                <th className="py-2.5 px-3">Modifications Summary / Details</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50 font-sans">
              {db.auditLogs && db.auditLogs.length > 0 ? (
                db.auditLogs.slice(0, 15).map((log) => (
                  <tr key={log.id} className="hover:bg-slate-50/50 transition-colors">
                    <td className="py-2.5 px-3 font-mono text-[11px] text-slate-500 whitespace-nowrap">{log.timestamp}</td>
                    <td className="py-2.5 px-3 font-medium text-slate-700">{log.user}</td>
                    <td className="py-2.5 px-3">
                      <span className={`inline-flex items-center text-[10px] px-2 py-0.5 rounded-full font-semibold ${
                        log.action.includes('Add') || log.action.includes('Create') ? 'bg-emerald-50 text-emerald-600' :
                        log.action.includes('Update') || log.action.includes('Modified') ? 'bg-blue-50 text-blue-600' :
                        log.action.includes('Delete') || log.action.includes('Purged') ? 'bg-rose-50 text-rose-600' :
                        'bg-slate-50 text-slate-600'
                      }`}>
                        {log.action}
                      </span>
                    </td>
                    <td className="py-2.5 px-3 text-slate-600 max-w-sm truncate" title={log.details}>
                      {log.details}
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={4} className="py-8 text-center text-slate-400 font-medium">
                    No system activity logged in the operational database.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
        
        {db.auditLogs && db.auditLogs.length > 15 && (
          <div className="text-[10px] font-mono text-center text-slate-400">
            Showing latest 15 operations. Remaining log trails persisted to the Google Sheet tab "AuditLogs".
          </div>
        )}
      </div>

    </div>
  );
}
