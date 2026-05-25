/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { 
  Database, 
  Link2, 
  RefreshCw, 
  ExternalLink, 
  CheckCircle2, 
  AlertCircle,
  Sparkles,
  HelpCircle,
  FileCheck2,
  X
} from 'lucide-react';
import { googleSignIn, logoutGoogle } from '../utils/firebase';
import { createOperationalSpreadsheet, uploadFullDatabaseToSheets } from '../utils/sheets';
import { AppDatabase } from '../types';

interface HeaderProps {
  gmailUser: any;
  setGmailUser: (user: any) => void;
  accessToken: string | null;
  setAccessToken: (token: string | null) => void;
  spreadsheetId: string | null;
  setSpreadsheetId: (id: string | null) => void;
  onRefreshData: () => void;
  isSyncing: boolean;
  username: string;
  db: AppDatabase;
  setDatabase: React.Dispatch<React.SetStateAction<AppDatabase>>;
}

export default function Header({
  gmailUser,
  setGmailUser,
  accessToken,
  setAccessToken,
  spreadsheetId,
  setSpreadsheetId,
  onRefreshData,
  isSyncing,
  username,
  db,
  setDatabase
}: HeaderProps) {
  const [showConfigModal, setShowConfigModal] = useState(false);
  const [inputSheetId, setInputSheetId] = useState('');
  const [creationLoading, setCreationLoading] = useState(false);

  const handleGoogleConnect = async () => {
    try {
      const res = await googleSignIn();
      if (res) {
        setGmailUser(res.user);
        setAccessToken(res.accessToken);
        
        // Auto check if we already have a spreadsheet ID in localStorage
        const storedId = localStorage.getItem('newlife_spreadsheet_id');
        if (storedId) {
          setSpreadsheetId(storedId);
        } else {
          // Trigger the selection dialog
          setShowConfigModal(true);
        }
      }
    } catch (err) {
      console.error("Google Auth failed:", err);
      alert("Authentication failed. Make sure you approved credentials.");
    }
  };

  const handleDisconnectGoogle = async () => {
    if (confirm("Disconnect Google Account? Remote spreadsheet syncing will be paused and we will run on local fallback storage.")) {
      await logoutGoogle();
      setGmailUser(null);
      setAccessToken(null);
      setSpreadsheetId(null);
      localStorage.removeItem('newlife_spreadsheet_id');
    }
  };

  const handleLinkExisting = (e: React.FormEvent) => {
    e.preventDefault();
    if (inputSheetId.trim()) {
      let sheetId = inputSheetId.trim();
      // Handle spreadsheet URL extraction
      if (sheetId.includes('/d/')) {
        const matches = sheetId.match(/\/d\/([a-zA-Z0-9-_]+)/);
        if (matches && matches[1]) {
          sheetId = matches[1];
        }
      }
      setSpreadsheetId(sheetId);
      localStorage.setItem('newlife_spreadsheet_id', sheetId);
      setShowConfigModal(false);
      setInputSheetId('');
      setTimeout(() => onRefreshData(), 300);
    }
  };

  const handleCreateNewSheet = async () => {
    if (!accessToken) return;
    setCreationLoading(true);
    try {
      const newId = await createOperationalSpreadsheet(accessToken);
      
      const shouldPushData = confirm(
        "Excel/Google Sheet created successfully!\n\n" +
        "Would you like to populate this clean sheet with your current local database records?\n\n" +
        "• Click [OK] to export your current list of assets, maintenance tasks, incidents, etc., into the new sheet.\n" +
        "• Click [Cancel] to start 100% clean with an empty template (warning: this will start with a fresh blank state)."
      );

      if (shouldPushData) {
        await uploadFullDatabaseToSheets(accessToken, newId, db);
        alert("SUCCESS! Google Sheet created and populated with your asset files successfully.");
      } else {
        setDatabase({
          assets: [],
          maintenance: [],
          breakdowns: [],
          expenses: [],
          schedules: []
        });
        alert("SUCCESS! Pristine clean Google Sheet and layout initialized.");
      }

      setSpreadsheetId(newId);
      localStorage.setItem('newlife_spreadsheet_id', newId);
      setShowConfigModal(false);
      setTimeout(() => onRefreshData(), 300);
    } catch (err: any) {
      console.error(err);
      alert("Spreadsheet creation failed. Please make sure Google Drive API scopes are enabled.");
    } finally {
      setCreationLoading(false);
    }
  };

  return (
    <header className="h-16 bg-white border-b border-slate-100 px-6 flex items-center justify-between shrink-0 font-sans shadow-xs z-20">
      
      {/* Title */}
      <div className="flex items-center gap-2">
        <Database className="w-5 h-5 text-indigo-600" />
        <span className="font-semibold text-slate-800 text-sm tracking-tight">Active Real-Time Operational Workspace</span>
      </div>

      {/* Sync Status Controls */}
      <div className="flex items-center gap-3">
        
        {/* Sync loading flag */}
        {isSyncing && (
          <span className="flex items-center gap-1.5 text-xs text-indigo-600 bg-indigo-50 font-medium px-2.5 py-1 rounded-full animate-pulse select-none">
            <RefreshCw className="w-3.5 h-3.5 animate-spin" />
            Synchronizing Sheets...
          </span>
        )}

        {/* Integration indicators */}
        {accessToken && spreadsheetId ? (
          <div className="flex items-center gap-2">
            
            {/* Direct Open Link */}
            <a
              href={`https://docs.google.com/spreadsheets/d/${spreadsheetId}`}
              target="_blank"
              rel="noreferrer"
              className="flex items-center gap-1 text-[11px] font-medium text-slate-600 hover:text-indigo-600 bg-slate-50 hover:bg-indigo-50 border border-slate-200 hover:border-indigo-100 px-2.5 py-1 rounded-xl transition-all font-sans"
            >
              <FileCheck2 className="w-3.5 h-3.5 text-emerald-500" />
              <span>Linked Sheet</span>
              <ExternalLink className="w-3 h-3 text-slate-400" />
            </a>

            {/* Change or Create Sheet */}
            <button
              onClick={() => setShowConfigModal(true)}
              className="flex items-center gap-1 text-[11px] font-medium text-indigo-600 bg-indigo-50 hover:bg-indigo-100 border border-indigo-100 px-2.5 py-1 rounded-xl transition-all cursor-pointer font-sans"
              title="Change sheet or create a new clean sheet"
            >
              <Database className="w-3.5 h-3.5 text-indigo-500" />
              <span>Change/Create Sheet</span>
            </button>

            {/* Quick Refresh */}
            <button
              onClick={onRefreshData}
              disabled={isSyncing}
              className="p-1.5 bg-slate-50 hover:bg-slate-100 border border-slate-200 rounded-xl text-slate-600 transition-all cursor-pointer disabled:opacity-50"
              title="Refresh spreadsheet data"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${isSyncing ? 'animate-spin' : ''}`} />
            </button>

            {/* User profile bubble */}
            <div className="flex items-center gap-2 pl-2 border-l border-slate-200">
              <div 
                onClick={handleDisconnectGoogle}
                className="flex items-center gap-1.5 bg-slate-50 hover:bg-red-50 border border-slate-200 hover:border-red-100 text-slate-700 hover:text-red-500 px-2.5 py-1 rounded-xl cursor-pointer text-[11px] font-medium transition-all"
                title={`${gmailUser?.email || "Google Connected"} - Click to Sign Out Sheets`}
              >
                {gmailUser?.photoURL ? (
                  <img src={gmailUser.photoURL} className="w-4 h-4 rounded-full referrerPolicy='no-referrer'" alt="acc" />
                ) : (
                  <div className="w-4 h-4 rounded-full bg-indigo-600 text-white font-bold flex items-center justify-center text-[10px]">G</div>
                )}
                <span className="truncate max-w-[124px]">{gmailUser?.displayName || "Connected"}</span>
              </div>
            </div>

          </div>
        ) : (
          /* Offline Fallback Callout */
          <div className="flex items-center gap-2">
            <span className="flex items-center gap-1 text-[11px] text-amber-600 bg-amber-50 font-medium px-2.5 py-1 rounded-xl pointer-events-none">
              <AlertCircle className="w-3.5 h-3.5" />
              Viewing local fallback database (Changes saved in local browser)
            </span>
            
            {/* Google Sheets Trigger */}
            <button 
              onClick={handleGoogleConnect}
              className="gsi-material-button scale-90 origin-right m-0"
              type="button"
            >
              <div className="gsi-material-button-icon">
                <svg version="1.1" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48" style={{ display: "block" }}>
                  <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"></path>
                  <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"></path>
                  <path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"></path>
                  <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"></path>
                </svg>
              </div>
              <span className="gsi-material-button-contents font-sans">Connect Google Sheets</span>
            </button>
          </div>
        )}

      </div>

      {/* Database Sheet config Modal */}
      {showConfigModal && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl w-full max-w-md shadow-2xl p-6 border border-slate-100 space-y-5 animate-fade-in relative">
            
            {/* Close Button */}
            <button
              onClick={() => setShowConfigModal(false)}
              className="absolute top-4 right-4 text-slate-400 hover:text-slate-600 p-1 rounded-full hover:bg-slate-100 transition-all cursor-pointer"
              title="Close settings"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="flex items-center gap-2.5">
              <div className="p-2 bg-indigo-50 rounded-xl text-indigo-600">
                <Link2 className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-base font-bold text-slate-800">Target Inventory Database</h3>
                <p className="text-xs text-slate-400">Map records to Google Sheets spreadsheets</p>
              </div>
            </div>

            <div className="space-y-4">
              {/* Option A: Create spreadsheets automation */}
              <button
                type="button"
                onClick={handleCreateNewSheet}
                disabled={creationLoading}
                className="w-full flex items-center justify-between p-4 bg-indigo-50/50 hover:bg-indigo-50 border border-indigo-100 rounded-xl text-left transition-all cursor-pointer group disabled:opacity-50"
              >
                <div>
                  <div className="text-xs font-bold text-indigo-900 group-hover:text-indigo-800 flex items-center gap-1">
                    <Sparkles className="w-3.5 h-3.5 text-indigo-500 animate-bounce" />
                    Option 1: Create brand new clean sheet
                  </div>
                  <p className="text-[10px] text-indigo-600/70 mt-1 max-w-[280px]">
                    Creates a perfectly formatted "Newlife Asset Management Database" spreadsheet with sub-tabs and columns automapped.
                  </p>
                </div>
                <div className="p-1 px-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-[10px] font-bold shrink-0">
                  {creationLoading ? "Provisioning..." : "Launch"}
                </div>
              </button>

              <div className="relative text-center py-1">
                <span className="absolute inset-x-0 top-1/2 -translate-y-1/2 border-t border-slate-100" />
                <span className="relative bg-white px-3 text-[10px] font-mono font-bold text-slate-300 uppercase tracking-widest">
                  OR LINK AN EXISTING SHEET
                </span>
              </div>

              {/* Option B: Match existing ID input card */}
              <form onSubmit={handleLinkExisting} className="space-y-3">
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Spreadsheet URL or Spreadsheet ID</label>
                  <input
                    type="text"
                    required
                    placeholder="Paste URL or ID here..."
                    value={inputSheetId}
                    onChange={(e) => setInputSheetId(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-200 bg-slate-50 focus:bg-white rounded-xl text-xs focus:outline-none focus:border-indigo-500"
                  />
                </div>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => setShowConfigModal(false)}
                    className="flex-1 py-2 px-3 hover:bg-slate-50 border border-slate-200 text-slate-600 rounded-xl text-xs font-semibold select-none cursor-pointer"
                  >
                    Keep Current Link
                  </button>
                  <button
                    type="submit"
                    className="flex-1 py-2 px-3 bg-slate-800 hover:bg-slate-900 text-white rounded-xl text-xs font-semibold cursor-pointer"
                  >
                    Bind Spreadsheet
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

    </header>
  );
}
