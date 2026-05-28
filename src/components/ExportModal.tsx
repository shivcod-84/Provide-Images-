/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Download, X, Check, Eye } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface ExportModalProps {
  isOpen: boolean;
  onClose: () => void;
  onDownload: (format: string, quality: number, scale: number) => void;
  originalFileName?: string;
}

export default function ExportModal({
  isOpen,
  onClose,
  onDownload,
  originalFileName = 'edited_photo',
}: ExportModalProps) {
  const [format, setFormat] = useState<string>('image/jpeg');
  const [quality, setQuality] = useState<number>(90);
  const [scale, setScale] = useState<number>(1);
  const [isDownloading, setIsDownloading] = useState<boolean>(false);

  if (!isOpen) return null;

  const handleApplyExport = async () => {
    setIsDownloading(true);
    // Simulate slight loading state for file generation
    setTimeout(() => {
      onDownload(format, quality / 100, scale);
      setIsDownloading(false);
      onClose();
    }, 800);
  };

  const getCleanedFileName = () => {
    const defaultBase = originalFileName.replace(/\.[^/.]+$/, "");
    const ext = format === 'image/png' ? 'png' : format === 'image/webp' ? 'webp' : 'jpg';
    return `${defaultBase}_studio.${ext}`;
  };

  return (
    <AnimatePresence>
      <div id="export-modal-overlay" className="fixed inset-0 z-50 flex items-center justify-center p-4">
        {/* Backdrop */}
        <motion.div
          id="export-modal-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="absolute inset-0 bg-black/80 backdrop-blur-sm"
        />

        {/* Modal Window */}
        <motion.div
          id="export-modal-content"
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.95 }}
          transition={{ duration: 0.2 }}
          className="bg-zinc-950 border border-zinc-800 rounded-2xl max-w-md w-full relative overflow-hidden shadow-2xl z-10 p-6"
        >
          {/* Header */}
          <div className="flex items-center justify-between mb-5 border-b border-zinc-900 pb-4">
            <div>
              <h2 className="text-zinc-100 font-semibold text-lg">Export Properties</h2>
              <p className="text-zinc-500 font-mono text-[10px] uppercase tracking-wider">Render Production Ready Assets</p>
            </div>
            <button
              id="export-close-btn"
              onClick={onClose}
              className="p-1.5 rounded-lg bg-zinc-905 hover:bg-zinc-800 text-zinc-400 hover:text-zinc-200 transition-all"
            >
              <X size={16} />
            </button>
          </div>

          <div className="space-y-4">
            {/* Format choice */}
            <div className="flex flex-col gap-1.5">
              <label className="text-zinc-400 font-medium text-xs">File Encoding Format</label>
              <div className="grid grid-cols-3 gap-2">
                {[
                  { id: 'image/jpeg', name: 'JPEG', desc: 'Standard/Web' },
                  { id: 'image/png', name: 'PNG', desc: 'Lossless' },
                  { id: 'image/webp', name: 'WebP', desc: 'Next-Gen' },
                ].map((item) => (
                  <button
                    id={`export-format-${item.id}`}
                    key={item.id}
                    onClick={() => setFormat(item.id)}
                    className={`flex flex-col items-center p-3 rounded-xl border text-center transition-all ${
                      format === item.id
                        ? 'bg-emerald-950/40 border-emerald-500/80 text-emerald-300'
                        : 'bg-zinc-900/40 border-zinc-850 hover:bg-zinc-900 text-zinc-400'
                    }`}
                  >
                    <span className="font-semibold text-xs text-zinc-200">{item.name}</span>
                    <span className="text-[9px] text-zinc-500 font-mono mt-0.5">{item.desc}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Quality bounds slider (not applicable to PNG lossless) */}
            {format !== 'image/png' && (
              <div className="flex flex-col gap-1.5 mt-2">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-zinc-400 font-medium">Image Compression Quality</span>
                  <span className="text-zinc-300 font-mono font-medium">{quality}%</span>
                </div>
                <input
                  id="export-quality-slider"
                  type="range"
                  min="20"
                  max="100"
                  value={quality}
                  onChange={(e) => setQuality(Number(e.target.value))}
                  className="w-full h-1 bg-zinc-850 rounded-lg appearance-none cursor-ew-resize accent-emerald-500"
                />
                <p className="text-[10px] text-zinc-500">
                  {quality >= 90 ? 'Maximum Quality: Large file size' : quality >= 70 ? 'Balanced Optimization' : 'Low File Size: Noticeable artifacts'}
                </p>
              </div>
            )}

            {/* Down/Up scale output */}
            <div className="flex flex-col gap-1.5 mt-2">
              <label className="text-zinc-400 font-medium text-xs">Resolution Export multiplier</label>
              <div className="grid grid-cols-3 gap-2">
                {[
                  { value: 1, label: '1x', desc: 'Default screen' },
                  { value: 1.5, label: '1.5x', desc: 'Retina mid' },
                  { value: 2, label: '2x', desc: 'Retina High' },
                ].map((item) => (
                  <button
                    id={`export-scale-${item.value}`}
                    key={item.value}
                    onClick={() => setScale(item.value)}
                    className={`flex flex-col items-center p-3 rounded-xl border text-center transition-all ${
                      scale === item.value
                        ? 'bg-emerald-950/40 border-emerald-500/80 text-emerald-300'
                        : 'bg-zinc-900/40 border-zinc-850 hover:bg-zinc-900 text-zinc-400'
                    }`}
                  >
                    <span className="font-semibold text-xs text-zinc-200">{item.label}</span>
                    <span className="text-[9px] text-zinc-500 font-mono mt-0.5">{item.desc}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Target Export Name Panel */}
            <div className="bg-zinc-900/40 border border-zinc-850 p-3 rounded-xl mt-4">
              <div className="flex flex-col">
                <span className="text-[10px] font-mono font-bold text-zinc-500 uppercase tracking-widest">Output Filename</span>
                <span className="text-xs font-mono text-zinc-300 truncate mt-1">{getCleanedFileName()}</span>
              </div>
            </div>
          </div>

          <div className="mt-6 flex items-center justify-end gap-3 pt-4 border-t border-zinc-900">
            <button
              id="export-modal-cancel"
              onClick={onClose}
              className="px-4 py-2 text-zinc-400 hover:text-zinc-200 text-xs font-medium transition-colors"
            >
              Cancel
            </button>
            <button
              id="export-modal-confirm"
              onClick={handleApplyExport}
              disabled={isDownloading}
              className="flex items-center gap-2 bg-emerald-500 hover:bg-emerald-400 text-black px-4 py-2.5 rounded-lg text-xs font-bold transition-all shadow-md active:scale-95 disabled:opacity-50"
            >
              {isDownloading ? (
                <>
                  <div className="w-3 h-3 border-2 border-black border-t-transparent rounded-full animate-spin" />
                  <span>Generating file...</span>
                </>
              ) : (
                <>
                  <Download size={14} />
                  <span>Process & Download</span>
                </>
              )}
            </button>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
