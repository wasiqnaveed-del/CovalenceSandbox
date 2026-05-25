/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Plus, Check, Edit2, Trash2, X, AlertOctagon, Wrench, CheckSquare, CalendarCheck, ShieldAlert, AlertCircle } from 'lucide-react';
import { MaintenanceLog, Asset, AppUser } from '../types';
import { generateNextId } from '../utils/idGenerator';

interface MaintenanceViewProps {
  maintenance: MaintenanceLog[];
  assets: Asset[];
  user: AppUser;
  onAdd: (log: MaintenanceLog) => void;
  onUpdate: (log: MaintenanceLog) => void;
  onDelete: (id: string) => void;
}

export default function MaintenanceView({ maintenance, assets, user, onAdd, onUpdate, onDelete }: MaintenanceViewProps) {
  const [showModal, setShowModal] = useState(false);
  const [editingLog, setEditingLog] = useState<MaintenanceLog | null>(null);

  // Modern Embedded React Confirm states
  const [deleteTarget, setDeleteTarget] = useState<{ id: string; name: string } | null>(null);
  const [roleError, setRoleError] = useState<string | null>(null);

  // Form Fields State
  const [formAssetId, setFormAssetId] = useState('');
  const [formTask, setFormTask] = useState('');
  const [formDoneBy, setFormDoneBy] = useState('');
  const [formCost, setFormCost] = useState(0);
  const [formDate, setFormDate] = useState('');
  const [formNextDate, setFormNextDate] = useState('');
  const [formStatus, setFormStatus] = useState<'Pending' | 'Completed'>('Pending');
  const [formNotes, setFormNotes] = useState('');

  const handleOpenAdd = () => {
    if (user.role !== 'ADMIN') {
      setRoleError("ROLE RESTRICTION: Only administrator accounts have permission to create new maintenance logs on this terminal.");
      return;
    }
    setEditingLog(null);
    setFormAssetId(assets[0]?.id || '');
    setFormTask('');
    setFormDoneBy('');
    setFormCost(0);
    setFormDate(new Date().toISOString().split('T')[0]);
    setFormNextDate('');
    setFormStatus('Pending');
    setFormNotes('');
    setShowModal(true);
  };

  const handleOpenEdit = (log: MaintenanceLog) => {
    if (user.role !== 'ADMIN') {
      setRoleError("ROLE RESTRICTION: Only administrator accounts have permission to modify active maintenance logs on this terminal.");
      return;
    }
    setEditingLog(log);
    setFormAssetId(log.assetId);
    setFormTask(log.taskName);
    setFormDoneBy(log.doneBy);
    setFormCost(log.cost);
    setFormDate(log.date);
    setFormNextDate(log.nextServiceDate);
    setFormStatus(log.status);
    setFormNotes(log.notes);
    setShowModal(true);
  };

  const handleToggleStatus = (log: MaintenanceLog) => {
    // Easily complete or revert a task in click
    const nextStatus = log.status === 'Completed' ? 'Pending' : 'Completed';
    onUpdate({
      ...log,
      status: nextStatus
    });
  };

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    const targetLog: MaintenanceLog = {
      id: editingLog ? editingLog.id : generateNextId(maintenance.map(m => m.id), 'MN-', 1001),
      assetId: formAssetId,
      taskName: formTask.trim(),
      doneBy: formDoneBy.trim() || 'Internal Technician',
      date: formDate,
      cost: Number(formCost) || 0,
      nextServiceDate: formNextDate || new Date().toISOString().split('T')[0],
      status: formStatus,
      notes: formNotes.trim()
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
      setRoleError("ROLE-BASED ERROR: Only users with ADMINISTRATOR credentials have the permission level required to delete maintenance logs.");
      return;
    }
    setDeleteTarget({ id, name });
  };

  return (
    <div className="flex-1 p-6 flex flex-col min-h-0 space-y-6 overflow-hidden font-sans">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 shrink-0">
        <div>
          <h2 className="text-xl font-bold tracking-tight text-slate-800">Operational Maintenance Logs</h2>
          <p className="text-xs text-slate-500 mt-0.5">Record calibration tasks, regular tuning audits, and schedule next service intervals.</p>
        </div>
        
        <button
          onClick={handleOpenAdd}
          className="inline-flex items-center justify-center gap-1.5 px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-semibold shadow-md shadow-indigo-600/10 cursor-pointer transition-all"
        >
          <Plus className="w-4 h-4" />
          <span>Record Maintenance</span>
        </button>
      </div>

      {/* Main Table View */}
      <div className="flex-1 bg-white border border-slate-100 rounded-2xl overflow-hidden flex flex-col shadow-xs min-h-0">
        
        <div className="flex-1 overflow-auto">
          <table className="w-full text-left border-collapse">
            <thead className="bg-slate-50 border-b border-slate-100 sticky top-0 text-[10px] font-bold tracking-wider text-slate-400 uppercase font-mono">
              <tr>
                <th className="px-6 py-4">Task / Description</th>
                <th className="px-6 py-4">Asset Title</th>
                <th className="px-6 py-4">Done By</th>
                <th className="px-6 py-4">Service Date</th>
                <th className="px-6 py-4 text-right">Cost</th>
                <th className="px-6 py-4">Next Goal Date</th>
                <th className="px-6 py-4 text-center">Status</th>
                <th className="px-6 py-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-xs">
              {maintenance.length > 0 ? (
                maintenance.map((log) => {
                  const asset = assets.find(a => a.id === log.assetId);
                  const isCompleted = log.status === 'Completed';

                  return (
                    <tr key={log.id} className="hover:bg-slate-50/50 transition-colors">
                      <td className="px-6 py-4">
                        <div className="flex flex-col max-w-sm">
                          <span className="font-semibold text-slate-800 text-xs line-clamp-1">{log.taskName}</span>
                          <span className="text-[10px] text-slate-400 font-mono mt-0.5">Log Ref: {log.id}</span>
                        </div>
                      </td>
                      <td className="px-6 py-4 font-sans font-medium text-slate-600">
                        {asset ? `${asset.name} (${asset.id})` : log.assetId}
                      </td>
                      <td className="px-6 py-4 text-slate-600 font-semibold">{log.doneBy}</td>
                      <td className="px-6 py-4 font-mono text-slate-500">{log.date}</td>
                      <td className="px-6 py-4 text-right font-semibold font-mono text-slate-700">PKR {(log.cost || 0).toLocaleString()}</td>
                      <td className="px-6 py-4 font-mono text-indigo-600 font-bold">{log.nextServiceDate}</td>
                      <td className="px-6 py-4">
                        <div className="flex items-center justify-center">
                          <button
                            onClick={() => handleToggleStatus(log)}
                            className={`inline-flex items-center gap-1 text-[10px] font-bold px-2.5 py-1 border rounded-full cursor-pointer transition-all ${
                              isCompleted 
                                ? 'bg-emerald-50 text-emerald-700 border-emerald-100' 
                                : 'bg-slate-50 text-amber-700 border-amber-100'
                            }`}
                          >
                            {isCompleted ? <CheckSquare className="w-3.5 h-3.5" /> : <CalendarCheck className="w-3.5 h-3.5 animate-pulse" />}
                            <span>{log.status}</span>
                          </button>
                        </div>
                      </td>
                      <td className="px-6 py-4 text-right">
                        <div className="inline-flex items-center gap-2">
                          <button
                            onClick={() => handleOpenEdit(log)}
                            className="p-1 px-2.5 text-slate-500 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition-all text-[10px] font-bold border border-transparent hover:border-indigo-100 cursor-pointer"
                          >
                            <Edit2 className="w-3 h-3" />
                          </button>
                          <button
                            onClick={() => handleDeleteTrigger(log.id, log.taskName)}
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
                      <Wrench className="w-7 h-7 text-slate-300" />
                      <p className="text-xs">No maintenance logs registered in storage.</p>
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Aggregate footer summary */}
        <div className="p-4 bg-slate-50 border-t border-slate-100 flex items-center justify-between shrink-0 font-sans text-[11px] text-slate-500 font-mono">
          <div>TOTAL TASKS RECORDED: <span className="text-slate-700 font-sans font-bold">{maintenance.length} Logs</span></div>
          <div>SUM TOTAL OUTLAY: <span className="text-slate-900 font-sans font-extrabold">PKR {maintenance.reduce((sum, m) => sum + (m.cost || 0), 0).toLocaleString()}</span></div>
        </div>

      </div>

      {/* Add / Edit Modal Overlay */}
      {showModal && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl w-full max-w-lg shadow-2xl border border-slate-100 overflow-hidden flex flex-col animate-fade-in font-sans">
            
            <div className="px-6 py-4.5 bg-slate-50 border-b border-slate-100 flex justify-between items-center">
              <div className="flex items-center gap-2">
                <div className="p-2 bg-indigo-50 rounded-xl text-indigo-600">
                  <Wrench className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-slate-800">
                    {editingLog ? `Modify Maintenance File: ${editingLog.id}` : "Record Maintenance Activity"}
                  </h3>
                  <p className="text-xs text-slate-400 font-sans">Record tuning cycles and billing charges</p>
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
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-500 uppercase">Linked Physical Asset</label>
                  <select
                    value={formAssetId}
                    onChange={(e) => setFormAssetId(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none focus:border-indigo-500 text-slate-700 font-sans"
                    required
                  >
                    {assets.map(asset => (
                      <option key={asset.id} value={asset.id}>{asset.name} ({asset.id})</option>
                    ))}
                  </select>
                </div>

                {/* Task Name */}
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-500 uppercase">Brief Task Title / Description</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Completed alignment audit & motor belt change"
                    value={formTask}
                    onChange={(e) => setFormTask(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 focus:bg-white border border-slate-200 focus:border-indigo-500 rounded-xl text-xs focus:outline-none text-slate-700 font-sans"
                  />
                </div>

                {/* Grid Inputs */}
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-slate-500 uppercase">Completed Date</label>
                    <input
                      type="date"
                      required
                      value={formDate}
                      onChange={(e) => setFormDate(e.target.value)}
                      className="w-full px-3 py-2 bg-slate-50 border border-slate-200 focus:border-indigo-500 rounded-xl text-xs focus:outline-none text-slate-700"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-slate-500 uppercase">Next Cycle Deadline</label>
                    <input
                      type="date"
                      required
                      value={formNextDate}
                      onChange={(e) => setFormNextDate(e.target.value)}
                      className="w-full px-3 py-2 bg-slate-50 border border-slate-200 focus:border-indigo-500 rounded-xl text-xs focus:outline-none text-slate-700"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-slate-500 uppercase">Technician / Workshop</label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. David Lopez"
                      value={formDoneBy}
                      onChange={(e) => setFormDoneBy(e.target.value)}
                      className="w-full px-3 py-2 bg-slate-50 focus:bg-white border border-slate-200 focus:border-indigo-500 rounded-xl text-xs focus:outline-none text-slate-700 font-sans"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-slate-500 uppercase">Audit / Maintenance Charge (PKR)</label>
                    <input
                      type="number"
                      required
                      min={0}
                      value={formCost}
                      onChange={(e) => setFormCost(Number(e.target.value))}
                      className="w-full px-3 py-2 bg-slate-50 focus:bg-white border border-slate-200 focus:border-indigo-500 rounded-xl text-xs focus:outline-none text-slate-700"
                    />
                  </div>
                </div>

                {/* Status Toggle option */}
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-500 uppercase">Activity Status</label>
                  <select
                    value={formStatus}
                    onChange={(e) => setFormStatus(e.target.value as any)}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 focus:border-indigo-500 rounded-xl text-xs focus:outline-none text-slate-700"
                  >
                    <option value="Completed">Completed / Passed</option>
                    <option value="Pending">Pending Audit Execution</option>
                  </select>
                </div>

                {/* Detailed Logs notes */}
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-500 uppercase">Technical Remarks</label>
                  <textarea
                    rows={2}
                    placeholder="Specific comments on wear & tear levels or replacement components..."
                    value={formNotes}
                    onChange={(e) => setFormNotes(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 focus:bg-white border border-slate-200 focus:border-indigo-500 rounded-xl text-xs focus:outline-none text-slate-700 font-sans"
                  />
                </div>

              </div>

              {/* Actions Footer */}
              <div className="pt-4 border-t border-slate-100 flex items-center justify-end gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="px-4 py-2 hover:bg-slate-100 border border-slate-200 rounded-xl text-xs text-slate-600 font-semibold cursor-pointer select-none"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-indigo-600 hover:bg-indigo-500 active:bg-indigo-700 text-white rounded-xl text-xs font-semibold cursor-pointer"
                >
                  {editingLog ? "Apply Changes" : "Log Activity"}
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
                <p className="text-[10px] text-slate-500 mt-1">This log will be removed from GSheets</p>
              </div>
            </div>
            <p className="text-xs text-slate-600 leading-relaxed">
              Are you absolutely sure you want to delete maintenance record <strong className="font-semibold text-slate-900">{deleteTarget.name}</strong> (<span className="font-mono text-[11px] text-indigo-600 font-bold">{deleteTarget.id}</span>)?
              This will permanently delete the row and synchronize all data formats.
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
