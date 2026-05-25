/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Asset, MaintenanceLog, BreakdownLog, Expense } from '../types';
import { 
  QrCode, 
  Search, 
  Camera, 
  MapPin, 
  Wrench, 
  AlertTriangle, 
  DollarSign, 
  TrendingUp, 
  X, 
  Printer, 
  Layers, 
  Layout, 
  Compass, 
  CheckCircle2, 
  Clock,
  Sparkles,
  UserCheck
} from 'lucide-react';
import BarcodeScanner from './BarcodeScanner';

interface AssetQrInspectorProps {
  assets: Asset[];
  maintenance: MaintenanceLog[];
  breakdowns: BreakdownLog[];
  expenses: Expense[];
  onClose?: () => void;
}

export default function AssetQrInspector({ 
  assets, 
  maintenance, 
  breakdowns, 
  expenses,
  onClose 
}: AssetQrInspectorProps) {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedAsset, setSelectedAsset] = useState<Asset | null>(null);
  const [showScanner, setShowScanner] = useState(false);

  const handleLookup = (code: string) => {
    const trimmed = code.trim().toUpperCase();
    const match = assets.find(
      a => a.barcode?.toUpperCase() === trimmed || 
           a.id?.toUpperCase() === trimmed ||
           a.id?.toUpperCase() === `AST-${trimmed}`
    );
    if (match) {
      setSelectedAsset(match);
      setSearchTerm('');
    } else {
      alert(`Barcode or Asset ID "${code}" not found. Try simulated codes!`);
    }
  };

  // Extract linked items
  const matchedMaintenance = selectedAsset 
    ? maintenance.filter(m => m.assetId === selectedAsset.id)
    : [];
  
  const matchedBreakdowns = selectedAsset 
    ? breakdowns.filter(b => b.assetId === selectedAsset.id)
    : [];

  const matchedExpenses = selectedAsset
    ? expenses.filter(e => e.assetId === selectedAsset.id)
    : [];

  const totalAssetExpenses = matchedExpenses.reduce((sum, e) => sum + (e.amount || 0), 0) +
                             matchedMaintenance.reduce((sum, m) => sum + (m.cost || 0), 0) +
                             matchedBreakdowns.reduce((sum, b) => sum + (b.cost || 0), 0);

  // Print/Inspect Layout
  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="flex-1 p-6 space-y-6 overflow-y-auto font-sans bg-slate-50/50">
      
      {/* Header bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-100 pb-4">
        <div>
          <h2 className="text-xl font-bold tracking-tight text-slate-800 flex items-center gap-2">
            <QrCode className="w-5 h-5 text-indigo-650" />
            <span>Digital Twin QR & Barcode Inspector</span>
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">Scan asset barcodes or enter QR tokens to inspect read-only digital twin records including costs, breakdowns & maintenance logs.</p>
        </div>

        {onClose && (
          <button 
            onClick={onClose} 
            className="p-1.5 bg-white border border-slate-200 text-slate-500 hover:text-slate-800 rounded-xl text-xs font-semibold shrink-0 cursor-pointer"
          >
            Go Back
          </button>
        )}
      </div>

      {/* Main interactive search layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        
        {/* Left Column: Search & Quick simulation anchors */}
        <div className="bg-white rounded-2xl border border-slate-100 p-5 shadow-xs lg:col-span-4 space-y-5">
          <div className="space-y-2">
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400">Scan or Enter Code</h4>
            
            <div className="flex gap-2">
              <div className="relative flex-1">
                <input
                  type="text"
                  placeholder="ID or numeric barcode..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && handleLookup(searchTerm)}
                  className="w-full pl-3 pr-10 py-2.5 bg-slate-50 border border-slate-200 focus:border-indigo-500 rounded-xl text-xs placeholder-slate-400 focus:outline-none transition-all font-mono"
                />
                <button
                  onClick={() => handleLookup(searchTerm)}
                  className="absolute right-2 top-1/2 -translate-y-1/2 p-1.5 text-slate-400 hover:text-indigo-600 cursor-pointer"
                  title="Search ID"
                >
                  <Search className="w-4 h-4" />
                </button>
              </div>

              <button
                onClick={() => setShowScanner(true)}
                className="px-3 py-2.5 bg-slate-800 hover:bg-slate-900 text-white rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-all cursor-pointer shadow-sm"
                title="Open Camera Scanner"
              >
                <Camera className="w-4 h-4" />
                <span className="hidden sm:inline">Scan</span>
              </button>
            </div>
          </div>

          {/* Quick Mock barcodes for testing */}
          <div className="border-t border-slate-100 pt-4 space-y-3">
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1">
              <Sparkles className="w-3.5 h-3.5 text-amber-500" />
              <span>Click to Simulate QR Scans</span>
            </h4>
            
            <div className="space-y-2.5 max-h-[300px] overflow-y-auto pr-1">
              {assets.map(a => (
                <button
                  key={a.id}
                  onClick={() => setSelectedAsset(a)}
                  className={`w-full text-left p-3 border rounded-xl flex items-center justify-between transition-all cursor-pointer group ${
                    selectedAsset?.id === a.id 
                      ? 'bg-indigo-50 border-indigo-200 text-indigo-900 shadow-xs' 
                      : 'bg-slate-50/50 border-slate-100 hover:bg-slate-50'
                  }`}
                >
                  <div className="space-y-0.5">
                    <p className="text-xs font-bold text-slate-800 group-hover:text-indigo-950 leading-tight">{a.name}</p>
                    <p className="text-[10px] font-mono font-medium text-slate-400 group-hover:text-indigo-700">BC: {a.barcode}</p>
                  </div>
                  <span className="text-[10px] font-mono px-2 py-0.5 bg-white text-slate-500 rounded-md border border-slate-100 font-bold uppercase">
                    {a.id}
                  </span>
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Right Column: Digital Twin Sheet */}
        <div className="lg:col-span-8">
          {selectedAsset ? (
            <div id="qr-passport-sheet" className="bg-white rounded-2xl border border-slate-150 p-6 shadow-sm space-y-6 relative overflow-hidden print:border-none print:shadow-none font-sans">
              
              {/* Background watermark */}
              <div className="absolute top-0 right-0 w-80 h-80 bg-linear-to-bl from-indigo-550/5 to-transparent rounded-full pointer-events-none" />
              
              {/* Twin sheet header */}
              <div className="flex flex-col sm:flex-row justify-between items-start gap-4 pb-5 border-b border-slate-100">
                <div className="space-y-1.5">
                  <div className="flex items-center gap-2">
                    <span className="text-[10px] font-mono font-bold px-2 py-0.5 bg-indigo-600 text-white rounded-md uppercase">
                      {selectedAsset.id}
                    </span>
                    <span className={`text-[10px] uppercase tracking-wider font-bold px-2.5 py-0.5 rounded-full ${
                      selectedAsset.assetType === 'Movable' ? 'bg-amber-100 text-amber-800' : 'bg-slate-100 text-slate-700'
                    }`}>
                      {selectedAsset.assetType || 'Static'} Asset Passport
                    </span>
                  </div>
                  <h3 className="text-lg font-bold text-slate-950 font-sans tracking-tight">{selectedAsset.name}</h3>
                  <p className="text-[11px] text-slate-400 flex items-center gap-1.5">
                    <MapPin className="w-3.5 h-3.5 text-slate-400" />
                    <span>Location Registry: <strong>{selectedAsset.location}</strong></span>
                  </p>
                </div>

                {/* Printable barcode layout design */}
                <div className="flex items-center gap-3 bg-slate-50 p-2.5 rounded-xl border border-slate-100 pr-4">
                  {/* Decorative QR code box */}
                  <div className="w-14 h-14 bg-white p-1 rounded-lg border border-slate-200 flex items-center justify-center shadow-xs">
                    <svg viewBox="0 0 100 100" className="w-full h-full text-slate-800 fill-current">
                      {/* Fake QR blocks vector */}
                      <path d="M0,0 h30 v30 h-30 z M10,10 h10 v10 h-10 z" />
                      <path d="M70,0 h30 v30 h-30 z M80,10 h10 v10 h-10 z" />
                      <path d="M0,70 h30 v30 h-30 z M10,80 h10 v10 h-10 z" />
                      <rect x="40" y="10" width="10" height="10" />
                      <rect x="50" y="20" width="10" height="20" />
                      <rect x="15" y="45" width="20" height="10" />
                      <rect x="80" y="45" width="10" height="30" />
                      <rect x="45" y="75" width="20" height="10" />
                      <rect x="75" y="85" width="15" height="10" />
                    </svg>
                  </div>
                  <div>
                    <p className="text-[9px] uppercase font-bold tracking-wider text-slate-400">Scan Barcoded Twin</p>
                    <p className="font-mono text-xs font-bold text-slate-700 mt-0.5 tracking-wider">{selectedAsset.barcode}</p>
                    <button 
                      onClick={handlePrint}
                      className="text-[10px] text-indigo-600 hover:text-indigo-800 font-semibold flex items-center gap-1 mt-1 hover:underline cursor-pointer print:hidden"
                    >
                      <Printer className="w-3 h-3" />
                      <span>Print Stamp</span>
                    </button>
                  </div>
                </div>
              </div>

              {/* Master ledger parameters */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 bg-slate-50/50 p-4 rounded-xl border border-slate-100">
                
                <div>
                  <span className="text-[10px] uppercase font-bold text-slate-400">Category</span>
                  <span className="block text-xs font-semibold text-slate-800 mt-0.5">{selectedAsset.category}</span>
                </div>

                <div>
                  <span className="text-[10px] uppercase font-bold text-slate-400">Stock Qty</span>
                  <span className="block text-xs font-semibold text-slate-800 mt-0.5">{selectedAsset.quantity} Units</span>
                </div>

                <div>
                  <span className="text-[10px] uppercase font-bold text-slate-400">Unit Cost</span>
                  <span className="block text-xs font-bold text-slate-800 mt-0.5 font-mono">PKR_ {selectedAsset.purchasePrice.toLocaleString()}</span>
                </div>

                <div>
                  <span className="text-[10px] uppercase font-bold text-slate-400">Warranty Expiry</span>
                  <span className={`block text-xs font-semibold mt-0.5 ${
                    new Date(selectedAsset.warrantyExpiry) < new Date() ? 'text-rose-500 font-bold' : 'text-slate-800'
                  }`}>
                    {selectedAsset.warrantyExpiry}
                  </span>
                </div>

                {selectedAsset.latitude !== undefined && selectedAsset.longitude !== undefined && (
                  <div className="col-span-2 pt-2 border-t border-slate-200">
                    <span className="text-[10px] uppercase font-bold text-slate-400">Registered GPS Coordinates</span>
                    <span className="block text-xs font-mono font-bold text-indigo-600 mt-0.5">
                      {selectedAsset.latitude.toFixed(6)}, {selectedAsset.longitude.toFixed(6)}
                    </span>
                  </div>
                )}

                <div className="col-span-2 pt-2 border-t border-slate-200">
                  <span className="text-[10px] uppercase font-bold text-slate-400 font-sans">Accumulated Financial Outlay</span>
                  <span className="block text-xs font-bold text-emerald-600 mt-0.5 font-mono">
                    PKR {totalAssetExpenses.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                  </span>
                </div>

              </div>

              {/* Preventative Maintenance Log history */}
              <div className="space-y-2.5">
                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5 border-b border-slate-100 pb-1.5">
                  <Wrench className="w-4 h-4 text-emerald-500" />
                  <span>Scheduled Preventive Logs ({matchedMaintenance.length})</span>
                </h4>
                
                {matchedMaintenance.length > 0 ? (
                  <div className="divide-y divide-slate-100 max-h-44 overflow-y-auto pr-1">
                    {matchedMaintenance.map(m => (
                      <div key={m.id} className="py-2.5 flex justify-between items-center text-xs">
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="font-semibold text-slate-800">{m.taskName}</span>
                            <span className="text-[10px] font-mono text-slate-400">#{m.id}</span>
                          </div>
                          <p className="text-[10px] text-slate-400 mt-0.5 font-sans">Scheduler Date: {m.date} | Technician: {m.technician || 'None'}</p>
                        </div>
                        <div className="text-right">
                          <span className="font-mono font-bold text-slate-700">PKR {m.cost.toLocaleString()}</span>
                          <span className={`block text-[9px] font-bold uppercase mt-0.5 ${
                            m.status === 'Completed' ? 'text-emerald-500' : 'text-amber-500'
                          }`}>{m.status}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-[11px] text-slate-400 italic">No scheduled preventive care records logged for this item twin.</p>
                )}
              </div>

              {/* Emergency Breakdowns logs */}
              <div className="space-y-2.5">
                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5 border-b border-slate-100 pb-1.5">
                  <AlertTriangle className="w-4 h-4 text-rose-500" />
                  <span>Emergency Breakdown Incidents ({matchedBreakdowns.length})</span>
                </h4>
                
                {matchedBreakdowns.length > 0 ? (
                  <div className="divide-y divide-slate-100 max-h-44 overflow-y-auto pr-1">
                    {matchedBreakdowns.map(b => (
                      <div key={b.id} className="py-2.5 flex justify-between items-center text-xs font-sans">
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="font-semibold text-slate-800 line-clamp-1">{b.description}</span>
                            <span className="text-[10px] font-mono text-slate-400">#{b.id}</span>
                          </div>
                          <p className="text-[10px] text-slate-400 mt-0.5">Recorded: {b.reportedDate} | Downtime: {b.downtimeHours} Hrs</p>
                        </div>
                        <div className="text-right flex flex-col items-end">
                          <span className="font-mono font-bold text-slate-700">PKR {b.cost.toLocaleString()}</span>
                          <span className={`inline-flex items-center text-[9px] font-bold px-1.5 py-0.5 rounded-full mt-0.5 border ${
                            b.status === 'Resolved' ? 'bg-emerald-50 text-emerald-600 border-emerald-100' : 'bg-rose-50 text-rose-600 border-rose-100 animate-pulse'
                          }`}>{b.status}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-[11px] text-slate-400 italic">No emergency downtime or major faults reported. Machine operates within limits.</p>
                )}
              </div>

              {/* Bottom twin credentials notice */}
              <div className="pt-4 border-t border-slate-100 flex justify-between items-center text-[10px] font-mono text-slate-400">
                <span>Twin Signature Verified Security System</span>
                <span>Active Ledger Sync: UTC+5 PKT</span>
              </div>
              
            </div>
          ) : (
            <div className="bg-white rounded-2xl border border-slate-100 p-8 text-center flex flex-col items-center justify-center min-h-[400px]">
              <QrCode className="w-12 h-12 text-slate-300 stroke-[1.25] mb-3 animate-pulse" />
              <h4 className="font-bold text-slate-700 text-sm">Awaiting Barcode Lookup</h4>
              <p className="text-xs text-slate-400 max-w-xs mt-1.5 leading-relaxed">
                Scan an active asset barcode or choose one from the simulator bank on the left to pull view-only reports.
              </p>
            </div>
          )}
        </div>

      </div>

      {/* Embedded Barcode Camera Scanner inside inspector tab */}
      {showScanner && (
        <BarcodeScanner
          onClose={() => setShowScanner(false)}
          onScan={(code) => {
            handleLookup(code);
            setShowScanner(false);
          }}
          availableBarcodes={assets.map(a => ({ name: a.name, barcode: a.barcode, id: a.id }))}
        />
      )}

    </div>
  );
}
