/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { APIProvider, Map, AdvancedMarker, InfoWindow, Pin, useAdvancedMarkerRef } from '@vis.gl/react-google-maps';
import { Asset } from '../types';
import { AlertCircle, MapPin, Layers, Layout, Compass } from 'lucide-react';

// Retrieve the secure process.env key or VITE fallback safely
const API_KEY =
  process.env.GOOGLE_MAPS_PLATFORM_KEY ||
  (import.meta as any).env?.VITE_GOOGLE_MAPS_PLATFORM_KEY ||
  (globalThis as any).GOOGLE_MAPS_PLATFORM_KEY ||
  '';

const hasValidKey = 
  Boolean(API_KEY) && 
  API_KEY !== 'YOUR_API_KEY' && 
  API_KEY.trim() !== '' && 
  API_KEY.trim().startsWith('AIzaSy');

interface AssetMapLocatorProps {
  assets: Asset[];
}

function MarkerWithInfoWindow({ asset }: { asset: Asset; key?: string }) {
  const [markerRef, marker] = useAdvancedMarkerRef();
  const [open, setOpen] = useState(false);

  if (asset.latitude === undefined || asset.longitude === undefined) return null;
  const position = { lat: asset.latitude, lng: asset.longitude };

  let pinColor = '#10b981'; // Active
  if (asset.status === 'Maintenance') pinColor = '#f59e0b';
  if (asset.status === 'Broken') pinColor = '#f43f5e';
  if (asset.status === 'Disposed') pinColor = '#64748b';

  return (
    <>
      <AdvancedMarker
        ref={markerRef}
        position={position}
        onClick={() => setOpen(true)}
      >
        <Pin background={pinColor} glyphColor="#fff" />
      </AdvancedMarker>
      {open && (
        <InfoWindow anchor={marker} onCloseClick={() => setOpen(false)}>
          <div className="p-2.5 max-w-sm font-sans space-y-1.5 leading-tight text-slate-800">
            <div className="flex items-center gap-1.5">
              <span className="font-mono text-[10px] font-bold text-indigo-600 bg-indigo-50 px-1.5 py-0.5 rounded-lg">{asset.id}</span>
              <span className={`text-[9px] font-semibold px-2 py-0.5 rounded-full ${
                asset.assetType === 'Movable' ? 'bg-amber-100 text-amber-800' : 'bg-slate-100 text-slate-700'
              }`}>{asset.assetType}</span>
            </div>
            <h4 className="font-bold text-xs text-slate-950 mt-1">{asset.name}</h4>
            <div className="text-[11px] text-slate-500">
              <span className="font-semibold text-slate-700">Location:</span> {asset.location}
            </div>
            <div className="text-[11px] text-slate-500">
              <span className="font-semibold text-slate-700">Category:</span> {asset.category}
            </div>
            <div className="text-[11px] text-slate-500">
              <span className="font-semibold text-slate-700">Status:</span>{' '}
              <span className={`font-semibold ${
                asset.status === 'Active' ? 'text-emerald-600' :
                asset.status === 'Maintenance' ? 'text-amber-500' :
                asset.status === 'Broken' ? 'text-rose-500' : 'text-slate-400'
              }`}>{asset.status}</span>
            </div>
          </div>
        </InfoWindow>
      )}
    </>
  );
}

export default function AssetMapLocator({ assets }: AssetMapLocatorProps) {
  const assetsWithCoords = assets.filter(a => a.latitude !== undefined && a.longitude !== undefined);

  // default center on Pakistan (average latitude and longitude coordinates)
  const defaultCenter = { lat: 30.3753, lng: 69.3451 };
  const hasAssetsMap = assetsWithCoords.length > 0;

  // Zoom center calculation - focusing on the first asset if present or the default center
  const mapCenter = hasAssetsMap && assetsWithCoords[0].latitude !== undefined && assetsWithCoords[0].longitude !== undefined
    ? { lat: assetsWithCoords[0].latitude, lng: assetsWithCoords[0].longitude }
    : defaultCenter;

  if (!hasValidKey) {
    return (
      <div className="w-full bg-slate-900 border border-slate-800 rounded-2xl p-8 flex flex-col items-center justify-center min-h-[480px] font-sans text-white text-center shadow-lg relative overflow-hidden">
        <div className="absolute top-1/4 left-1/4 w-72 h-72 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute bottom-1/4 right-1/4 w-72 h-72 bg-amber-500/5 rounded-full blur-3xl pointer-events-none" />
        
        <div className="w-16 h-16 bg-slate-800 border border-slate-700 rounded-2xl flex items-center justify-center p-4 shadow-xl text-amber-400 mb-6 z-10 animate-pulse">
          <Compass className="w-7 h-7" />
        </div>

        <div className="max-w-md space-y-4 z-10">
          <h3 className="text-lg font-bold tracking-tight text-white font-sans">Google Maps API Key Configuration Required</h3>
          <p className="text-xs text-slate-400 leading-relaxed font-sans">
            To unlock the real-time satellite tracking visualization, locate or generate an authorized Maps keyset inside Google Cloud Console and save it into your workspace.
          </p>
          
          <div className="bg-slate-950/50 border border-slate-850 p-4.5 rounded-xl text-left text-xs text-slate-300 space-y-2 font-sans select-text">
            <p className="font-bold text-amber-400">Setup Instructions:</p>
            <ol className="list-decimal pl-4 space-y-1 font-sans text-slate-300 leading-relaxed">
              <li>Get an API key: <a href="https://console.cloud.google.com/google/maps-apis/start?utm_campaign=gmp-code-assist-ais" target="_blank" rel="noopener noreferrer" className="text-indigo-400 hover:underline">Get key link</a></li>
              <li>When the <strong>"Enter your environment variable to continue"</strong> dialog opens in the workspace, paste your credential values.</li>
              <li>Alternatively: Click <strong>Settings</strong> (⚙️ gear icon, top-right panel) → <strong>Secrets</strong> → add <code>GOOGLE_MAPS_PLATFORM_KEY</code> as key.</li>
            </ol>
          </div>

          <div className="text-[11px] font-mono text-slate-500">
            Note: Applet compiles and hot-reloads instantly upon entering the secret string safely.
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full h-full flex flex-col space-y-4 font-sans">
      
      {/* Informative strip */}
      <div className="bg-indigo-50 border border-indigo-100 p-4 rounded-xl flex items-center justify-between shrink-0">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-indigo-600 text-white rounded-xl">
            <MapPin className="w-4 h-4" />
          </div>
          <div>
            <h4 className="text-xs font-semibold text-slate-800">Geospatial Satellite Fleet Tracking</h4>
            <p className="text-[10px] text-slate-500">Currently mapping {assetsWithCoords.length} assets with valid coordinates</p>
          </div>
        </div>
        <div className="text-[10px] uppercase font-bold tracking-wider text-indigo-700 bg-indigo-100 px-2.5 py-1 rounded-lg font-mono">
          Interactive Map Live
        </div>
      </div>

      {/* Actual Map frame */}
      <div className="flex-1 min-h-[420px] rounded-2xl overflow-hidden border border-slate-100 shadow-inner relative bg-slate-50">
        <APIProvider apiKey={API_KEY} version="weekly">
          <Map
            defaultCenter={mapCenter}
            defaultZoom={6}
            mapId="DEMO_MAP_ID"
            internalUsageAttributionIds={['gmp_mcp_codeassist_v1_aistudio']}
            style={{ width: '100%', height: '100%' }}
          >
            {assetsWithCoords.map((asset) => (
              <MarkerWithInfoWindow key={asset.id} asset={asset} />
            ))}
          </Map>
        </APIProvider>

        {!hasAssetsMap && (
          <div className="absolute inset-0 bg-slate-900/10 backdrop-blur-xs flex items-center justify-center p-4">
            <div className="bg-white/95 border border-slate-200 p-5 rounded-2xl shadow-xl max-w-sm text-center space-y-2.5">
              <AlertCircle className="w-6 h-6 text-indigo-600 mx-auto animate-bounce" />
              <h5 className="font-bold text-xs text-slate-800">No Geospatial Data Found</h5>
              <p className="text-[11px] text-slate-500 leading-normal">
                None of your registered assets currently have GPS coordinates saved. Edit an asset record inside the Catalog list view to supply a valid latitude and longitude.
              </p>
            </div>
          </div>
        )}
      </div>

    </div>
  );
}
