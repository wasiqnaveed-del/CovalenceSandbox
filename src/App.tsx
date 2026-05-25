/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import Sidebar from './components/Sidebar';
import Header from './components/Header';
import DashboardView from './components/DashboardView';
import AssetsView from './components/AssetsView';
import MaintenanceView from './components/MaintenanceView';
import BreakdownView from './components/BreakdownView';
import ExpensesView from './components/ExpensesView';
import SchedulesView from './components/SchedulesView';
import ReportsView from './components/ReportsView';
import AssetQrInspector from './components/AssetQrInspector';
import LoginView from './components/LoginView';
import { ShieldAlert } from 'lucide-react';

import { AppUser, AppDatabase, Asset, MaintenanceLog, BreakdownLog, Expense, ScheduleLog, AuditLog } from './types';
import { INITIAL_MOCK_DATABASE } from './utils/mockData';
import { initAuth, logoutGoogle } from './utils/firebase';
import { fetchAllDataFromSheets, appendRecordToSheet, updateRecordInSheet, deleteRecordFromSheet, fetchSheetValues } from './utils/sheets';

export default function App() {
  // Navigation
  const [activeTab, setActiveTab] = useState<string>('dashboard');

  // Custom visual confirm modals
  const [showLogoutConfirm, setShowLogoutConfirm] = useState(false);

  // Security Credentials
  const [currentUser, setCurrentUser] = useState<AppUser | null>(() => {
    const rawSession = localStorage.getItem('newlife_session_user');
    return rawSession ? JSON.parse(rawSession) : null;
  });

  // Database Core State
  const [database, setDatabase] = useState<AppDatabase>(() => {
    const savedDb = localStorage.getItem('newlife_local_database');
    return savedDb ? JSON.parse(savedDb) : INITIAL_MOCK_DATABASE;
  });

  // Google Authentication Integrations
  const [googleUser, setGoogleUser] = useState<any>(null);
  const [accessToken, setAccessToken] = useState<string | null>(null);
  const [spreadsheetId, setSpreadsheetId] = useState<string | null>(() => {
    return localStorage.getItem('newlife_spreadsheet_id');
  });

  // Synchronization Indicators
  const [isSyncing, setIsSyncing] = useState<boolean>(false);

  // Parse token states from startup
  useEffect(() => {
    const unsubscribe = initAuth(
      (user, token) => {
        setGoogleUser(user);
        setAccessToken(token);
      },
      () => {
        setGoogleUser(null);
        setAccessToken(null);
      }
    );
    return () => unsubscribe();
  }, []);

  // Sync Google Sheets on startup or when spreadsheetId/accessToken changes
  useEffect(() => {
    if (accessToken && spreadsheetId) {
      syncWithSpreadsheet();
    }
  }, [accessToken, spreadsheetId]);

  // Back up local state changes
  useEffect(() => {
    localStorage.setItem('newlife_local_database', JSON.stringify(database));
  }, [database]);

  // Sync full tables from sheets
  const syncWithSpreadsheet = async () => {
    if (!accessToken || !spreadsheetId) return;
    setIsSyncing(true);
    try {
      const sheetsData = await fetchAllDataFromSheets(accessToken, spreadsheetId);
      
      // Merge spreadsheet data with local state. Spreadsheet takes precedence if valid.
      setDatabase(sheetsData);
    } catch (err: any) {
      console.warn("Real-time Sheets fetching failed, continuing on local storage cache:", err);
    } finally {
      setIsSyncing(false);
    }
  };

  // --- Auth Handlers ---
  const handleLoginSuccess = (user: AppUser) => {
    setCurrentUser(user);
    localStorage.setItem('newlife_session_user', JSON.stringify(user));
  };

  const handleLogout = () => {
    setShowLogoutConfirm(true);
  };

  // --- Operational Actions Mutators ---

  // Reusable Audit Logging Helper (Saves to state and Google Sheets in real-time)
  const logAudit = async (action: string, details: string) => {
    const timestamp = new Date().toLocaleString('en-US', { hour12: false }) || new Date().toISOString();
    const username = currentUser ? `${currentUser.fullName} (${currentUser.role})` : "System";
    const auditRecord: AuditLog = {
      id: "AUD-" + Date.now() + "-" + Math.floor(Math.random() * 100),
      timestamp,
      user: username,
      action,
      details
    };

    setDatabase(prev => ({
      ...prev,
      auditLogs: [auditRecord, ...(prev.auditLogs || [])]
    }));

    if (accessToken && spreadsheetId) {
      try {
        await appendRecordToSheet(accessToken, spreadsheetId, 'AuditLogs', auditRecord);
      } catch (err) {
        console.warn("Audit logs Google Sheets entry failed to post:", err);
      }
    }
  };

  // Synchronize Expense matching a Maintenance Log (Cost > 0 creates/updates, Cost <= 0 or isDeleted removes it)
  const syncExpenseForMaintenance = async (log: MaintenanceLog, isDeleted = false) => {
    const expenseId = `EXP-AUTO-${log.id}`;
    if (isDeleted || log.cost <= 0) {
      // 1. Update state
      setDatabase(prev => ({
        ...prev,
        expenses: prev.expenses.filter(e => e.id !== expenseId)
      }));
      // 2. Clear from sheets if active
      if (accessToken && spreadsheetId) {
        try {
          await deleteRecordFromSheet(accessToken, spreadsheetId, 'Expenses', expenseId);
        } catch (e) {
          console.warn("Cleaned up corresponding auto-expense on Sheets:", e);
        }
      }
    } else {
      const correspondingExpense: Expense = {
        id: expenseId,
        name: `Maintenance: ${log.taskName}`,
        category: "Maintenance Outlay",
        date: log.date,
        amount: log.cost,
        assetId: log.assetId,
        referenceNo: log.voucherNumber || log.invoiceRef || log.id,
        approvedBy: log.doneBy || currentUser?.fullName || "System Admin",
        notes: `Auto-generated from Maintenance Log ${log.id}. Vendor: ${log.vendorName || 'N/A'}. Tech: ${log.technician || 'N/A'}.`
      };

      setDatabase(prev => {
        const alreadyExists = prev.expenses.some(e => e.id === expenseId);
        return {
          ...prev,
          expenses: alreadyExists 
            ? prev.expenses.map(e => e.id === expenseId ? correspondingExpense : e)
            : [correspondingExpense, ...prev.expenses]
        };
      });

      if (accessToken && spreadsheetId) {
        try {
          const currentSheetExpenses = await fetchSheetValues(accessToken, spreadsheetId, 'Expenses');
          const existsInSheet = currentSheetExpenses.some(row => row[0] === expenseId);
          if (existsInSheet) {
            await updateRecordInSheet(accessToken, spreadsheetId, 'Expenses', expenseId, correspondingExpense);
          } else {
            await appendRecordToSheet(accessToken, spreadsheetId, 'Expenses', correspondingExpense);
          }
        } catch (e) {
          console.error("Failed to sync auto-expense to sheets for maintenance:", e);
        }
      }
    }
  };

  // Synchronize Expense matching a Breakdown Log
  const syncExpenseForBreakdown = async (log: BreakdownLog, isDeleted = false) => {
    const expenseId = `EXP-AUTO-${log.id}`;
    if (isDeleted || log.cost <= 0) {
      // 1. Update state
      setDatabase(prev => ({
        ...prev,
        expenses: prev.expenses.filter(e => e.id !== expenseId)
      }));
      // 2. Clear from sheets if active
      if (accessToken && spreadsheetId) {
        try {
          await deleteRecordFromSheet(accessToken, spreadsheetId, 'Expenses', expenseId);
        } catch (e) {
          console.warn("Cleaned up corresponding auto-expense on Sheets:", e);
        }
      }
    } else {
      const correspondingExpense: Expense = {
        id: expenseId,
        name: `Repair: ${log.description.slice(0, 45)}...`,
        category: "Breakdown Outlay",
        date: log.reportedDate,
        amount: log.cost,
        assetId: log.assetId,
        referenceNo: log.voucherNumber || log.invoiceRef || log.id,
        approvedBy: currentUser?.fullName || "System Admin",
        notes: `Auto-generated from Breakdown Incident ${log.id}. Vendor: ${log.vendorName || 'N/A'}. Tech: ${log.technician || 'N/A'}.`
      };

      setDatabase(prev => {
        const alreadyExists = prev.expenses.some(e => e.id === expenseId);
        return {
          ...prev,
          expenses: alreadyExists 
            ? prev.expenses.map(e => e.id === expenseId ? correspondingExpense : e)
            : [correspondingExpense, ...prev.expenses]
        };
      });

      if (accessToken && spreadsheetId) {
        try {
          const currentSheetExpenses = await fetchSheetValues(accessToken, spreadsheetId, 'Expenses');
          const existsInSheet = currentSheetExpenses.some(row => row[0] === expenseId);
          if (existsInSheet) {
            await updateRecordInSheet(accessToken, spreadsheetId, 'Expenses', expenseId, correspondingExpense);
          } else {
            await appendRecordToSheet(accessToken, spreadsheetId, 'Expenses', correspondingExpense);
          }
        } catch (e) {
          console.error("Failed to sync auto-expense to sheets for repair:", e);
        }
      }
    }
  };

  // ASSETS MUTATORS
  const handleAddAsset = async (asset: Asset) => {
    setDatabase(prev => ({
      ...prev,
      assets: [asset, ...prev.assets]
    }));
    await logAudit("Add Asset", `Created new asset record: ${asset.id} - "${asset.name}" in "${asset.location}". Classification: ${asset.assetType}.`);

    if (accessToken && spreadsheetId) {
      setIsSyncing(true);
      try {
        await appendRecordToSheet(accessToken, spreadsheetId, 'Assets', asset);
      } catch (err) {
        console.error("Async sheets mapping failed:", err);
      } finally {
        setIsSyncing(false);
      }
    }
  };

  const handleUpdateAsset = async (asset: Asset) => {
    setDatabase(prev => ({
      ...prev,
      assets: prev.assets.map(a => a.id === asset.id ? asset : a)
    }));
    await logAudit("Update Asset", `Modified asset card spec: ${asset.id} - "${asset.name}" status updated to "${asset.status}".`);

    if (accessToken && spreadsheetId) {
      setIsSyncing(true);
      try {
        await updateRecordInSheet(accessToken, spreadsheetId, 'Assets', asset.id, asset);
      } catch (err) {
        console.error("Sheets cell update failed:", err);
        alert("Sheets Sync Warning: Failed to commit asset adjustments to Google Sheets.");
      } finally {
        setIsSyncing(false);
      }
    }
  };

  const handleDeleteAsset = async (id: string) => {
    setDatabase(prev => ({
      ...prev,
      assets: prev.assets.filter(a => a.id !== id)
    }));
    await logAudit("Delete Asset", `Permanently shredded asset catalog card: ${id}.`);

    if (accessToken && spreadsheetId) {
      setIsSyncing(true);
      try {
        await deleteRecordFromSheet(accessToken, spreadsheetId, 'Assets', id);
      } catch (err) {
        console.error("Sheets cell deletion failed:", err);
      } finally {
        setIsSyncing(false);
      }
    }
  };

  // MAINTENANCE MUTATORS
  const handleAddMaintenance = async (log: MaintenanceLog) => {
    setDatabase(prev => ({
      ...prev,
      maintenance: [log, ...prev.maintenance]
    }));
    await logAudit("Log Maintenance", `Logged preventative service action: ${log.id} - "${log.taskName}" on asset code ${log.assetId}. Charge cost: PKR ${log.cost.toLocaleString()}.`);
    await syncExpenseForMaintenance(log, false);

    if (accessToken && spreadsheetId) {
      setIsSyncing(true);
      try {
        await appendRecordToSheet(accessToken, spreadsheetId, 'Maintenance', log);
      } catch (err) {
        console.error(err);
      } finally {
        setIsSyncing(false);
      }
    }
  };

  const handleUpdateMaintenance = async (log: MaintenanceLog) => {
    setDatabase(prev => ({
      ...prev,
      maintenance: prev.maintenance.map(m => m.id === log.id ? log : m)
    }));
    await logAudit("Update Maintenance", `Adjusted maintenance tasks variables for: ${log.id}. Status: "${log.status}". Cost revised to PKR ${log.cost.toLocaleString()}.`);
    await syncExpenseForMaintenance(log, false);

    if (accessToken && spreadsheetId) {
      setIsSyncing(true);
      try {
        await updateRecordInSheet(accessToken, spreadsheetId, 'Maintenance', log.id, log);
      } catch (err) {
        console.error(err);
      } finally {
        setIsSyncing(false);
      }
    }
  };

  const handleDeleteMaintenance = async (id: string) => {
    // Audit before state change
    await logAudit("Delete Maintenance", `Removed maintenance task log: ${id}. Associated auto-expenses cleared.`);
    await syncExpenseForMaintenance({ id } as any, true);

    setDatabase(prev => ({
      ...prev,
      maintenance: prev.maintenance.filter(m => m.id !== id)
    }));

    if (accessToken && spreadsheetId) {
      setIsSyncing(true);
      try {
        await deleteRecordFromSheet(accessToken, spreadsheetId, 'Maintenance', id);
      } catch (err) {
        console.error(err);
      } finally {
        setIsSyncing(false);
      }
    }
  };

  // BREAKDOWNS MUTATORS
  const handleAddBreakdown = async (log: BreakdownLog) => {
    setDatabase(prev => ({
      ...prev,
      breakdowns: [log, ...prev.breakdowns]
    }));
    await logAudit("Trigger Emergency Breakdown", `Logged emergency downtime event: ${log.id} against asset ID ${log.assetId}. Repair charge cost: PKR ${log.cost.toLocaleString()}. Severity: ${log.severity}.`);
    await syncExpenseForBreakdown(log, false);

    if (accessToken && spreadsheetId) {
      setIsSyncing(true);
      try {
        await appendRecordToSheet(accessToken, spreadsheetId, 'Breakdowns', log);
      } catch (err) {
        console.error(err);
      } finally {
        setIsSyncing(false);
      }
    }
  };

  const handleUpdateBreakdown = async (log: BreakdownLog) => {
    setDatabase(prev => ({
      ...prev,
      breakdowns: prev.breakdowns.map(b => b.id === log.id ? log : b)
    }));
    await logAudit("Update Breakdown Log", `Modified breakdown incident sheet: ${log.id}. Status set to "${log.status}". Remediation resolution: "${log.resolution || 'N/A'}" with cost PKR ${log.cost.toLocaleString()}.`);
    await syncExpenseForBreakdown(log, false);

    if (accessToken && spreadsheetId) {
      setIsSyncing(true);
      try {
        await updateRecordInSheet(accessToken, spreadsheetId, 'Breakdowns', log.id, log);
      } catch (err) {
        console.error(err);
      } finally {
        setIsSyncing(false);
      }
    }
  };

  const handleDeleteBreakdown = async (id: string) => {
    await logAudit("Delete Breakdown", `Purged breakdown record ${id}. Associated expense adjustments cleaned.`);
    await syncExpenseForBreakdown({ id } as any, true);

    setDatabase(prev => ({
      ...prev,
      breakdowns: prev.breakdowns.filter(b => b.id !== id)
    }));

    if (accessToken && spreadsheetId) {
      setIsSyncing(true);
      try {
        await deleteRecordFromSheet(accessToken, spreadsheetId, 'Breakdowns', id);
      } catch (err) {
        console.error(err);
      } finally {
        setIsSyncing(false);
      }
    }
  };

  // EXPENSES MUTATORS
  const handleAddExpense = async (expense: Expense) => {
    setDatabase(prev => ({
      ...prev,
      expenses: [expense, ...prev.expenses]
    }));
    await logAudit("Add Expense", `Logged commercial expense slip: ${expense.id} - "${expense.name}" for Amount PKR ${expense.amount.toLocaleString()}. Invoice: "${expense.referenceNo}".`);

    if (accessToken && spreadsheetId) {
      setIsSyncing(true);
      try {
        await appendRecordToSheet(accessToken, spreadsheetId, 'Expenses', expense);
      } catch (err) {
        console.error(err);
      } finally {
        setIsSyncing(false);
      }
    }
  };

  const handleUpdateExpense = async (expense: Expense) => {
    setDatabase(prev => ({
      ...prev,
      expenses: prev.expenses.map(e => e.id === expense.id ? expense : e)
    }));
    await logAudit("Update Expense", `Modified expense details: ${expense.id}. Revised Amount is PKR ${expense.amount.toLocaleString()}.`);

    if (accessToken && spreadsheetId) {
      setIsSyncing(true);
      try {
        await updateRecordInSheet(accessToken, spreadsheetId, 'Expenses', expense.id, expense);
      } catch (err) {
        console.error(err);
      } finally {
        setIsSyncing(false);
      }
    }
  };

  const handleDeleteExpense = async (id: string) => {
    setDatabase(prev => ({
      ...prev,
      expenses: prev.expenses.filter(e => e.id !== id)
    }));
    await logAudit("Delete Expense", `Deleted general expense slip: ${id}.`);

    if (accessToken && spreadsheetId) {
      setIsSyncing(true);
      try {
        await deleteRecordFromSheet(accessToken, spreadsheetId, 'Expenses', id);
      } catch (err) {
        console.error(err);
      } finally {
        setIsSyncing(false);
      }
    }
  };

  // SCHEDULES MUTATORS
  const handleAddSchedule = async (log: ScheduleLog) => {
    setDatabase(prev => ({
      ...prev,
      schedules: [log, ...prev.schedules]
    }));
    await logAudit("Add Calendar Schedule", `Created maintenance schedule event: ${log.id} - "${log.eventName}" for asset code ${log.assetId}. Assigned to: ${log.staffAssigned}.`);

    if (accessToken && spreadsheetId) {
      setIsSyncing(true);
      try {
        await appendRecordToSheet(accessToken, spreadsheetId, 'Schedules', log);
      } catch (err) {
        console.error(err);
      } finally {
        setIsSyncing(false);
      }
    }
  };

  const handleUpdateSchedule = async (log: ScheduleLog) => {
    setDatabase(prev => ({
      ...prev,
      schedules: prev.schedules.map(s => s.id === log.id ? log : s)
    }));
    await logAudit("Update Calendar Schedule", `Modified schedule details for: ${log.id}. Assigned staff: "${log.staffAssigned}". Status is "${log.status}".`);

    if (accessToken && spreadsheetId) {
      setIsSyncing(true);
      try {
        await updateRecordInSheet(accessToken, spreadsheetId, 'Schedules', log.id, log);
      } catch (err) {
        console.error(err);
      } finally {
        setIsSyncing(false);
      }
    }
  };

  const handleDeleteSchedule = async (id: string) => {
    setDatabase(prev => ({
      ...prev,
      schedules: prev.schedules.filter(s => s.id !== id)
    }));
    await logAudit("Delete Calendar Schedule", `Deleted schedule event card: ${id}.`);

    if (accessToken && spreadsheetId) {
      setIsSyncing(true);
      try {
        await deleteRecordFromSheet(accessToken, spreadsheetId, 'Schedules', id);
      } catch (err) {
        console.error(err);
      } finally {
        setIsSyncing(false);
      }
    }
  };

  // Fallback to credentials screen if not logged in
  if (!currentUser) {
    return <LoginView onLoginSuccess={handleLoginSuccess} />;
  }

  // Segment Tab Router
  const renderTabContent = () => {
    switch (activeTab) {
      case 'dashboard':
        return <DashboardView db={database} onNavigateToTab={(tab) => setActiveTab(tab)} />;
      case 'assets':
        return (
          <AssetsView 
            assets={database.assets} 
            user={currentUser} 
            onAdd={handleAddAsset} 
            onUpdate={handleUpdateAsset} 
            onDelete={handleDeleteAsset} 
          />
        );
      case 'maintenance':
        return (
          <MaintenanceView 
            maintenance={database.maintenance} 
            assets={database.assets} 
            user={currentUser} 
            onAdd={handleAddMaintenance} 
            onUpdate={handleUpdateMaintenance} 
            onDelete={handleDeleteMaintenance} 
          />
        );
      case 'breakdowns':
        return (
          <BreakdownView 
            breakdowns={database.breakdowns} 
            assets={database.assets} 
            user={currentUser} 
            onAdd={handleAddBreakdown} 
            onUpdate={handleUpdateBreakdown} 
            onDelete={handleDeleteBreakdown} 
          />
        );
      case 'expenses':
        return (
          <ExpensesView 
            expenses={database.expenses} 
            assets={database.assets} 
            user={currentUser} 
            onAdd={handleAddExpense} 
            onUpdate={handleUpdateExpense} 
            onDelete={handleDeleteExpense} 
          />
        );
      case 'schedules':
        return (
          <SchedulesView 
            schedules={database.schedules} 
            assets={database.assets} 
            user={currentUser} 
            onAdd={handleAddSchedule} 
            onUpdate={handleUpdateSchedule} 
            onDelete={handleDeleteSchedule} 
          />
        );
      case 'reports':
        return <ReportsView db={database} user={currentUser!} />;
      case 'qr-inspector':
        return (
          <AssetQrInspector
            assets={database.assets}
            maintenance={database.maintenance}
            breakdowns={database.breakdowns}
            expenses={database.expenses}
            onClose={() => setActiveTab('dashboard')}
          />
        );
      default:
        return <DashboardView db={database} onNavigateToTab={(tab) => setActiveTab(tab)} />;
    }
  };

  return (
    <div className="flex w-screen h-screen overflow-hidden bg-slate-100 font-sans">
      
      {/* Side segment */}
      <Sidebar 
        activeTab={activeTab} 
        setActiveTab={setActiveTab} 
        user={currentUser} 
        onLogout={handleLogout} 
      />

      {/* Main operational column */}
      <div className="flex-1 flex flex-col overflow-hidden min-w-0">
        
        {/* Core Header info */}
        <Header
          gmailUser={googleUser}
          setGmailUser={setGoogleUser}
          accessToken={accessToken}
          setAccessToken={setAccessToken}
          spreadsheetId={spreadsheetId}
          setSpreadsheetId={setSpreadsheetId}
          onRefreshData={syncWithSpreadsheet}
          isSyncing={isSyncing}
          username={currentUser.username}
          db={database}
          setDatabase={setDatabase}
        />

        {/* Dynamic content rendering */}
        <div className="flex-1 overflow-hidden flex flex-col bg-slate-50/40">
          {renderTabContent()}
        </div>

      </div>

      {/* Embedded React Logout Confirmation Modal Overlay */}
      {showLogoutConfirm && (
        <div className="fixed inset-0 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center z-[100] p-4 animate-fade-in">
          <div className="bg-slate-900 border border-slate-850 rounded-2xl w-full max-w-sm p-6 space-y-5 shadow-2xl">
            <div className="flex items-center gap-3">
              <div className="p-2.5 bg-amber-500/10 text-amber-500 rounded-xl shrink-0">
                <ShieldAlert className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-white">Security Sign Out</h3>
                <p className="text-[10px] text-slate-400 mt-0.5">Exit Account Portal Gateway?</p>
              </div>
            </div>
            <p className="text-xs text-slate-400 leading-relaxed">
              Are you sure you want to exit your active session? This will safely clear your Google account access token.
            </p>
            <div className="flex gap-3 pt-1">
              <button
                type="button"
                onClick={() => setShowLogoutConfirm(false)}
                className="flex-1 py-1.5 px-3 bg-slate-800 hover:bg-slate-750 text-slate-300 rounded-xl text-xs font-semibold select-none cursor-pointer transition-colors border border-slate-750"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={async () => {
                  setShowLogoutConfirm(false);
                  setCurrentUser(null);
                  localStorage.removeItem('newlife_session_user');
                  // Also clear Sheets connection
                  await logoutGoogle();
                  setGoogleUser(null);
                  setAccessToken(null);
                  setSpreadsheetId(null);
                  localStorage.removeItem('newlife_spreadsheet_id');
                }}
                className="flex-1 py-1.5 px-3 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-semibold select-none cursor-pointer transition-colors"
              >
                Yes, Sign Out
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
