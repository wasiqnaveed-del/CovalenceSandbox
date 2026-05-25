/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useRef, useState, useEffect } from 'react';
import { Camera, X, Check, Keyboard, Sparkles } from 'lucide-react';

interface BarcodeScannerProps {
  onScan: (barcode: string) => void;
  onClose: () => void;
  availableBarcodes?: Array<{ name: string; barcode: string; id: string }>;
}

export default function BarcodeScanner({ onScan, onClose, availableBarcodes = [] }: BarcodeScannerProps) {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const [hasPermission, setHasPermission] = useState<boolean | null>(null);
  const [manualCode, setManualCode] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [isSuccess, setIsSuccess] = useState(false);
  const [detectedValue, setDetectedValue] = useState('');

  // Start back-facing camera
  const startCamera = async () => {
    try {
      setErrorMsg('');
      if (streamRef.current) {
        streamRef.current.getTracks().forEach(track => track.stop());
      }

      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'environment', width: { ideal: 640 }, height: { ideal: 480 } }
      });
      
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
      }
      setHasPermission(true);
    } catch (err: any) {
      console.warn("Camera block or unsupported:", err);
      setHasPermission(false);
      setErrorMsg("Camera access not available. Please use Simulated Barcode buttons or type manually below.");
    }
  };

  useEffect(() => {
    startCamera();
    return () => {
      if (streamRef.current) {
        streamRef.current.getTracks().forEach(track => track.stop());
      }
    };
  }, []);

  const triggerScanValue = (val: string) => {
    setDetectedValue(val);
    setIsSuccess(true);
    
    // Play light electronic beep audio frequency using browser AudioContext
    try {
      const audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)();
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(1200, audioCtx.currentTime); // high pleasant pitch
      gain.gain.setValueAtTime(0.08, audioCtx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 0.15);
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.start();
      osc.stop(audioCtx.currentTime + 0.15);
    } catch (e) {
      // Audio context may be blocked by user gesture
    }

    setTimeout(() => {
      onScan(val);
    }, 1200);
  };

  const handleManualSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (manualCode.trim()) {
      triggerScanValue(manualCode.trim());
    }
  };

  return (
    <div className="fixed inset-0 bg-slate-900/80 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl w-full max-w-lg shadow-2xl border border-slate-100 overflow-hidden flex flex-col max-h-[90vh]">
        
        {/* Header */}
        <div className="flex justify-between items-center px-6 py-4 border-b border-slate-100 bg-slate-50">
          <div>
            <h3 className="text-base font-semibold text-slate-800 flex items-center gap-2">
              <Camera className="w-5 h-5 text-indigo-600 animate-pulse" />
              Real-time Barcode Scanner
            </h3>
            <p className="text-xs text-slate-500">Scan physical barcodes or select tests below</p>
          </div>
          <button 
            onClick={onClose} 
            className="p-1 px-2 text-slate-400 hover:text-slate-600 rounded-lg hover:bg-slate-200 transition-all"
            id="close-scanner-btn"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Viewfinder block */}
        <div className="relative aspect-video bg-black flex items-center justify-center overflow-hidden">
          {hasPermission && !isSuccess ? (
            <>
              <video 
                ref={videoRef} 
                autoPlay 
                playsInline 
                muted 
                className="w-full h-full object-cover"
              />
              {/* Holographic Laser lines */}
              <div className="absolute inset-x-8 top-[48%] h-0.5 bg-red-500 shadow-[0_0_12px_#ef4444] animate-bounce" />
              {/* Scan Targets Corners */}
              <div className="absolute inset-12 border-2 border-dashed border-white/60 rounded-lg pointer-events-none" />
              <div className="absolute bottom-2 left-1/2 -translate-x-1/2 bg-slate-950/70 text-white text-[10px] uppercase tracking-wider font-mono px-2 py-0.5 rounded-full pointer-events-none">
                Scan Target Active
              </div>
            </>
          ) : isSuccess ? (
            /* Success Scan Indicator */
            <div className="absolute inset-0 bg-emerald-950/90 flex flex-col items-center justify-center text-emerald-400 animate-fade-in p-6 text-center">
              <div className="w-16 h-16 bg-emerald-500/20 rounded-full flex items-center justify-center border-2 border-emerald-400 mb-4 animate-bounce">
                <Check className="w-8 h-8 font-bold" />
              </div>
              <p className="font-mono text-xs uppercase tracking-widest text-emerald-500">Barcode Identified</p>
              <h4 className="text-2xl font-bold mt-1 text-white font-mono">{detectedValue}</h4>
              <p className="text-emerald-400 text-xs mt-2 font-mono">Redirecting and mapping spreadsheet...</p>
            </div>
          ) : (
            /* Failed Camera Panel */
            <div className="flex flex-col items-center justify-center text-center p-6 text-slate-400">
              <Camera className="w-12 h-12 text-slate-600 mb-2 stroke-[1.5]" />
              <p className="text-xs px-6 font-medium leading-relaxed">
                {errorMsg || "Connecting to camera interface..."}
              </p>
            </div>
          )}
        </div>

        {/* Action Panel and Simulations */}
        <div className="p-6 overflow-y-auto space-y-4">
          
          {/* Quick Simulation Row */}
          {availableBarcodes.length > 0 && (
            <div>
              <label className="text-xs font-semibold uppercase tracking-wider text-slate-400 flex items-center gap-1.5 mb-2">
                <Sparkles className="w-3.5 h-3.5 text-indigo-500" />
                Simulated Laser Triggers (Convenience Testing)
              </label>
              <div className="grid grid-cols-2 gap-2 max-h-36 overflow-y-auto pr-1">
                {availableBarcodes.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => triggerScanValue(item.barcode)}
                    className="flex flex-col items-left text-left p-2.5 bg-indigo-50/50 hover:bg-indigo-100/70 active:bg-indigo-200 border border-indigo-100 rounded-xl transition-all group"
                  >
                    <span className="text-xs font-medium text-slate-800 group-hover:text-indigo-900 line-clamp-1">{item.name}</span>
                    <span className="text-[10px] font-mono text-indigo-600 font-bold mt-0.5 tracking-wider">{item.barcode} ({item.id})</span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Manual input override */}
          <form onSubmit={handleManualSubmit} className="border-t border-slate-100 pt-4">
            <label className="text-xs font-semibold uppercase tracking-wider text-slate-400 flex items-center gap-1.5 mb-2">
              <Keyboard className="w-3.5 h-3.5" />
              Manual Barcode Keypad Entry
            </label>
            <div className="flex gap-2">
              <input
                type="text"
                placeholder="Type numeric barcode, e.g. 84729104"
                value={manualCode}
                onChange={(e) => setManualCode(e.target.value)}
                className="flex-1 px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm placeholder-slate-400 focus:outline-none focus:border-indigo-500 focus:bg-white tracking-widest font-mono text-slate-700"
              />
              <button
                type="submit"
                className="px-4 py-2 bg-slate-800 hover:bg-slate-900 text-white rounded-xl text-xs font-medium transition-all"
              >
                Submit Code
              </button>
            </div>
          </form>

        </div>

      </div>
    </div>
  );
}
