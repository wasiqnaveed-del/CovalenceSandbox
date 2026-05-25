/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Plus, X, Edit2, Trash2, DollarSign, Wallet, ShieldCheck, Lock, Landmark, AlertCircle, FileCheck2, ShieldAlert } from 'lucide-react';
import { Expense, Asset, AppUser } from '../types';
import { generateNextId } from '../utils/idGenerator';

interface ExpensesViewProps {
  expenses: Expense[];
  assets: Asset[];
  user: AppUser;
  onAdd: (expense: Expense) => void;
  onUpdate: (expense: Expense) => void;
  onDelete: (id: string) => void;
}

const EXPENSE_CATEGORIES = [
  'Supplies/Materials',
  'Software/Licensing',
  'Facility/Office',
  'Travel/Logistics',
  'Repairs/Emergency',
  'Compliance/Regulatory',
  'Other'
];

export default function ExpensesView({ expenses, assets, user, onAdd, onUpdate, onDelete }: ExpensesViewProps) {
  const [showModal, setShowModal] = useState(false);
  const [editingExpense, setEditingExpense] = useState<Expense | null>(null);

  // Modern Embedded React Confirm states
  const [deleteTarget, setDeleteTarget] = useState<{ id: string; name: string } | null>(null);
  const [roleError, setRoleError] = useState<string | null>(null);

  // Form Fields State
  const [formName, setFormName] = useState('');
  const [formCategory, setFormCategory] = useState(EXPENSE_CATEGORIES[0]);
  const [formAmount, setFormAmount] = useState(0);
  const [formDate, setFormDate] = useState('');
  const [formAssetId, setFormAssetId] = useState('');
  const [formRefNo, setFormRefNo] = useState('');
  const [formApprovedBy, setFormApprovedBy] = useState('');
  const [formNotes, setFormNotes] = useState('');

  const isAdmin = user.role === 'ADMIN';

  const handleOpenAdd = () => {
    if (!isAdmin) {
      setRoleError("ROLE-BASED WARNING: Only accounts with ADMINISTRATOR security levels can authorize and record operational capital expenses.");
      return;
    }
    setEditingExpense(null);
    setFormName('');
    setFormCategory(EXPENSE_CATEGORIES[0]);
    setFormAmount(0);
    setFormDate(new Date().toISOString().split('T')[0]);
    setFormAssetId('');
    setFormRefNo('NEWLIFE-EXP-' + Math.floor(1000 + Math.random() * 9000));
    setFormApprovedBy(user.fullName);
    setFormNotes('');
    setShowModal(true);
  };

  const handleOpenEdit = (expense: Expense) => {
    if (!isAdmin) {
      setRoleError("ROLE-BASED WARNING: Only accounts with ADMINISTRATOR security levels can edit operational capital expenses.");
      return;
    }
    setEditingExpense(expense);
    setFormName(expense.name);
    setFormCategory(expense.category);
    setFormAmount(expense.amount);
    setFormDate(expense.date);
    setFormAssetId(expense.assetId || '');
    setFormRefNo(expense.referenceNo);
    setFormApprovedBy(expense.approvedBy);
    setFormNotes(expense.notes);
    setShowModal(true);
  };

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    const targetExpense: Expense = {
      id: editingExpense ? editingExpense.id : generateNextId(expenses.map(e => e.id), 'EXP-', 1001),
      name: formName.trim(),
      category: formCategory,
      date: formDate,
      amount: Number(formAmount) || 0,
      assetId: formAssetId || undefined,
      referenceNo: formRefNo.trim() || 'NL-PO-RECPT',
      approvedBy: formApprovedBy.trim() || user.fullName,
      notes: formNotes.trim()
    };

    if (editingExpense) {
      onUpdate(targetExpense);
    } else {
      onAdd(targetExpense);
    }
    setShowModal(false);
  };

  const handleDeleteTrigger = (id: string, name: string) => {
    if (!isAdmin) {
      setRoleError("ROLE-BASED WARNING: Unauthorized operation. Standard Staff accounts are blocked from deleting purchase expense ledgers.");
      return;
    }
    setDeleteTarget({ id, name });
  };

  // Compute category aggregates
  const totalOutlay = expenses.reduce((sum, e) => sum + (e.amount || 0), 0);

  return (
    <div className="flex-1 p-6 flex flex-col min-h-0 space-y-6 overflow-hidden font-sans">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 shrink-0">
        <div>
          <h2 className="text-xl font-bold tracking-tight text-slate-800">Operating Expenses & Procurements</h2>
          <p className="text-xs text-slate-500 mt-0.5 font-sans">Oversee business capital outlays, licensing fees, emergency repairs, and materials purchase approvals.</p>
        </div>

        {isAdmin ? (
          <button
            onClick={handleOpenAdd}
            className="inline-flex items-center justify-center gap-1.5 px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-semibold shadow-md shadow-indigo-600/10 cursor-pointer transition-all"
          >
            <Plus className="w-4 h-4" />
            <span>Authorize Expense Log</span>
          </button>
        ) : (
          <div className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-slate-1050/10 border border-slate-200 text-slate-500 rounded-xl text-xs font-semibold select-none">
            <Lock className="w-3.5 h-3.5 text-amber-500 animate-pulse" />
            <span>Staff Account (Financial Lockout)</span>
          </div>
        )}
      </div>

      {/* KPI Ledger Summary row */}
      <div className="bg-white rounded-2xl border border-slate-100 p-5 shrink-0 flex items-center justify-between shadow-xs">
        <div className="flex items-center gap-3.5">
          <div className="p-3 bg-indigo-50 text-indigo-600 rounded-xl">
            <Landmark className="w-5 h-5 text-indigo-500" />
          </div>
          <div>
            <h4 className="text-xs font-bold text-slate-400 tracking-wider uppercase">Aggregate Financial Outlays</h4>
            <h3 className="text-2xl font-black text-slate-800 tracking-tight mt-0.5">PKR {totalOutlay.toLocaleString(undefined, { minimumFractionDigits: 2 })}</h3>
          </div>
        </div>
        <div className="hidden sm:flex flex-col items-end text-right font-mono text-[11px] text-slate-400 font-bold">
          <div>TOTAL LOGGED SLIPS: <span className="text-slate-700 font-sans font-extrabold">{expenses.length} Receipts</span></div>
          <div className="mt-0.5">EST. TAX LIABILITY (2026): PKR 0.00</div>
        </div>
      </div>

      {/* Main Table View */}
      <div className="flex-1 bg-white border border-slate-100 rounded-2xl overflow-hidden flex flex-col shadow-xs min-h-0">
        
        <div className="flex-1 overflow-auto">
          <table className="w-full text-left border-collapse">
            <thead className="bg-slate-50 border-b border-slate-100 sticky top-0 text-[10px] font-bold tracking-wider text-slate-400 uppercase font-mono">
              <tr>
                <th className="px-6 py-4">Expense ID</th>
                <th className="px-6 py-4">Category</th>
                <th className="px-6 py-4">Item Name / Voucher</th>
                <th className="px-6 py-4">Purchase Date</th>
                <th className="px-6 py-4">Reference Ticket</th>
                <th className="px-6 py-4">Authorizing Approver</th>
                <th className="px-6 py-4 text-right">Ledger Amount</th>
                <th className="px-6 py-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-xs">
              {expenses.length > 0 ? (
                expenses.map((log) => {
                  return (
                    <tr key={log.id} className="hover:bg-slate-50/50 transition-colors">
                      <td className="px-6 py-4 font-mono font-bold text-slate-700">{log.id}</td>
                      <td className="px-6 py-4">
                        <span className="inline-flex items-center text-[10px] font-bold text-indigo-700 bg-indigo-50 px-2.5 py-0.5 rounded-full border border-indigo-100/50">
                          {log.category}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex flex-col max-w-xs">
                          <span className="font-semibold text-slate-800 text-xs line-clamp-1">{log.name}</span>
                          {log.notes && <span className="text-[10px] text-slate-400 mt-0.5 line-clamp-1 italic">{log.notes}</span>}
                        </div>
                      </td>
                      <td className="px-6 py-4 font-mono text-slate-500">{log.date}</td>
                      <td className="px-6 py-4 font-mono text-slate-500 font-semibold">{log.referenceNo || 'N/A'}</td>
                      <td className="px-6 py-4 text-slate-600 font-medium">{log.approvedBy || 'Auto-system'}</td>
                      <td className="px-6 py-4 text-right font-bold font-mono text-slate-900">PKR {(log.amount || 0).toLocaleString()}</td>
                      <td className="px-6 py-4 text-right">
                        {isAdmin ? (
                          <div className="inline-flex items-center gap-2">
                            <button
                              onClick={() => handleOpenEdit(log)}
                              className="p-1 px-2 text-slate-500 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition-all text-[10px] font-bold border border-transparent hover:border-indigo-100 cursor-pointer"
                            >
                              <Edit2 className="w-3 h-3" />
                            </button>
                            <button
                              onClick={() => handleDeleteTrigger(log.id, log.name)}
                              className="p-1 px-2 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-all text-[10px] font-bold border border-transparent hover:border-red-100 cursor-pointer"
                            >
                              <Trash2 className="w-3 h-3" />
                            </button>
                          </div>
                        ) : (
                          <div className="text-[10px] text-slate-400 italic">No Actions</div>
                        )}
                      </td>
                    </tr>
                  );
                })
              ) : (
                <tr>
                  <td colSpan={8} className="text-center py-10 text-slate-400 font-sans">
                    <div className="flex flex-col items-center justify-center space-y-1.5">
                      <Wallet className="w-7 h-7 text-slate-300" />
                      <p className="text-xs">No registered budget expenses logged in worksheets.</p>
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Aggregate footer summary */}
        <div className="p-4 bg-slate-50 border-t border-slate-100 flex items-center justify-between shrink-0 font-sans text-[11px] text-slate-500 font-mono">
          <div>TOTAL OUTLAY CLIPS LUNCHED: <span className="text-slate-700 font-sans font-bold">{expenses.length} Records</span></div>
          <div>GRAND VALUE FOR BUDGETS: <span className="text-slate-900 font-sans font-extrabold">PKR {totalOutlay.toLocaleString()}</span></div>
        </div>

      </div>

      {/* Add / Edit Form Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl w-full max-w-lg shadow-2xl border border-slate-100 overflow-hidden flex flex-col animate-fade-in font-sans">
            
            <div className="px-6 py-4.5 bg-slate-50 border-b border-slate-100 flex justify-between items-center">
              <div className="flex items-center gap-2">
                <div className="p-2 bg-indigo-50 rounded-xl text-indigo-600">
                  <Landmark className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-slate-800">
                    {editingExpense ? `Edit Financial Slip: ${editingExpense.id}` : "Authorize Operations Expense Log"}
                  </h3>
                  <p className="text-xs text-slate-400 font-sans">Specify category, voucher parameters, and approval authorizers</p>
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
                
                {/* Item / Description */}
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-500 uppercase font-sans">Item / Purpose Title</label>
                  <input
                    type="text"
                    required
                    maxLength={80}
                    placeholder="e.g. Cisco annual SLA contract support voucher"
                    value={formName}
                    onChange={(e) => setFormName(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 focus:bg-white border border-slate-200 focus:border-indigo-500 rounded-xl text-xs focus:outline-none text-slate-700 font-sans"
                  />
                </div>

                {/* Grid Inputs */}
                <div className="grid grid-cols-2 gap-4">
                  
                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-slate-500 uppercase font-sans">Expense Category</label>
                    <select
                      value={formCategory}
                      onChange={(e) => setFormCategory(e.target.value)}
                      className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none focus:border-indigo-500 text-slate-700 font-sans"
                    >
                      {EXPENSE_CATEGORIES.map(cat => (
                        <option key={cat} value={cat}>{cat}</option>
                      ))}
                    </select>
                  </div>

                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-slate-500 uppercase">Purchase Date</label>
                    <input
                      type="date"
                      required
                      value={formDate}
                      onChange={(e) => setFormDate(e.target.value)}
                      className="w-full px-3 py-2 bg-slate-50 border border-slate-200 focus:focus:border-indigo-500 rounded-xl text-xs focus:outline-none text-slate-700"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-slate-500 uppercase">Voucher Price Amount (PKR)</label>
                    <input
                      type="number"
                      required
                      min={1}
                      value={formAmount}
                      onChange={(e) => setFormAmount(Number(e.target.value))}
                      className="w-full px-3 py-2 bg-slate-50 focus:bg-white border border-slate-200 focus:border-indigo-500 rounded-xl text-xs focus:outline-none text-slate-700"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-slate-500 uppercase font-sans">Receipt References No</label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. NEWLIFE-EXP-9102"
                      value={formRefNo}
                      onChange={(e) => setFormRefNo(e.target.value)}
                      className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none text-slate-700 font-sans"
                    />
                  </div>

                </div>

                {/* Optional linked asset */}
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-500 uppercase font-sans">Associated Asset (Optional)</label>
                  <select
                    value={formAssetId}
                    onChange={(e) => setFormAssetId(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 focus:border-indigo-500 rounded-xl text-xs focus:outline-none text-slate-700 font-sans"
                  >
                    <option value="">-- No Direct Asset Mapping --</option>
                    {assets.map(asset => (
                      <option key={asset.id} value={asset.id}>{asset.name} ({asset.id})</option>
                    ))}
                  </select>
                </div>

                {/* Authorizing Official */}
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-500 uppercase font-sans">Authorizing Approver Name</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. finance.manager@newlife.com"
                    value={formApprovedBy}
                    onChange={(e) => setFormApprovedBy(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 focus:bg-white border border-slate-200 focus:border-indigo-500 rounded-xl text-xs focus:outline-none text-slate-700 font-sans"
                  />
                </div>

                {/* Detailed comments */}
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-500 uppercase font-sans">Operational Remarks</label>
                  <textarea
                    rows={2}
                    placeholder="Purchase specifications, warranty conditions, accounting codes..."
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
                  {editingExpense ? "Commit Record" : "Approve outlay"}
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
                <h3 className="text-sm font-bold text-slate-900 leading-none">Security Warning</h3>
                <p className="text-[10px] text-slate-500 mt-1">Role-Based Capital Outlay Block</p>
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
                <h3 className="text-sm font-bold text-slate-900 leading-none">Discard Expense Record</h3>
                <p className="text-[10px] text-slate-500 mt-1">This will adjust financial sheets immediately</p>
              </div>
            </div>
            <p className="text-xs text-slate-600 leading-relaxed">
              Are you absolutely sure you want to delete expense record <strong className="font-semibold text-slate-900">{deleteTarget.name}</strong> (<span className="font-mono text-[11px] text-indigo-600 font-bold">{deleteTarget.id}</span>)?
              This action cannot be undone on Google Sheets.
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
                Yes, Delete Outlay
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
