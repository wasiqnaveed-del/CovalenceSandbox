/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Plus, Check, Edit2, Trash2, X, Calendar, UserCheck, Clock, Bookmark, HelpCircle, ShieldAlert, AlertCircle } from 'lucide-react';
import { ScheduleLog, Asset, AppUser } from '../types';
import { generateNextId } from '../utils/idGenerator';

interface SchedulesViewProps {
  schedules: ScheduleLog[];
  assets: Asset[];
  user: AppUser;
  onAdd: (log: ScheduleLog) => void;
  onUpdate: (log: ScheduleLog) => void;
  onDelete: (id: string) => void;
}

export default function SchedulesView({ schedules, assets, user, onAdd, onUpdate, onDelete }: SchedulesViewProps) {
  const [showModal, setShowModal] = useState(false);
  const [editingLog, setEditingLog] = useState<ScheduleLog | null>(null);

  // Modern Embedded React Confirm states
  const [deleteTarget, setDeleteTarget] = useState<{ id: string; name: string } | null>(null);
  const [roleError, setRoleError] = useState<string | null>(null);

  // Form Fields State
  const [formEventName, setFormEventName] = useState('');
  const [formAssetId, setFormAssetId] = useState('');
  const [formDate, setFormDate] = useState('');
  const [formDuration, setFormDuration] = useState(60);
  const [formStaff, setFormStaff] = useState('');
  const [formFrequency, setFormFrequency] = useState<'One-time' | 'Weekly' | 'Monthly' | 'Annual'>('One-time');
  const [formStatus, setFormStatus] = useState<'Scheduled' | 'In Progress' | 'Completed' | 'Cancelled'>('Scheduled');
  const [formNotes, setFormNotes] = useState('');

  const handleOpenAdd = () => {
    if (user.role !== 'ADMIN') {
      setRoleError("ROLE RESTRICTION: Only administrator accounts have permission to catalog new schedule tasks.");
      return;
    }
    setEditingLog(null);
    setFormEventName('');
    setFormAssetId(assets[0]?.id || '');
    setFormDate(new Date().toISOString().split('T')[0]);
    setFormDuration(60);
    setFormStaff('');
    setFormFrequency('One-time');
    setFormStatus('Scheduled');
    setFormNotes('');
    setShowModal(true);
  };

  const handleOpenEdit = (log: ScheduleLog) => {
    if (user.role !== 'ADMIN') {
      setRoleError("ROLE RESTRICTION: Only administrator accounts have permission to modify active scheduling sessions.");
      return;
    }
    setEditingLog(log);
    setFormEventName(log.eventName);
    setFormAssetId(log.assetId);
    setFormDate(log.scheduledDate);
    setFormDuration(log.durationMinutes);
    setFormStaff(log.staffAssigned);
    setFormFrequency(log.frequency);
    setFormStatus(log.status);
    setFormNotes(log.notes);
    setShowModal(true);
  };

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    const targetLog: ScheduleLog = {
      id: editingLog ? editingLog.id : generateNextId(schedules.map(s => s.id), 'SCH-', 1001),
      eventName: formEventName.trim(),
      assetId: formAssetId,
      scheduledDate: formDate,
      durationMinutes: Number(formDuration) || 60,
      staffAssigned: formStaff.trim() || 'Shift Engineer',
      frequency: formFrequency,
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
      setRoleError("ROLE-BASED ERROR: Only users with ADMINISTRATOR credentials have permission to delete scheduling tasks.");
      return;
    }
    setDeleteTarget({ id, name });
  };

  return (
    <div className="flex-1 p-6 flex flex-col min-h-0 space-y-6 overflow-hidden font-sans">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 shrink-0">
        <div>
          <h2 className="text-xl font-bold tracking-tight text-slate-800">Operational Scheduling Logs</h2>
          <p className="text-xs text-slate-500 mt-0.5 font-sans">Preventive maintenance routines, regulatory safety checkups, and dispatch duties calendars.</p>
        </div>
        
        <button
          onClick={handleOpenAdd}
          className="inline-flex items-center justify-center gap-1.5 px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-semibold shadow-md shadow-indigo-600/10 cursor-pointer transition-all"
        >
          <Plus className="w-4 h-4" />
          <span>Add Schedule Event</span>
        </button>
      </div>

      {/* Main Backlog Cards Gird / Timeline */}
      <div className="flex-1 overflow-y-auto pr-1">
        
        {schedules.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
            {schedules.map((log) => {
              const asset = assets.find(a => a.id === log.assetId);
              
              // Status indicators colors
              let statusClass = 'bg-indigo-50 text-indigo-700 border-indigo-100';
              if (log.status === 'In Progress') statusClass = 'bg-amber-50 text-amber-700 border-amber-100 animate-pulse';
              if (log.status === 'Completed') statusClass = 'bg-emerald-50 text-emerald-700 border-emerald-100';
              if (log.status === 'Cancelled') statusClass = 'bg-slate-100 text-slate-400 border-slate-200 line-through';

              return (
                <div 
                  key={log.id} 
                  className="bg-white rounded-2xl border border-slate-100 p-5 shadow-xs hover:shadow-md hover:border-slate-200/60 transition-all flex flex-col justify-between"
                >
                  
                  {/* Event content */}
                  <div className="space-y-3.5">
                    
                    {/* Header line */}
                    <div className="flex justify-between items-start gap-2">
                      <span className="text-[10px] font-mono font-bold text-slate-400 uppercase tracking-widest">{log.id}</span>
                      <span className={`inline-flex items-center text-[10px] font-bold px-2 py-0.5 border rounded-full ${statusClass}`}>
                        {log.status}
                      </span>
                    </div>

                    {/* Title */}
                    <div>
                      <h4 className="text-sm font-bold text-slate-800 line-clamp-1">{log.eventName}</h4>
                      <p className="text-[11px] text-slate-500 font-medium truncate mt-0.5">
                        {asset ? `Asset Ref: ${asset.name} (${asset.id})` : "General Facility Standard"}
                      </p>
                    </div>

                    <div className="border-t border-slate-100/50 pt-3.5 grid grid-cols-2 gap-3 text-slate-605 font-sans">
                      
                      {/* Scheduled clock date */}
                      <div className="flex items-center gap-1.5 text-xs text-slate-500">
                        <Calendar className="w-3.5 h-3.5 text-slate-400" />
                        <div className="flex flex-col">
                          <span className="text-[9px] uppercase tracking-wider text-slate-400 font-bold">Planned Date</span>
                          <span className="font-mono font-bold text-slate-700 text-xs">{log.scheduledDate}</span>
                        </div>
                      </div>

                      {/* Duration */}
                      <div className="flex items-center gap-1.5 text-xs text-slate-500">
                        <Clock className="w-3.5 h-3.5 text-slate-400" />
                        <div className="flex flex-col">
                          <span className="text-[9px] uppercase tracking-wider text-slate-400 font-bold font-sans">Est. Duration</span>
                          <span className="font-mono font-bold text-slate-600 text-xs">{log.durationMinutes} Mins</span>
                        </div>
                      </div>

                      {/* Staff */}
                      <div className="flex items-center gap-1.5 text-xs text-slate-500">
                        <UserCheck className="w-3.5 h-3.5 text-slate-400" />
                        <div className="flex flex-col">
                          <span className="text-[9px] uppercase tracking-wider text-slate-400 font-bold font-sans">Assigned Staff</span>
                          <span className="font-medium text-slate-700 text-xs truncate max-w-[100px]">{log.staffAssigned}</span>
                        </div>
                      </div>

                      {/* Frequency */}
                      <div className="flex items-center gap-1.5 text-xs text-slate-500">
                        <Bookmark className="w-3.5 h-3.5 text-indigo-400" />
                        <div className="flex flex-col">
                          <span className="text-[9px] uppercase tracking-wider text-slate-400 font-bold">Frequency</span>
                          <span className="font-bold text-indigo-600 text-xs tracking-tight">{log.frequency}</span>
                        </div>
                      </div>

                    </div>

                    {log.notes && (
                      <p className="p-2 sm:p-2.5 bg-slate-50 rounded-xl text-[11px] text-slate-400 font-sans line-clamp-2 italic">
                        {log.notes}
                      </p>
                    )}

                  </div>

                  {/* Operational actions footer */}
                  <div className="flex items-center justify-end gap-1.5 border-t border-slate-100/60 pt-4 mt-4">
                    <button
                      onClick={() => handleOpenEdit(log)}
                      className="p-1 px-3 text-[11px] font-semibold text-slate-500 hover:text-indigo-600 bg-slate-50 hover:bg-indigo-50 border border-slate-200 hover:border-indigo-100 rounded-xl transition-all cursor-pointer"
                    >
                      Reschedule
                    </button>
                    <button
                      onClick={() => handleDeleteTrigger(log.id, log.eventName)}
                      className="p-1 px-3 text-[11px] font-semibold text-slate-400 hover:text-red-500 bg-slate-50 hover:bg-red-50 border border-slate-200 hover:border-red-100 rounded-xl transition-all cursor-pointer"
                    >
                      Delete
                    </button>
                  </div>

                </div>
              );
            })}
          </div>
        ) : (
          <div className="bg-white rounded-2xl border border-slate-100 p-12 text-center text-slate-400 max-w-lg mx-auto">
            <Calendar className="w-8 h-8 text-indigo-500 mx-auto mb-2.5 animate-bounce" />
            <h4 className="text-sm font-bold text-slate-700">No events scheduled.</h4>
            <p className="text-xs text-slate-400 px-4 mt-1">Schedules assist technician tracking and streamline preventative inspections.</p>
          </div>
        )}

      </div>

      {/* Add / Edit Schedules Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl w-full max-w-lg shadow-2xl border border-slate-100 overflow-hidden flex flex-col animate-fade-in font-sans">
            
            <div className="px-6 py-4.5 bg-slate-50 border-b border-slate-100 flex justify-between items-center">
              <div className="flex items-center gap-2">
                <div className="p-2 bg-indigo-50 rounded-xl text-indigo-600">
                  <Calendar className="w-5 h-5 animate-pulse" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-slate-800">
                    {editingLog ? `Reschedule Job: ${editingLog.id}` : "Schedule Preventative Maintenance Event"}
                  </h3>
                  <p className="text-xs text-slate-400">Establish operational timelines and assign technician teams</p>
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
                
                {/* Event Name */}
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-500 uppercase font-sans">Scheduled Event Title</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Annual HVAC environmental safety certificate"
                    value={formEventName}
                    onChange={(e) => setFormEventName(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 focus:bg-white border border-slate-200 focus:border-indigo-500 rounded-xl text-xs focus:outline-none text-slate-700 font-sans"
                  />
                </div>

                {/* Linked Asset */}
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-500 uppercase font-sans">Associated Inventory Asset</label>
                  <select
                    value={formAssetId}
                    onChange={(e) => setFormAssetId(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none focus:border-indigo-500 text-slate-700"
                    required
                  >
                    {assets.map(asset => (
                      <option key={asset.id} value={asset.id}>{asset.name} ({asset.id})</option>
                    ))}
                  </select>
                </div>

                {/* Parameters Matrix */}
                <div className="grid grid-cols-2 gap-4">
                  
                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-slate-500 uppercase">Execution Date</label>
                    <input
                      type="date"
                      required
                      value={formDate}
                      onChange={(e) => setFormDate(e.target.value)}
                      className="w-full px-3 py-2 bg-slate-50 border border-slate-200 focus:border-indigo-500 rounded-xl text-xs focus:outline-none text-slate-700 animate-none"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-slate-500 uppercase font-sans">Estimated Duration (Mins)</label>
                    <input
                      type="number"
                      required
                      min={15}
                      step={15}
                      value={formDuration}
                      onChange={(e) => setFormDuration(Number(e.target.value))}
                      className="w-full px-3 py-2 bg-slate-50 focus:bg-white border border-slate-200 focus:border-indigo-500 rounded-xl text-xs focus:outline-none text-slate-700"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-slate-500 uppercase font-sans">Assigned Technician Name</label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. David Lopez"
                      value={formStaff}
                      onChange={(e) => setFormStaff(e.target.value)}
                      className="w-full px-3 py-2 bg-slate-50 focus:bg-white border border-slate-200 focus:border-indigo-500 rounded-xl text-xs focus:outline-none text-slate-700 font-sans"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-slate-500 uppercase">Execution Frequency</label>
                    <select
                      value={formFrequency}
                      onChange={(e) => setFormFrequency(e.target.value as any)}
                      className="w-full px-3 py-2 bg-slate-50 border border-slate-200 focus:border-indigo-500 rounded-xl text-xs focus:outline-none text-slate-700"
                    >
                      <option value="One-time">One-time event</option>
                      <option value="Weekly">Weekly preventive</option>
                      <option value="Monthly">Monthly cycle</option>
                      <option value="Annual">Annual regulatory</option>
                    </select>
                  </div>

                </div>

                {/* Event Status */}
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-500 uppercase font-sans">Event Status</label>
                  <select
                    value={formStatus}
                    onChange={(e) => setFormStatus(e.target.value as any)}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 focus:border-indigo-500 rounded-xl text-xs focus:outline-none text-slate-700"
                  >
                    <option value="Scheduled">Scheduled - active pending</option>
                    <option value="In Progress">In Progress - on site</option>
                    <option value="Completed">Completed - task resolved</option>
                    <option value="Cancelled">Cancelled / shifted</option>
                  </select>
                </div>

                {/* Event Notes */}
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-500 uppercase font-sans">Job Specifications / Memo</label>
                  <textarea
                    rows={2}
                    placeholder="Provide safety regulations, clearance codes, device checklists..."
                    value={formNotes}
                    onChange={(e) => setFormNotes(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 focus:bg-white border border-slate-200 focus:border-indigo-500 rounded-xl text-xs focus:outline-none text-slate-700 font-sans"
                  />
                </div>

              </div>

              {/* Modal footer */}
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
                  {editingLog ? "Apply Update" : "Confirm Schedule"}
                </button>
              </div>

            </form>

          </div>
        </div>
      )}

      {/* Role Warning Overlay Modal */}
      {roleError && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center z-[130] p-4 animate-fade-in">
          <div className="bg-white rounded-2xl w-full max-sm mb-4 p-6 space-y-4 shadow-2xl border border-slate-100">
            <div className="flex items-center gap-3">
              <div className="p-2.5 bg-red-50 text-red-600 rounded-xl">
                <ShieldAlert className="w-5 h-5 animate-pulse" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-slate-900 leading-none">Security Access Denied</h3>
                <p className="text-[10px] text-slate-500 mt-1">Role-Based Schedule Action Guard</p>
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
          <div className="bg-white rounded-2xl w-full max-sm mb-4 p-6 space-y-4 shadow-2xl border border-slate-100">
            <div className="flex items-center gap-3">
              <div className="p-2.5 bg-red-50 text-red-600 rounded-xl">
                <AlertCircle className="w-5 h-5 animate-bounce" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-slate-900 leading-none">Discard Scheduled Task</h3>
                <p className="text-[10px] text-slate-500 mt-1">Removes calendar slot and triggers sync</p>
              </div>
            </div>
            <p className="text-xs text-slate-600 leading-relaxed">
              Are you absolutely sure you want to delete the scheduled event <strong className="font-semibold text-slate-900">{deleteTarget.name}</strong> (<span className="font-mono text-[11px] text-indigo-600 font-bold">{deleteTarget.id}</span>)?
              This can't be undone.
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
                Yes, Delete Event
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
