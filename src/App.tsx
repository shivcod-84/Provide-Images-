/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Image as ImageIcon,
  RotateCw,
  Undo2,
  Redo2,
  Check,
  ChevronRight,
  Eye,
  Sliders,
  Sparkles,
  Download,
  Trash2,
  Upload,
  SlidersHorizontal,
  Info
} from 'lucide-react';

import { Adjustments, TransformState, EditorTab, EditorHistory } from './types';
import {
  DEFAULT_ADJUSTMENTS,
  DEFAULT_TRANSFORM,
  getCSSFilterString,
  SampleImage
} from './data';

import ImageDropzone from './components/ImageDropzone';
import CompareSlider from './components/CompareSlider';
import Toolbar from './components/Toolbar';
import ExportModal from './components/ExportModal';

export default function App() {
  // Core Image State
  const [imageSrc, setImageSrc] = useState<string | null>(null);
  const [originalFileName, setOriginalFileName] = useState<string>('edited_photo');
  const [metaInfo, setMetaInfo] = useState<{ width: number; height: number; size: string } | null>(null);

  // Editing state variables
  const [adjustments, setAdjustments] = useState<Adjustments>(DEFAULT_ADJUSTMENTS);
  const [transform, setTransform] = useState<TransformState>(DEFAULT_TRANSFORM);
  const [activeFilterId, setActiveFilterId] = useState<string>('original');
  const [activeTab, setActiveTab] = useState<EditorTab>('filters');

  // History state stack representing Undo / Redo capabilities
  const [undoStack, setUndoStack] = useState<EditorHistory[]>([]);
  const [redoStack, setRedoStack] = useState<EditorHistory[]>([]);

  // Modals / Status Flags
  const [isExportOpen, setIsExportOpen] = useState<boolean>(false);
  const [quickTipsOpen, setQuickTipsOpen] = useState<boolean>(true);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Hidden references for off-screen canvas rendering
  const canvasRef = useRef<HTMLCanvasElement>(null);

  // Trigger brief floating notifications
  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage(null);
    }, 2500);
  };

  // Helper snapshot logger for undo/redo captures
  const pushHistorySnapshot = (
    adj: Adjustments,
    trans: TransformState,
    filterId: string
  ) => {
    const freshSnapshot: EditorHistory = {
      adjustments: { ...adj },
      transform: { ...trans },
      activeFilterId: filterId,
    };
    setUndoStack((prev) => [...prev, freshSnapshot]);
    setRedoStack([]); // Clear redo chain on new user action
  };

  // Run history snapshots on updates
  const handleUndo = () => {
    if (undoStack.length === 0) return;
    const previous = undoStack[undoStack.length - 1];
    const currentSnapshot: EditorHistory = {
      adjustments: { ...adjustments },
      transform: { ...transform },
      activeFilterId: activeFilterId,
    };

    setRedoStack((prev) => [...prev, currentSnapshot]);
    setAdjustments(previous.adjustments);
    setTransform(previous.transform);
    setActiveFilterId(previous.activeFilterId);
    setUndoStack((prev) => prev.slice(0, -1));
    showToast('Undo applied');
  };

  const handleRedo = () => {
    if (redoStack.length === 0) return;
    const next = redoStack[redoStack.length - 1];
    const currentSnapshot: EditorHistory = {
      adjustments: { ...adjustments },
      transform: { ...transform },
      activeFilterId: activeFilterId,
    };

    setUndoStack((prev) => [...prev, currentSnapshot]);
    setAdjustments(next.adjustments);
    setTransform(next.transform);
    setActiveFilterId(next.activeFilterId);
    setRedoStack((prev) => prev.slice(0, -1));
    showToast('Redo applied');
  };

  // Listen to adjustment sliders changes and commit checkpoints intelligently
  // We use keyup-style capture conceptually by storing snapshots on tabs/major shifts, or we commit debounce snapshots
  const prevAdjRef = useRef<Adjustments>(DEFAULT_ADJUSTMENTS);
  const prevTransRef = useRef<TransformState>(DEFAULT_TRANSFORM);
  const prevFilterIdRef = useRef<string>('original');

  // Create a tracking mechanism for state snapshots
  useEffect(() => {
    const isAdjDiff = JSON.stringify(adjustments) !== JSON.stringify(prevAdjRef.current);
    const isTransDiff = JSON.stringify(transform) !== JSON.stringify(prevTransRef.current);
    const isFilterDiff = activeFilterId !== prevFilterIdRef.current;

    if (isAdjDiff || isTransDiff || isFilterDiff) {
      // Avoid writing spam snapshots; compile state and push snapshot
      pushHistorySnapshot(
        prevAdjRef.current,
        prevTransRef.current,
        prevFilterIdRef.current
      );
      // Keep trackers in sync
      prevAdjRef.current = { ...adjustments };
      prevTransRef.current = { ...transform };
      prevFilterIdRef.current = activeFilterId;
    }
  }, [adjustments, transform, activeFilterId]);

  // Loading user input streams
  const handleImageLoaded = (fileOrUrl: File | string) => {
    if (typeof fileOrUrl === 'string') {
      // Loading predefined source samples
      setImageSrc(fileOrUrl);
      setOriginalFileName('sample_image');
      setUndoStack([]);
      setRedoStack([]);
      setAdjustments(DEFAULT_ADJUSTMENTS);
      setTransform(DEFAULT_TRANSFORM);
      setActiveFilterId('original');

      // Setup mock metadata values for sample images
      setMetaInfo({
        width: 1200,
        height: 900,
        size: '1.2 MB'
      });
      showToast('Loaded sample scene');
    } else {
      // Loading uploaded file
      const reader = new FileReader();
      reader.onload = (e) => {
        if (e.target?.result && typeof e.target.result === 'string') {
          setImageSrc(e.target.result);
          setOriginalFileName(fileOrUrl.name);
          setUndoStack([]);
          setRedoStack([]);
          setAdjustments(DEFAULT_ADJUSTMENTS);
          setTransform(DEFAULT_TRANSFORM);
          setActiveFilterId('original');

          // Read actual base aspects
          const img = new Image();
          img.onload = () => {
            setMetaInfo({
              width: img.naturalWidth,
              height: img.naturalHeight,
              size: (fileOrUrl.size / (1024 * 1024)).toFixed(2) + ' MB'
            });
          };
          img.src = e.target.result;
          showToast('Photo loaded successfully');
        }
      };
      reader.readAsDataURL(fileOrUrl);
    }
  };

  const handleResetAll = () => {
    setAdjustments(DEFAULT_ADJUSTMENTS);
    setTransform(DEFAULT_TRANSFORM);
    setActiveFilterId('original');
    showToast('Reset all sliders');
  };

  const handleUnloadImage = () => {
    setImageSrc(null);
    setMetaInfo(null);
    setUndoStack([]);
    setRedoStack([]);
    setAdjustments(DEFAULT_ADJUSTMENTS);
    setTransform(DEFAULT_TRANSFORM);
    setActiveFilterId('original');
  };

  // Compares dimensions and outputs calculated crop preset aspect bounds
  const getTransformMatrixStyles = (): React.CSSProperties => {
    const transforms: string[] = [];

    // Direction flip transforms
    if (transform.flipH) transforms.push('scaleX(-1)');
    if (transform.flipV) transforms.push('scaleY(-1)');

    // 90/180/270 rotate degrees
    if (transform.rotate !== 0) transforms.push(`rotate(${transform.rotate}deg)`);

    // Sizing aspects guides overlay (bounds ratio rendering aspect values)
    const aspectStyle: React.CSSProperties = {};
    if (transform.cropPreset === '1:1') aspectStyle.aspectRatio = '1 / 1';
    else if (transform.cropPreset === '4:3') aspectStyle.aspectRatio = '4 / 3';
    else if (transform.cropPreset === '16:9') aspectStyle.aspectRatio = '16 / 9';
    else if (transform.cropPreset === '9:16') aspectStyle.aspectRatio = '9 / 16';

    return {
      transform: transforms.join(' '),
      ...aspectStyle,
    };
  };

  // Dynamic canvas production download generator
  const downloadProcessedAsset = (format: string, quality: number, scale: number) => {
    if (!imageSrc) return;

    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => {
      const canvas = canvasRef.current;
      if (!canvas) return;

      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      // Calculate source landscape/portrait rotations
      const is90or270 = transform.rotate === 90 || transform.rotate === 270;
      let rawW = img.naturalWidth;
      let rawH = img.naturalHeight;

      let targetW = is90or270 ? rawH : rawW;
      let targetH = is90or270 ? rawW : rawH;

      // Handle custom crop boundary previews in rendering
      if (transform.cropPreset !== 'free') {
        const parts = transform.cropPreset.split(':');
        const aspectW = Number(parts[0]);
        const aspectH = Number(parts[1]);
        const aspectTarget = aspectW / aspectH;
        const currentAspect = targetW / targetH;

        if (currentAspect > aspectTarget) {
          // Crop horizontal
          targetW = targetH * aspectTarget;
        } else {
          // Crop vertical
          targetH = targetW / aspectTarget;
        }
      }

      // Apply resolution multiplier scale factor
      canvas.width = targetW * scale;
      canvas.height = targetH * scale;

      // Translate context to center for rotations.
      ctx.translate(canvas.width / 2, canvas.height / 2);

      // Apply mirrors
      const scaleX = transform.flipH ? -1 : 1;
      const scaleY = transform.flipV ? -1 : 1;
      ctx.scale(scaleX, scaleY);

      // Apply rotation angles
      if (transform.rotate !== 0) {
        ctx.rotate((transform.rotate * Math.PI) / 180);
      }

      // WebGL/HTML5 native Canvas custom composite filtration layers:
      // CSS equivalence parameters mapped to Canvas Context parameters
      const filterString = [
        `brightness(${adjustments.brightness}%)`,
        `contrast(${adjustments.contrast}%)`,
        `saturate(${adjustments.saturation}%)`,
        `hue-rotate(${adjustments.hueShift}deg)`,
        `blur(${adjustments.blur * scale}px)`,
        `sepia(${adjustments.sepia}%)`,
        `grayscale(${adjustments.grayscale}%)`
      ].join(' ');

      ctx.filter = filterString;

      // Render image centered on the canvas context translation
      const drawWidth = rawW * scale;
      const drawHeight = rawH * scale;
      ctx.drawImage(img, -drawWidth / 2, -drawHeight / 2, drawWidth, drawHeight);

      // Disable filtration context for ambient layers
      ctx.filter = 'none';

      // 1. Draw Temperature Tonal Overlays if exists
      if (adjustments.temperature !== 0) {
        ctx.save();
        ctx.globalCompositeOperation = 'color-burn';
        const color = adjustments.temperature > 0 ? 'rgba(245, 158, 11, 0.15)' : 'rgba(59, 130, 246, 0.15)';
        ctx.fillStyle = color;
        ctx.globalAlpha = Math.abs(adjustments.temperature) / 100;
        ctx.fillRect(-canvas.width / 2, -canvas.height / 2, canvas.width, canvas.height);
        ctx.restore();
      }

      // 2. Draw Vignette Frame Overlay
      if (adjustments.vignette > 0) {
        ctx.save();
        const grad = ctx.createRadialGradient(0, 0, 0, 0, 0, Math.max(canvas.width, canvas.height) / 1.4);
        grad.addColorStop(0, 'rgba(0,0,0,0)');
        grad.addColorStop(1 - (adjustments.vignette * 0.007), 'rgba(0,0,0,0)');
        grad.addColorStop(1, `rgba(0,0,0,${adjustments.vignette * 0.008})`);
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(0, 0, Math.max(canvas.width, canvas.height), 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      // Final trigger file generation and download triggering
      const cleanedFileName = originalFileName.replace(/\.[^/.]+$/, "");
      const extension = format === 'image/png' ? 'png' : format === 'image/webp' ? 'webp' : 'jpg';
      const outputName = `${cleanedFileName}_studio.${extension}`;

      try {
        const dataUrl = canvas.toDataURL(format, quality);
        const link = document.createElement('a');
        link.download = outputName;
        link.href = dataUrl;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        showToast(`Asset downloaded: ${outputName}`);
      } catch (err) {
        console.error('Error rendering high resolution output', err);
        showToast('Export failed. Trying standard quality bounds.');
      }
    };
    img.src = imageSrc;
  };

  return (
    <div id="app-root-container" className="min-h-screen bg-zinc-950 text-zinc-100 flex flex-col font-sans antialiased text-sm">
      {/* Off-screen Canvas for processing */}
      <canvas ref={canvasRef} className="hidden" />

      {/* Floating Alerts Container */}
      <AnimatePresence>
        {toastMessage && (
          <motion.div
            id="toast-notification-banner"
            initial={{ opacity: 0, y: 30, x: '-50%' }}
            animate={{ opacity: 1, y: 0, x: '-50%' }}
            exit={{ opacity: 0, y: 15, x: '-50%' }}
            className="fixed bottom-6 left-1/2 -translate-x-1/2 bg-zinc-900 border border-zinc-700/80 px-4 py-2.5 rounded-full shadow-2xl z-50 text-xs font-semibold text-zinc-100 flex items-center gap-2"
          >
            <div className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            <span>{toastMessage}</span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Header Panel */}
      <header id="primary-app-header" className="h-16 shrink-0 border-b border-zinc-900/60 bg-zinc-950/90 flex items-center justify-between px-6 z-10 sticky top-0 backdrop-blur-md">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-emerald-500 flex items-center justify-center text-zinc-950 shadow-md">
            <Sliders size={18} className="stroke-[2.5]" />
          </div>
          <div>
            <h1 className="font-semibold text-zinc-100 tracking-tight text-md">Image Editor</h1>
            <p className="text-[10px] font-mono text-zinc-500 uppercase tracking-wider">Aesthetic Creative Studio</p>
          </div>
        </div>

        {/* Global Toolbar controls if image is present */}
        {imageSrc && (
          <div className="flex items-center gap-2">
            {/* Undo Stack Handler */}
            <button
              id="header-undo-btn"
              onClick={handleUndo}
              disabled={undoStack.length === 0}
              className={`p-2 rounded-lg bg-zinc-900 border border-zinc-800 transition-all ${
                undoStack.length === 0
                  ? 'text-zinc-600 opacity-40 cursor-not-allowed'
                  : 'text-zinc-300 hover:bg-zinc-805 hover:text-white hover:border-zinc-700'
              }`}
              title="Undo Checkpoint"
            >
              <Undo2 size={14} />
            </button>

            {/* Redo Stack Handler */}
            <button
              id="header-redo-btn"
              onClick={handleRedo}
              disabled={redoStack.length === 0}
              className={`p-2 rounded-lg bg-zinc-900 border border-zinc-800 transition-all ${
                redoStack.length === 0
                  ? 'text-zinc-600 opacity-40 cursor-not-allowed'
                  : 'text-zinc-300 hover:bg-zinc-805 hover:text-white hover:border-zinc-700'
              }`}
              title="Redo Checkpoint"
            >
              <Redo2 size={14} />
            </button>

            {/* Divide spacing line */}
            <div className="h-5 w-px bg-zinc-800 mx-1" />

            {/* Clear Loaded Photo btn */}
            <button
              id="header-unload-btn"
              onClick={handleUnloadImage}
              className="p-2 rounded-lg bg-zinc-900 border border-zinc-805 hover:bg-rose-950/20 text-zinc-400 hover:text-rose-400 hover:border-rose-900/30 transition-all"
              title="Remove Current Photo"
            >
              <Trash2 size={14} />
            </button>

            {/* Trigger Export Config Panel */}
            <button
              id="header-export-btn"
              onClick={() => setIsExportOpen(true)}
              className="flex items-center gap-1.5 bg-emerald-500 hover:bg-emerald-400 text-black px-4.5 py-2.0 rounded-lg text-xs font-bold transition-all shadow-md active:scale-95"
            >
              <Download size={13} className="shrink-0" />
              <span className="hidden sm:inline">Export Asset</span>
            </button>
          </div>
        )}
      </header>

      {/* Main Container Area */}
      <main id="main-editor-layout" className="flex-1 flex flex-col md:flex-row overflow-hidden relative">
        {/* Workspace Canvas / Center Image Preview Side */}
        <div id="image-viewer-workspace" className="flex-1 flex flex-col bg-zinc-950 p-4 md:p-6 overflow-hidden relative justify-center items-center select-none">
          {imageSrc ? (
            <AnimatePresence mode="wait">
              <motion.div
                id="workspace-preview-shell"
                key="active-editor"
                initial={{ opacity: 0, scale: 0.98 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.98 }}
                transition={{ duration: 0.3 }}
                className="w-full h-full flex flex-col items-center justify-center relative"
              >
                {/* Center comparison editor */}
                <div className="w-full h-full grow flex items-center justify-center max-h-[65vh] md:max-h-[70vh]">
                  <CompareSlider
                    originalSrc={imageSrc}
                    editedSrc={imageSrc}
                    filterString={getCSSFilterString(adjustments)}
                    transformStyle={getTransformMatrixStyles()}
                    vignetteValue={adjustments.vignette}
                    temperatureValue={adjustments.temperature}
                  />
                </div>

                {/* Footer file info card info lines */}
                {metaInfo && (
                  <div className="mt-4 flex items-center gap-4 bg-zinc-900/40 border border-zinc-900 px-4 py-1.5 rounded-full text-[11px] font-mono text-zinc-500 tracking-wide">
                    <span className="text-zinc-400 font-semibold uppercase">{originalFileName}</span>
                    <span className="w-1.5 h-1.5 rounded-full bg-zinc-800" />
                    <span>{metaInfo.width} × {metaInfo.height} px</span>
                    <span className="w-1.5 h-1.5 rounded-full bg-zinc-800" />
                    <span>{metaInfo.size}</span>
                  </div>
                )}
              </motion.div>
            </AnimatePresence>
          ) : (
            /* Idle Uploader View */
            <div className="w-full h-full flex flex-col items-center justify-center overflow-y-auto py-12 px-4 max-w-4xl mx-auto custom-scrollbar">
              <div className="text-center mb-8 max-w-lg">
                <h2 className="text-2xl font-bold tracking-tight text-zinc-100 sm:text-3xl mb-2">
                  Create beautiful photos instandly
                </h2>
                <p className="text-zinc-500 text-sm leading-relaxed">
                  Upload any photo or explore our interactive presets to adjust focus tones, color grading, orientations, and compile production assets.
                </p>
              </div>

              <ImageDropzone
                onImageSelected={handleImageLoaded}
                onLoadSample={(s) => handleImageLoaded(s.url)}
              />
            </div>
          )}
        </div>

        {/* Action Panel Sidebar */}
        {imageSrc && (
          <div id="editing-controls-sidebar" className="w-full md:w-[360px] shrink-0 border-t md:border-t-0 md:border-l border-zinc-900 bg-zinc-950 flex flex-col overflow-hidden max-h-[50vh] md:max-h-none h-auto md:h-full">
            <Toolbar
              activeTab={activeTab}
              setActiveTab={setActiveTab}
              adjustments={adjustments}
              setAdjustments={setAdjustments}
              transform={transform}
              setTransform={setTransform}
              activeFilterId={activeFilterId}
              setActiveFilterId={setActiveFilterId}
              onResetAll={handleResetAll}
            />
          </div>
        )}
      </main>

      {/* Export Options Properties Overlay */}
      <ExportModal
        isOpen={isExportOpen}
        onClose={() => setIsExportOpen(false)}
        onDownload={downloadProcessedAsset}
        originalFileName={originalFileName}
      />
    </div>
  );
}
