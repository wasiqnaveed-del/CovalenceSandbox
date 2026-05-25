/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Plus, Check, Edit2, Trash2, X, AlertTriangle, ShieldCheck, Clock, Hammer, ShieldAlert, AlertCircle } from 'lucide-react';
import { BreakdownLog, Asset, AppUser } from '../types';
import { generateNextId } from '../utils/idGenerator';

interface BreakdownViewProps {
  breakdowns: BreakdownLog[];
  assets: Asset[];
  user: AppUser;
  onAdd: (log: BreakdownLog) => void;
  onUpdate: (log: BreakdownLog) => void;
  onDelete: (id: string) => void;
}

export default function BreakdownView({ breakdowns, assets, user, onAdd, onUpdate, onDelete }: BreakdownViewProps) {
  const [showModal, setShowModal] = useState(false);
  const [editingLog, setEditingLog] = useState<BreakdownLog | null>(null);

  // Modern Embedded React Confirm states
  const [deleteTarget, setDeleteTarget] = useState<{ id: string; name: string } | null>(null);
  const [roleError, setRoleError] = useState<string | null>(null);

  // Form Fields State
  const [formAssetId, setFormAssetId] = useState('');
  const [formDescription, setFormDescription] = useState('');
  const [formDowntime, setFormDowntime] = useState(0);
  const [formResolution, setFormResolution] = useState('');
  const [formCost, setFormCost] = useState(0);
  const [formSeverity, setFormSeverity] = useState<'Medium' | 'High' | 'Critical'>('Medium');
  const [formStatus, setFormStatus] = useState<'Open' | 'Resolving' | 'Resolved'>('Open');
  const [formDate, setFormDate] = useState('');

  const handleOpenAdd = () => {
    if (user.role !== 'ADMIN') {
      setRoleError("ROLE RESTRICTION: Only administrator accounts have permission to log new emergency breakdowns on this terminal.");
      return;
    }
    setEditingLog(null);
    setFormAssetId(assets[0]?.id || '');
    setFormDescription('');
    setFormDowntime(0);
    setFormResolution('');
    setFormCost(0);
    setFormSeverity('Medium');
    setFormStatus('Open');
    setFormDate(new Date().toISOString().split('T')[0]);
    setShowModal(true);
  };

  const handleOpenEdit = (log: BreakdownLog) => {
    if (user.role !== 'ADMIN') {
      setRoleError("ROLE RESTRICTION: Only administrator accounts have permission to modify breakdown logs on this terminal.");
      return;
    }
    setEditingLog(log);
    setFormAssetId(log.assetId);
    setFormDescription(log.description);
    setFormDowntime(log.downtimeHours);
    setFormResolution(log.resolution);
    setFormCost(log.cost);
    setFormSeverity(log.severity);
    setFormStatus(log.status);
    setFormDate(log.reportedDate);
    setShowModal(true);
  };

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    const targetLog: BreakdownLog = {
      id: editingLog ? editingLog.id : generateNextId(breakdowns.map(b => b.id), 'BD-', 1001),
      assetId: formAssetId,
      reportedDate: formDate,
      description: formDescription.trim(),
      downtimeHours: Number(formDowntime) || 0,
      resolution: formResolution.trim(),
      cost: Number(formCost) || 0,
      severity: formSeverity,
      status: formStatus
    };

    if (editingLog) {
      onUpdate(targetLog);
    } else {
      onAdd(targetLog);
    }
    setShowModal(false);
  };

  const handleDeleteTrigger = (id: string, name: string) => {
    if (user.role !== 'ADMIN') {
      setRoleError("ROLE-BASED ERROR: Only users with ADMINISTRATOR credentials have the permission level required to delete breakdown logs.");
      return;
    }
    setDeleteTarget({ id, name });
  };

  return (
    <div className="flex-1 p-6 flex flex-col min-h-0 space-y-6 overflow-hidden font-sans">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 shrink-0">
        <div>
          <h2 className="text-xl font-bold tracking-tight text-slate-800">Forced Breakdowns & Incidents</h2>
          <p className="text-xs text-slate-500 mt-0.5 font-sans">Track machinery lock-outs, physical fault resolutions, and calculate accumulated downtime financial loss.</p>
        </div>
        
        <button
          onClick={handleOpenAdd}
          className="inline-flex items-center justify-center gap-1.5 px-4 py-2 bg-rose-600 hover:bg-rose-500 text-white rounded-xl text-xs font-semibold shadow-md shadow-rose-600/10 cursor-pointer transition-all"
        >
          <Plus className="w-4 h-4" />
          <span>Log New Breakdown</span>
        </button>
      </div>

      {/* Main Table View */}
      <div className="flex-1 bg-white border border-slate-100 rounded-2xl overflow-hidden flex flex-col shadow-xs min-h-0">
        
        <div className="flex-1 overflow-auto">
          <table className="w-full text-left border-collapse">
            <thead className="bg-slate-50 border-b border-slate-100 sticky top-0 text-[10px] font-bold tracking-wider text-slate-400 uppercase font-mono">
              <tr>
                <th className="px-6 py-4">Incident Title / ID</th>
                <th className="px-6 py-4">Asset Affected</th>
                <th className="px-6 py-4">Reported Date</th>
                <th className="px-6 py-4">Lost Hours</th>
                <th className="px-6 py-4">Winding Cost</th>
                <th className="px-6 py-4 text-center">Severity</th>
                <th className="px-6 py-4 text-center">Status</th>
                <th className="px-6 py-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-xs">
              {breakdowns.length > 0 ? (
                breakdowns.map((log) => {
                  const asset = assets.find(a => a.id === log.assetId);
                  
                  // Status pill color
                  let statusBg = 'bg-rose-50 text-rose-700 border-rose-100';
                  if (log.status === 'Resolving') statusBg = 'bg-amber-50 text-amber-700 border-amber-100';
                  if (log.status === 'Resolved') statusBg = 'bg-emerald-50 text-emerald-700 border-emerald-100';

                  // Severity color
                  let severityColor = 'text-amber-600 bg-amber-50 border-amber-100';
                  if (log.severity === 'High') severityColor = 'text-orange-600 bg-orange-50 border-orange-100';
                  if (log.severity === 'Critical') severityColor = 'text-rose-600 bg-rose-50 border-rose-100';

                  return (
                    <tr key={log.id} className="hover:bg-slate-50/50 transition-colors">
                      <td className="px-6 py-4">
                        <div className="flex flex-col max-w-sm">
                          <span className="font-semibold text-slate-800 text-xs line-clamp-1">{log.description}</span>
                          <span className="text-[10px] text-slate-400 font-mono mt-0.5">Ref ID: {log.id}</span>
                        </div>
                      </td>
                      <td className="px-6 py-4 font-sans font-medium text-slate-600">
                        {asset ? `${asset.name} (${asset.id})` : log.assetId}
                      </td>
                      <td className="px-6 py-4 font-mono text-slate-500">{log.reportedDate}</td>
                      <td className="px-6 py-4 font-semibold font-mono text-slate-700 flex items-center gap-1 mt-1">
                        <Clock className="w-3.5 h-3.5 text-slate-400" />
                        <span>{log.downtimeHours} Hrs</span>
                      </td>
                      <td className="px-6 py-4 font-semibold font-mono text-slate-900">PKR {(log.cost || 0).toLocaleString()}</td>
                      <td className="px-6 py-4 text-center">
                        <span className={`inline-flex items-center text-[10px] font-bold px-2 py-0.5 border rounded-full ${severityColor}`}>
                          {log.severity}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-center">
                        <span className={`inline-flex items-center gap-1 text-[10px] font-bold px-2.5 py-1 border rounded-full ${statusBg}`}>
                          {log.status}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-right">
                        <div className="inline-flex items-center gap-2">
                          <button
                            onClick={() => handleOpenEdit(log)}
                            className="p-1 px-2.5 text-slate-500 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition-all text-[10px] font-bold border border-transparent hover:border-indigo-100 cursor-pointer flex items-center gap-1"
                          >
                            <Hammer className="w-3 h-3" />
                            <span>Triage</span>
                          </button>
                          <button
                            onClick={() => handleDeleteTrigger(log.id, log.description)}
                            className="p-1 px-2.5 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-all text-[10px] font-bold border border-transparent hover:border-red-100 cursor-pointer"
                          >
                            <Trash2 className="w-3 h-3" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              ) : (
                <tr>
                  <td colSpan={8} className="text-center py-10 text-slate-400 font-sans">
                    <div className="flex flex-col items-center justify-center space-y-1.5">
                      <ShieldCheck className="w-7 h-7 text-emerald-500 animate-bounce" />
                      <p className="text-xs font-semibold text-slate-700">Perfect Status! No machinery breakdowns logged.</p>
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Aggregate footer summary */}
        <div className="p-4 bg-slate-50 border-t border-slate-100 flex items-center justify-between shrink-0 font-sans text-[11px] text-slate-500 font-mono">
          <div>UNRESOLVED INCIDENTS: <span className="text-rose-600 font-bold font-sans">{breakdowns.filter(b => b.status !== 'Resolved').length} Active</span></div>
          <div>ACCUMULATED REPAIR OUTLAY: <span className="text-slate-900 font-sans font-black">PKR {breakdowns.reduce((sum, b) => sum + (b.cost || 0), 0).toLocaleString()}</span></div>
        </div>

      </div>

      {/* Add / Edit Modal Overlay */}
      {showModal && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl w-full max-w-lg shadow-2xl border border-slate-100 overflow-hidden flex flex-col animate-fade-in font-sans">
            
            <div className="px-6 py-4.5 bg-slate-50 border-b border-slate-100 flex justify-between items-center">
              <div className="flex items-center gap-2">
                <div className="p-2 bg-rose-50 rounded-xl text-rose-600">
                  <AlertTriangle className="w-5 h-5 animate-pulse" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-slate-800">
                    {editingLog ? `Resolve Incident: ${editingLog.id}` : "Log Fault & Machinery Breakdown"}
                  </h3>
                  <p className="text-xs text-slate-400">Trigger active emergency response pipelines</p>
                </div>
              </div>
              <button 
                onClick={() => setShowModal(false)}
                className="p-1 text-slate-400 hover:text-slate-600 rounded-lg hover:bg-slate-200 transition-all cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleFormSubmit} className="p-6 space-y-4">
              
              <div className="space-y-4">
                
                {/* Linked Asset */}
                <div className="space-y-1 font-sans">
                  <label className="text-xs font-semibold text-slate-500 uppercase">Affected Physical Asset</label>
                  <select
                    value={formAssetId}
                    onChange={(e) => setFormAssetId(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none focus:border-rose-500 text-slate-700"
                    required
                  >
                    {assets.map(asset => (
                      <option key={asset.id} value={asset.id}>{asset.name} ({asset.id})</option>
                    ))}
                  </select>
                </div>

                {/* Date */}
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-500 uppercase">Incident Date</label>
                  <input
                    type="date"
                    required
                    value={formDate}
                    onChange={(e) => setFormDate(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 focus:border-rose-500 rounded-xl text-xs focus:outline-none text-slate-700"
                  />
                </div>

                {/* Brief description */}
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-500 uppercase">Fault Symptoms / Description</label>
                  <textarea
                    rows={2}
                    required
                    placeholder="e.g. Spindle motor overheating, flashing warning codes E-22"
                    value={formDescription}
                    onChange={(e) => setFormDescription(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 focus:bg-white border border-slate-200 focus:border-rose-500 rounded-xl text-xs focus:outline-none text-slate-700 font-sans"
                  />
                </div>

                {/* Triage inputs for Resolving breakdown */}
                <div className="grid grid-cols-2 gap-4">
                  
                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-slate-500 uppercase">Emergency Severity</label>
                    <select
                      value={formSeverity}
                      onChange={(e) => setFormSeverity(e.target.value as any)}
                      className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none text-slate-700"
                    >
                      <option value="Medium">Medium severity</option>
                      <option value="High">High impact</option>
                      <option value="Critical">Critical priority lockout</option>
                    </select>
                  </div>

                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-slate-500 uppercase">Incident Status</label>
                    <select
                      value={formStatus}
                      onChange={(e) => setFormStatus(e.target.value as any)}
                      className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none text-slate-700"
                    >
                      <option value="Open">Open - lockout active</option>
                      <option value="Resolving">Triage in progress</option>
                      <option value="Resolved">Resolved - back online</option>
                    </select>
                  </div>

                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-slate-500 uppercase flex items-center gap-1 text-slate-500">
                      <Clock className="w-3.5 h-3.5" />
                      Accumulated Downtime (Hrs)
                    </label>
                    <input
                      type="number"
                      required
                      min={0}
                      step="0.5"
                      value={formDowntime}
                      onChange={(e) => setFormDowntime(Number(e.target.value))}
                      className="w-full px-3 py-2 bg-slate-50 focus:bg-white border border-slate-200 focus:border-rose-500 rounded-xl text-xs focus:outline-none text-slate-700"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-slate-500 uppercase">Repair Costs (PKR)</label>
                    <input
                      type="number"
                      required
                      min={0}
                      value={formCost}
                      onChange={(e) => setFormCost(Number(e.target.value))}
                      className="w-full px-3 py-2 bg-slate-50 focus:bg-white border border-slate-200 focus:border-rose-500 rounded-xl text-xs focus:outline-none text-slate-700"
                    />
                  </div>

                </div>

                {/* Resolution Notes */}
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-500 uppercase">Resolution Actions / Action Summary</label>
                  <textarea
                    rows={2}
                    placeholder="Specific remarks on replacements, calibration codes, seal replacements, etc."
                    value={formResolution}
                    onChange={(e) => setFormResolution(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 focus:bg-white border border-slate-200 focus:border-rose-500 rounded-xl text-xs focus:outline-none text-slate-700 font-sans"
                    required={formStatus === 'Resolved'}
                  />
                </div>

              </div>

              {/* Actions Footer */}
              <div className="pt-4 border-t border-slate-100 flex items-center justify-end gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="px-4 py-2 hover:bg-slate-100 border border-slate-200 rounded-xl text-xs text-slate-600 font-semibold cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-rose-600 hover:bg-rose-500 active:bg-rose-700 text-white rounded-xl text-xs font-semibold cursor-pointer"
                >
                  {editingLog ? "Apply Diagnostics" : "Dispatch Emergency Alert"}
                </button>
              </div>

            </form>

          </div>
        </div>
      )}

      {/* Role Warning Overlay Modal */}
      {roleError && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center z-[130] p-4 animate-fade-in">
          <div className="bg-white rounded-2xl w-full max-w-sm p-6 space-y-4 shadow-2xl border border-slate-100">
            <div className="flex items-center gap-3">
              <div className="p-2.5 bg-red-50 text-red-600 rounded-xl">
                <ShieldAlert className="w-5 h-5 animate-pulse" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-slate-900 leading-none">Access Denied</h3>
                <p className="text-[10px] text-slate-500 mt-1">Role-Based Security Action Guard</p>
              </div>
            </div>
            <p className="text-xs text-slate-600 leading-relaxed">
              {roleError}
            </p>
            <div className="flex pt-1">
              <button
                type="button"
                onClick={() => setRoleError(null)}
                className="w-full py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-semibold select-none cursor-pointer transition-colors"
              >
                Understood, close warning
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Delete Confirmation Overlay Modal */}
      {deleteTarget && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center z-[130] p-4 animate-fade-in">
          <div className="bg-white rounded-2xl w-full max-w-sm p-6 space-y-4 shadow-2xl border border-slate-100">
            <div className="flex items-center gap-3">
              <div className="p-2.5 bg-red-50 text-red-600 rounded-xl">
                <AlertCircle className="w-5 h-5 animate-bounce" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-slate-900 leading-none">Confirm Log Deletion</h3>
                <p className="text-[10px] text-slate-500 mt-1">This operation will sync to GSheets instantly</p>
              </div>
            </div>
            <p className="text-xs text-slate-600 leading-relaxed">
              Are you absolutely sure you want to permanently delete breakdown log <strong className="font-semibold text-slate-900">{deleteTarget.id}</strong>?
              This will erase all associated downtime and diagnostic records.
            </p>
            <div className="flex gap-3 pt-1">
              <button
                type="button"
                onClick={() => setDeleteTarget(null)}
                className="flex-1 py-2 bg-slate-150 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-semibold select-none cursor-pointer transition-colors"
              >
                Abort
              </button>
              <button
                type="button"
                onClick={() => {
                  onDelete(deleteTarget.id);
                  setDeleteTarget(null);
                }}
                className="flex-1 py-2 bg-red-600 hover:bg-red-500 text-white rounded-xl text-xs font-semibold select-none cursor-pointer transition-colors"
              >
                Yes, Delete Log
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
