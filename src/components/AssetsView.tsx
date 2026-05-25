/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { 
  Plus, 
  Search, 
  ScanLine, 
  Edit2, 
  Trash2, 
  X, 
  Info, 
  AlertCircle,
  PackageCheck,
  ShieldAlert,
  MapPin,
  List
} from 'lucide-react';
import { Asset, AppUser } from '../types';
import BarcodeScanner from './BarcodeScanner';
import AssetMapLocator from './AssetMapLocator';
import { generateNextId } from '../utils/idGenerator';

interface AssetsViewProps {
  assets: Asset[];
  user: AppUser;
  onAdd: (asset: Asset) => void;
  onUpdate: (asset: Asset) => void;
  onDelete: (id: string) => void;
}

const CATEGORIES = [
  'IT Infrastructure',
  'Facility Machinery',
  'Warehouse Logistics',
  'Manufacturing',
  'Office Equipments',
  'Vehicles/Fleet',
  'Other'
];

export default function AssetsView({ assets, user, onAdd, onUpdate, onDelete }: AssetsViewProps) {
  const [locatorTab, setLocatorTab] = useState<'list' | 'map'>('list');
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [selectedStatus, setSelectedStatus] = useState('All');
  const [showScanner, setShowScanner] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [editingAsset, setEditingAsset] = useState<Asset | null>(null);

  // Modern Embedded React Confirm states
  const [deleteTarget, setDeleteTarget] = useState<{ id: string; name: string } | null>(null);
  const [roleError, setRoleError] = useState<string | null>(null);

  // Form Fields State
  const [formName, setFormName] = useState('');
  const [formCategory, setFormCategory] = useState(CATEGORIES[0]);
  const [formStatus, setFormStatus] = useState<'Active' | 'Maintenance' | 'Broken' | 'Disposed'>('Active');
  const [formBarcode, setFormBarcode] = useState('');
  const [formLocation, setFormLocation] = useState('');
  const [formQuantity, setFormQuantity] = useState(1);
  const [formPrice, setFormPrice] = useState(0);
  const [formWarranty, setFormWarranty] = useState('');
  const [formNotes, setFormNotes] = useState('');
  const [formLatitude, setFormLatitude] = useState<string>('');
  const [formLongitude, setFormLongitude] = useState<string>('');
  const [formAssetType, setFormAssetType] = useState<'Movable' | 'Static'>('Static');

  // Handle opening modal for dynamic add or edit
  const handleOpenAdd = () => {
    if (user.role !== 'ADMIN') {
      setRoleError("ROLE RESTRICTION: Only administrator accounts have direct write permissions to catalog new master assets. Staff views are set to read-only.");
      return;
    }
    setEditingAsset(null);
    setFormName('');
    setFormCategory(CATEGORIES[0]);
    setFormStatus('Active');
    setFormBarcode(Math.floor(10000000 + Math.random() * 90000000).toString()); // Pre-fill custom random barcode
    setFormLocation('');
    setFormQuantity(1);
    setFormPrice(0);
    setFormWarranty(new Date().toISOString().split('T')[0]);
    setFormNotes('');
    setFormLatitude('');
    setFormLongitude('');
    setFormAssetType('Static');
    setShowModal(true);
  };

  const handleOpenEdit = (asset: Asset) => {
    if (user.role !== 'ADMIN') {
      setRoleError("ROLE RESTRICTION: Only administrator accounts have permission to modify asset master files. Staff views are set to read-only.");
      return;
    }
    setEditingAsset(asset);
    setFormName(asset.name);
    setFormCategory(asset.category);
    setFormStatus(asset.status);
    setFormBarcode(asset.barcode);
    setFormLocation(asset.location);
    setFormQuantity(asset.quantity);
    setFormPrice(asset.purchasePrice);
    setFormWarranty(asset.warrantyExpiry);
    setFormNotes(asset.notes);
    setFormLatitude(asset.latitude !== undefined ? String(asset.latitude) : '');
    setFormLongitude(asset.longitude !== undefined ? String(asset.longitude) : '');
    setFormAssetType(asset.assetType || 'Static');
    setShowModal(true);
  };

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (user.role !== 'ADMIN') {
      setRoleError("ROLE SECURITY CRITICAL: Operational data modifications are strictly disabled for limited access users.");
      return;
    }
    
    const assetId = editingAsset 
      ? editingAsset.id 
      : generateNextId(assets.map(a => a.id), 'AST-', 1001);

    const submittedAsset: Asset = {
      id: assetId,
      name: formName.trim(),
      category: formCategory,
      status: formStatus,
      barcode: formBarcode.trim() || 'NO_BARCODE',
      location: formLocation.trim() || 'Main Warehouse',
      quantity: Number(formQuantity) || 1,
      purchasePrice: Number(formPrice) || 0,
      purchaseDate: editingAsset ? editingAsset.purchaseDate : new Date().toISOString().split('T')[0],
      warrantyExpiry: formWarranty,
      notes: formNotes.trim(),
      latitude: formLatitude ? parseFloat(formLatitude) : undefined,
      longitude: formLongitude ? parseFloat(formLongitude) : undefined,
      assetType: formAssetType
    };

    if (editingAsset) {
      onUpdate(submittedAsset);
    } else {
      onAdd(submittedAsset);
    }
    setShowModal(false);
  };

  const handleDeleteTrigger = (id: string, name: string) => {
    if (user.role !== 'ADMIN') {
      setRoleError("ROLE-BASED ERROR: Only users with ADMINISTRATOR credentials have the permission level required to delete assets.");
      return;
    }
    setDeleteTarget({ id, name });
  };

  // Filter computation
  const filteredAssets = assets.filter((asset) => {
    const matchesSearch = 
      asset.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      asset.barcode?.includes(searchTerm) ||
      asset.location?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      asset.id?.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesCategory = selectedCategory === 'All' || asset.category === selectedCategory;
    const matchesStatus = selectedStatus === 'All' || asset.status === selectedStatus;

    return matchesSearch && matchesCategory && matchesStatus;
  });

  return (
    <div className="flex-1 p-6 flex flex-col min-h-0 space-y-6 overflow-hidden font-sans">
      
      {/* View Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 shrink-0">
        <div>
          <h2 className="text-xl font-bold tracking-tight text-slate-800">Asset Directory and Holdings</h2>
          <p className="text-xs text-slate-500 mt-0.5">Edit operational models, location registries, and run barcoded audits in real time.</p>
        </div>
        
        {/* Add triggers */}
        <div className="flex items-center gap-3">
          <button
            onClick={handleOpenAdd}
            className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 bg-indigo-600 hover:bg-indigo-500 active:bg-indigo-700 text-white rounded-xl text-xs font-semibold shadow-md shadow-indigo-600/10 cursor-pointer transition-all hover:translate-y-[-1px] active:translate-y-[1px]"
          >
            <Plus className="w-4 h-4" />
            <span>Catalog New Asset</span>
          </button>
        </div>
      </div>

      {locatorTab === 'list' ? (
        <>

      {/* Filter and search bar */}
      <div className="bg-white p-4 rounded-2xl border border-slate-100 flex flex-col md:flex-row gap-3 items-center shrink-0 shadow-xs">
        
        {/* Search Input */}
        <div className="relative w-full md:flex-1">
          <span className="absolute inset-y-0 left-0 flex items-center pl-3.5 text-slate-400 pointer-events-none">
            <Search className="w-4.5 h-4.5" />
          </span>
          <input
            type="text"
            placeholder="Search by asset title, location registries, product ID, or barcode..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-24 py-2 bg-slate-50 border border-slate-200 focus:border-indigo-500 focus:bg-white rounded-xl text-xs placeholder-slate-400 focus:outline-none transition-all"
          />
          
          {/* Barcode scanner action button */}
          <button
            onClick={() => setShowScanner(true)}
            className="absolute right-1.5 top-1/2 -translate-y-1/2 flex items-center gap-1.5 px-3 py-1 bg-indigo-50 hover:bg-indigo-100 active:bg-indigo-200 text-indigo-700 border border-indigo-100 rounded-lg text-[11px] font-semibold transition-all cursor-pointer"
            title="Scan code using device camera"
          >
            <ScanLine className="w-3.5 h-3.5" />
            <span>Scan Barcode</span>
          </button>
        </div>

        {/* Filters Select boxes */}
        <div className="flex w-full md:w-auto items-center gap-3">
          <select
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
            className="flex-1 md:flex-none px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-600 focus:outline-none focus:border-indigo-500"
          >
            <option value="All">All Categories</option>
            {CATEGORIES.map(category => (
              <option key={category} value={category}>{category}</option>
            ))}
          </select>

          <select
            value={selectedStatus}
            onChange={(e) => setSelectedStatus(e.target.value)}
            className="flex-1 md:flex-none px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-600 focus:outline-none focus:border-indigo-500"
          >
            <option value="All">All Statuses</option>
            <option value="Active">Active</option>
            <option value="Maintenance">Maintenance</option>
            <option value="Broken">Broken</option>
            <option value="Disposed">Disposed</option>
          </select>
        </div>

      </div>

      {/* Main Table view container */}
      <div className="flex-1 bg-white border border-slate-100 rounded-2xl overflow-hidden flex flex-col shadow-xs min-h-0">
        
        <div className="flex-1 overflow-auto">
          <table className="w-full text-left border-collapse">
            <thead className="bg-slate-50 sticky top-0 border-b border-slate-100 z-10 text-[10px] font-bold tracking-wider text-slate-400 uppercase font-mono">
              <tr>
                <th className="px-6 py-3.5">ID</th>
                <th className="px-6 py-3.5">Asset Detail</th>
                <th className="px-6 py-3.5">Category</th>
                <th className="px-6 py-3.5">Barcode / RFID</th>
                <th className="px-6 py-3.5">Location</th>
                <th className="px-6 py-3.5">Qty / Value</th>
                <th className="px-6 py-3.5">Operational Status</th>
                <th className="px-6 py-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-xs">
              {filteredAssets.length > 0 ? (
                filteredAssets.map((asset) => {
                  let statusBg = 'bg-emerald-50 text-emerald-700 border-emerald-100';
                  if (asset.status === 'Maintenance') statusBg = 'bg-amber-50 text-amber-700 border-amber-100';
                  if (asset.status === 'Broken') statusBg = 'bg-rose-50 text-rose-700 border-rose-100';
                  if (asset.status === 'Disposed') statusBg = 'bg-slate-50 text-slate-500 border-slate-200';

                  return (
                    <tr key={asset.id} className="hover:bg-slate-50/50 transition-colors">
                      <td className="px-6 py-4 font-mono font-bold text-slate-700">{asset.id}</td>
                      <td className="px-6 py-4">
                        <div className="flex flex-col">
                          <div className="flex items-center gap-1.5">
                            <span className="font-semibold text-slate-800 text-xs font-sans">{asset.name}</span>
                            <span className={`inline-flex items-center text-[8px] font-bold px-1.5 rounded-full ${
                              asset.assetType === 'Movable' ? 'bg-amber-100 text-amber-800' : 'bg-slate-100 text-slate-700'
                            }`}>
                              {asset.assetType || 'Static'}
                            </span>
                          </div>
                          {asset.latitude !== undefined && asset.longitude !== undefined && (
                            <span className="text-[9px] font-mono text-indigo-500 mt-0.5">
                              GPS Coordinate: {asset.latitude.toFixed(4)}, {asset.longitude.toFixed(4)}
                            </span>
                          )}
                          <span className="text-[10px] text-slate-400 mt-0.5 line-clamp-1 italic">{asset.notes || 'No description added'}</span>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <span className="inline-flex items-center text-[10px] font-medium text-slate-600 bg-slate-100 px-2 py-0.5 rounded-full">
                          {asset.category}
                        </span>
                      </td>
                      <td className="px-6 py-4 font-mono text-[11px] font-medium text-slate-600">
                        {asset.barcode}
                      </td>
                      <td className="px-6 py-4 text-slate-600 font-sans font-medium">{asset.location}</td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex flex-col">
                          <span className="font-bold text-slate-700">{asset.quantity} units</span>
                          <span className="text-[10px] text-slate-400 mt-0.5 font-mono">Value: PKR {(asset.purchasePrice || 0).toLocaleString()}</span>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <span className={`inline-flex items-center text-[10px] px-2 py-0.5 rounded-full font-bold border ${statusBg}`}>
                          {asset.status}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-right">
                        <div className="inline-flex items-center gap-2">
                          <button
                            onClick={() => handleOpenEdit(asset)}
                            className="p-1 px-2.5 text-slate-500 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition-all border border-transparent hover:border-indigo-100 cursor-pointer text-[10px] font-bold flex items-center gap-1"
                          >
                            <Edit2 className="w-3 h-3" />
                            <span>Edit</span>
                          </button>
                          <button
                            onClick={() => handleDeleteTrigger(asset.id, asset.name)}
                            className="p-1 px-2.5 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-all border border-transparent hover:border-red-100 cursor-pointer text-[10px] font-bold flex items-center gap-1"
                          >
                            <Trash2 className="w-3 h-3" />
                            <span>Remove</span>
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              ) : (
                <tr>
                  <td colSpan={8} className="text-center py-10 text-slate-400 font-sans">
                    <div className="flex flex-col items-center justify-center space-y-2">
                      <AlertCircle className="w-7 h-7 text-slate-300" />
                      <p className="text-xs">No assets match your search parameters.</p>
                      <button 
                        onClick={() => { setSearchTerm(''); setSelectedCategory('All'); setSelectedStatus('All'); }}
                        className="text-xs font-semibold text-indigo-600 hover:underline"
                      >
                        Reset search filters
                      </button>
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Counter Summary block in footer */}
        <div className="p-4 bg-slate-50 border-t border-slate-100 flex items-center justify-between font-sans shrink-0">
          <div className="text-[10px] font-mono uppercase tracking-wider text-slate-400 font-bold">
            Listing {filteredAssets.length} of {assets.length} items cataloged
          </div>
          <div className="text-xs font-semibold text-slate-500 font-mono">
            Aggregate book cost: <span className="text-slate-700 font-sans font-bold">PKR {filteredAssets.reduce((sum, a) => sum + ((a.purchasePrice || 0) * (a.quantity || 1)), 0).toLocaleString()}</span>
          </div>
        </div>

      </div>
      </>
      ) : (
        <div className="flex-1 min-h-0 bg-white border border-slate-100 rounded-2xl p-5 shadow-xs flex flex-col">
          <AssetMapLocator assets={assets} />
        </div>
      )}

      {/* Barcode Scanner Modal trigger */}
      {showScanner && (
        <BarcodeScanner
          onClose={() => setShowScanner(false)}
          onScan={(code) => {
            setSearchTerm(code);
            setShowScanner(false);
          }}
          availableBarcodes={assets.map(a => ({ name: a.name, barcode: a.barcode, id: a.id }))}
        />
      )}

      {/* Add / Edit Form Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl w-full max-w-2xl shadow-2xl border border-slate-100 flex flex-col max-h-[90vh] overflow-hidden animate-fade-in font-sans">
            
            <div className="px-6 py-4.5 bg-slate-50 border-b border-slate-100 flex justify-between items-center shrink-0">
              <div className="flex items-center gap-2">
                <div className="p-2 bg-indigo-50 rounded-xl text-indigo-600">
                  <PackageCheck className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-slate-800">
                    {editingAsset ? `Edit Asset File: ${editingAsset.id}` : "Catalog Brand New Asset"}
                  </h3>
                  <p className="text-xs text-slate-400">Specify accounting fields and physical barcodes</p>
                </div>
              </div>
              <button 
                onClick={() => setShowModal(false)}
                className="p-1 text-slate-400 hover:text-slate-600 rounded-lg hover:bg-slate-200 transition-all cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleFormSubmit} className="flex-1 overflow-y-auto p-6 space-y-4">
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                
                {/* Title */}
                <div className="space-y-1 md:col-span-2">
                  <label className="text-xs font-semibold text-slate-500 uppercase">Asset Name</label>
                  <input
                    type="text"
                    required
                    maxLength={100}
                    placeholder="e.g. Cisco PoE Router A-1"
                    value={formName}
                    onChange={(e) => setFormName(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 focus:bg-white border border-slate-200 focus:border-indigo-500 rounded-xl text-xs focus:outline-none transition-all text-slate-700 font-sans"
                  />
                </div>

                {/* Categories selection */}
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-500 uppercase">Category Category</label>
                  <select
                    value={formCategory}
                    onChange={(e) => setFormCategory(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 focus:border-indigo-500 rounded-xl text-xs focus:outline-none text-slate-600 font-sans"
                  >
                    {CATEGORIES.map(category => (
                      <option key={category} value={category}>{category}</option>
                    ))}
                  </select>
                </div>

                {/* Status Selection */}
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-500 uppercase">Operational Status</label>
                  <select
                    value={formStatus}
                    onChange={(e) => setFormStatus(e.target.value as any)}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 focus:border-indigo-500 rounded-xl text-xs focus:outline-none text-slate-600 font-sans"
                  >
                    <option value="Active">Active / healthy</option>
                    <option value="Maintenance">Maintenance required</option>
                    <option value="Broken">Broken down / faulty</option>
                    <option value="Disposed">Disposed / sold out</option>
                  </select>
                </div>

                {/* Barcode number */}
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-500 uppercase">Barcode Value</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. 84729104"
                    value={formBarcode}
                    onChange={(e) => setFormBarcode(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 focus:bg-white border border-slate-200 focus:border-indigo-500 rounded-xl text-xs focus:outline-none font-mono tracking-widest text-slate-700"
                  />
                </div>

                {/* Location */}
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-500 uppercase">Location Registry</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Server Room 1B"
                    value={formLocation}
                    onChange={(e) => setFormLocation(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 focus:bg-white border border-slate-200 focus:border-indigo-500 rounded-xl text-xs focus:outline-none text-slate-700 font-sans"
                  />
                </div>

                {/* Quantity */}
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-500 uppercase">Quantity Stock units</label>
                  <input
                    type="number"
                    required
                    min={1}
                    value={formQuantity}
                    onChange={(e) => setFormQuantity(Number(e.target.value))}
                    className="w-full px-3 py-2 bg-slate-50 focus:bg-white border border-slate-200 focus:border-indigo-500 rounded-xl text-xs focus:outline-none text-slate-700"
                  />
                </div>

                {/* Price */}
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-500 uppercase">Purchase Unit Price (PKR)</label>
                  <input
                    type="number"
                    required
                    min={0}
                    value={formPrice}
                    onChange={(e) => setFormPrice(Number(e.target.value))}
                    className="w-full px-3 py-2 bg-slate-50 focus:bg-white border border-slate-200 focus:border-indigo-500 rounded-xl text-xs focus:outline-none text-slate-700"
                  />
                </div>

                {/* Warranty date */}
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-500 uppercase">Warranty Expiry Date</label>
                  <input
                    type="date"
                    required
                    value={formWarranty}
                    onChange={(e) => setFormWarranty(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 focus:bg-white border border-slate-200 focus:border-indigo-500 rounded-xl text-xs focus:outline-none text-slate-700 font-sans"
                  />
                </div>

                {/* Classification Movable vs Static */}
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-500 uppercase">Asset Classification</label>
                  <select
                    value={formAssetType}
                    onChange={(e) => setFormAssetType(e.target.value as any)}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 focus:border-indigo-500 rounded-xl text-xs focus:outline-none text-slate-600 font-sans"
                  >
                    <option value="Static">Static Asset (Facility, Server, Router)</option>
                    <option value="Movable">Movable Asset (Vehicle, Forklift, Mobile Hub)</option>
                  </select>
                </div>

                {/* Geospatial GPS coordinates */}
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-500 uppercase">Geospatial Latitude (Optional)</label>
                  <input
                    type="number"
                    step="any"
                    placeholder="e.g. 33.6844"
                    value={formLatitude}
                    onChange={(e) => setFormLatitude(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 focus:bg-white border border-slate-200 focus:border-indigo-500 rounded-xl text-xs focus:outline-none text-slate-700 font-sans font-mono"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-500 uppercase">Geospatial Longitude (Optional)</label>
                  <input
                    type="number"
                    step="any"
                    placeholder="e.g. 73.0479"
                    value={formLongitude}
                    onChange={(e) => setFormLongitude(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 focus:bg-white border border-slate-200 focus:border-indigo-500 rounded-xl text-xs focus:outline-none text-slate-700 font-sans font-mono"
                  />
                </div>

                {/* Description and metadata */}
                <div className="space-y-1 md:col-span-2">
                  <label className="text-xs font-semibold text-slate-500 uppercase">Detailed Operational Notes</label>
                  <textarea
                    rows={3}
                    placeholder="Specific remarks on serial numbers, hardware models, cooling settings..."
                    value={formNotes}
                    onChange={(e) => setFormNotes(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 focus:bg-white border border-slate-200 focus:border-indigo-500 rounded-xl text-xs focus:outline-none text-slate-700 font-sans"
                  />
                </div>

              </div>

              {/* Action buttons */}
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
                  className="px-5 py-2 bg-indigo-600 hover:bg-indigo-500 active:bg-indigo-700 text-white rounded-xl text-xs font-semibold cursor-pointer"
                >
                  {editingAsset ? "Commit Corrections" : "Add into Database"}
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
                <h3 className="text-sm font-bold text-slate-900 leading-none">Confirm Asset Disposal</h3>
                <p className="text-[10px] text-slate-500 mt-1">This operational change will sync in real time</p>
              </div>
            </div>
            <p className="text-xs text-slate-600 leading-relaxed">
              Are you absolutely sure you want to delete <strong className="font-semibold text-slate-900">{deleteTarget.name}</strong> (<span className="font-mono text-[11px] text-indigo-600 font-bold">{deleteTarget.id}</span>)?
              This will remove the inventory record and adjust linked operational sheets.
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
                Yes, Delete Row
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
