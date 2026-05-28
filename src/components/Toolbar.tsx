/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { SlidersHorizontal, Layers, Crop, RotateCw, FlipHorizontal, FlipVertical, RefreshCw } from 'lucide-react';
import { Adjustments, EditorTab, TransformState } from '../types';
import { FILTER_PRESETS, DEFAULT_ADJUSTMENTS, DEFAULT_TRANSFORM } from '../data';
import AdjustmentSlider from './AdjustmentSlider';

interface ToolbarProps {
  activeTab: EditorTab;
  setActiveTab: (tab: EditorTab) => void;
  adjustments: Adjustments;
  setAdjustments: React.Dispatch<React.SetStateAction<Adjustments>>;
  transform: TransformState;
  setTransform: React.Dispatch<React.SetStateAction<TransformState>>;
  activeFilterId: string;
  setActiveFilterId: (id: string) => void;
  onResetAll: () => void;
}

export default function Toolbar({
  activeTab,
  setActiveTab,
  adjustments,
  setAdjustments,
  transform,
  setTransform,
  activeFilterId,
  setActiveFilterId,
  onResetAll,
}: ToolbarProps) {

  const handleSliderChange = (key: keyof Adjustments, val: number) => {
    setAdjustments((prev) => ({
      ...prev,
      [key]: val,
    }));
  };

  const handleFilterSelect = (filterId: string, filterAdjustments: Partial<Adjustments>) => {
    setActiveFilterId(filterId);
    // Apply preset values, carrying over defaults for anything left unspecified
    setAdjustments({
      ...DEFAULT_ADJUSTMENTS,
      ...filterAdjustments,
    });
  };

  const handleRotate = () => {
    setTransform((prev) => ({
      ...prev,
      rotate: (prev.rotate + 90) % 360,
    }));
  };

  const handleFlipH = () => {
    setTransform((prev) => ({
      ...prev,
      flipH: !prev.flipH,
    }));
  };

  const handleFlipV = () => {
    setTransform((prev) => ({
      ...prev,
      flipV: !prev.flipV,
    }));
  };

  const handleCropPreset = (preset: string) => {
    setTransform((prev) => ({
      ...prev,
      cropPreset: preset,
    }));
  };

  // Check if anything has been modified at all across filters, adjustments, or transforms
  const isAnyAdjustmentsModified = JSON.stringify(adjustments) !== JSON.stringify(DEFAULT_ADJUSTMENTS);
  const isAnyTransformModified = JSON.stringify(transform) !== JSON.stringify(DEFAULT_TRANSFORM);
  const isFilterModified = activeFilterId !== 'original';
  const isDirty = isAnyAdjustmentsModified || isAnyTransformModified || isFilterModified;

  return (
    <div id="editor-actions-toolbar" className="flex flex-col h-full bg-zinc-950 border-t md:border-t-0 md:border-l border-zinc-900 overflow-hidden">
      {/* Tab Selector Header */}
      <div className="flex border-b border-zinc-900 bg-zinc-900/10">
        <button
          id="tab-btn-filters"
          onClick={() => setActiveTab('filters')}
          className={`flex-1 flex flex-col items-center justify-center gap-1 py-3 text-[11px] font-semibold tracking-wider uppercase border-b-2 transition-all ${
            activeTab === 'filters'
              ? 'border-emerald-500 text-emerald-400 bg-emerald-950/5'
              : 'border-transparent text-zinc-500 hover:text-zinc-200'
          }`}
        >
          <Layers size={15} />
          <span>Filters</span>
        </button>

        <button
          id="tab-btn-tune"
          onClick={() => setActiveTab('tune')}
          className={`flex-1 flex flex-col items-center justify-center gap-1 py-3 text-[11px] font-semibold tracking-wider uppercase border-b-2 transition-all ${
            activeTab === 'tune'
              ? 'border-emerald-500 text-emerald-400 bg-emerald-950/5'
              : 'border-transparent text-zinc-500 hover:text-zinc-200'
          }`}
        >
          <SlidersHorizontal size={15} />
          <span>Adjust</span>
        </button>

        <button
          id="tab-btn-transform"
          onClick={() => setActiveTab('transform')}
          className={`flex-1 flex flex-col items-center justify-center gap-1 py-3 text-[11px] font-semibold tracking-wider uppercase border-b-2 transition-all ${
            activeTab === 'transform'
              ? 'border-emerald-500 text-emerald-400 bg-emerald-950/5'
              : 'border-transparent text-zinc-500 hover:text-zinc-200'
          }`}
        >
          <Crop size={15} />
          <span>Canvas</span>
        </button>
      </div>

      {/* Tab Panel Body */}
      <div className="flex-1 overflow-y-auto p-4 custom-scrollbar space-y-4">
        {activeTab === 'filters' && (
          <div className="grid grid-cols-2 gap-2.5">
            {FILTER_PRESETS.map((preset) => {
              const isActive = activeFilterId === preset.id;
              return (
                <button
                  id={`filter-preset-btn-${preset.id}`}
                  key={preset.id}
                  onClick={() => handleFilterSelect(preset.id, preset.adjustments)}
                  className={`flex flex-col text-left p-3 rounded-xl border transition-all text-xs group relative overflow-hidden ${
                    isActive
                      ? 'bg-emerald-950/40 border-emerald-500/80 text-emerald-300'
                      : 'bg-zinc-900/40 border-zinc-800/85 text-zinc-400 hover:border-zinc-700 hover:text-zinc-200'
                  }`}
                >
                  <div className="absolute inset-0 bg-gradient-to-br from-emerald-500/5 to-transparent pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity" />
                  <span className={`font-semibold mb-1 ${isActive ? 'text-emerald-400' : 'text-zinc-200'}`}>
                    {preset.name}
                  </span>
                  <span className="text-[10px] text-zinc-500 line-clamp-2 leading-relaxed">
                    {preset.description}
                  </span>
                  {isActive && (
                    <div className="absolute right-1.5 bottom-1.5 w-1.5 h-1.5 rounded-full bg-emerald-400" />
                  )}
                </button>
              );
            })}
          </div>
        )}

        {activeTab === 'tune' && (
          <div className="space-y-3">
            <h3 className="text-[10px] uppercase tracking-widest text-zinc-500 font-bold mb-1">Color & Lighting</h3>
            <AdjustmentSlider
              id="brightness"
              label="Brightness"
              min={0}
              max={200}
              defaultValue={100}
              value={adjustments.brightness}
              unit="%"
              onChange={(v) => handleSliderChange('brightness', v)}
            />
            <AdjustmentSlider
              id="contrast"
              label="Contrast"
              min={0}
              max={200}
              defaultValue={100}
              value={adjustments.contrast}
              unit="%"
              onChange={(v) => handleSliderChange('contrast', v)}
            />
            <AdjustmentSlider
              id="saturation"
              label="Saturation"
              min={0}
              max={200}
              defaultValue={100}
              value={adjustments.saturation}
              unit="%"
              onChange={(v) => handleSliderChange('saturation', v)}
            />
            <AdjustmentSlider
              id="temperature"
              label="Temperature / Warmth"
              min={-100}
              max={100}
              defaultValue={0}
              value={adjustments.temperature}
              onChange={(v) => handleSliderChange('temperature', v)}
            />

            <h3 className="text-[10px] uppercase tracking-widest text-zinc-500 font-bold mb-1 mt-6 pt-2 border-t border-zinc-900">Color Shifting</h3>
            <AdjustmentSlider
              id="hueShift"
              label="Hue Shift"
              min={0}
              max={360}
              defaultValue={0}
              value={adjustments.hueShift}
              unit="°"
              onChange={(v) => handleSliderChange('hueShift', v)}
            />
            <AdjustmentSlider
              id="sepia"
              label="Sepia Filter"
              min={0}
              max={100}
              defaultValue={0}
              value={adjustments.sepia}
              unit="%"
              onChange={(v) => handleSliderChange('sepia', v)}
            />
            <AdjustmentSlider
              id="grayscale"
              label="Grayscale"
              min={0}
              max={100}
              defaultValue={0}
              value={adjustments.grayscale}
              unit="%"
              onChange={(v) => handleSliderChange('grayscale', v)}
            />

            <h3 className="text-[10px] uppercase tracking-widest text-zinc-500 font-bold mb-1 mt-6 pt-2 border-t border-zinc-900">Atmosphere</h3>
            <AdjustmentSlider
              id="blur"
              label="Lens Softness (Blur)"
              min={0}
              max={20}
              defaultValue={0}
              value={adjustments.blur}
              unit="px"
              onChange={(v) => handleSliderChange('blur', v)}
            />
            <AdjustmentSlider
              id="vignette"
              label="Vignette Edges"
              min={0}
              max={100}
              defaultValue={0}
              value={adjustments.vignette}
              unit="%"
              onChange={(v) => handleSliderChange('vignette', v)}
            />
          </div>
        )}

        {activeTab === 'transform' && (
          <div className="space-y-6">
            <div>
              <h3 className="text-[10px] uppercase tracking-widest text-zinc-500 font-bold mb-3">Orientation</h3>
              <div className="grid grid-cols-3 gap-2">
                <button
                  id="rotate-canvas-btn"
                  onClick={handleRotate}
                  className="flex flex-col items-center justify-center p-3 rounded-lg bg-zinc-900 hover:bg-zinc-800 text-zinc-200 hover:text-emerald-400 border border-zinc-800 hover:border-zinc-700 transition-all gap-1.5 font-medium text-xs text-center"
                >
                  <RotateCw size={16} />
                  <span className="text-[10px] font-sans">Rotate 90°</span>
                </button>

                <button
                  id="flip-horizontal-btn"
                  onClick={handleFlipH}
                  className={`flex flex-col items-center justify-center p-3 rounded-lg border transition-all gap-1.5 font-medium text-xs text-center ${
                    transform.flipH
                      ? 'bg-emerald-950/30 border-emerald-500/50 text-emerald-400'
                      : 'bg-zinc-900 text-zinc-200 border-zinc-800 hover:bg-zinc-800 hover:text-zinc-100'
                  }`}
                >
                  <FlipHorizontal size={16} />
                  <span className="text-[10px] font-sans">Flip Horiz</span>
                </button>

                <button
                  id="flip-vertical-btn"
                  onClick={handleFlipV}
                  className={`flex flex-col items-center justify-center p-3 rounded-lg border transition-all gap-1.5 font-medium text-xs text-center ${
                    transform.flipV
                      ? 'bg-emerald-950/30 border-emerald-500/50 text-emerald-400'
                      : 'bg-zinc-900 text-zinc-200 border-zinc-800 hover:bg-zinc-800 hover:text-zinc-100'
                  }`}
                >
                  <FlipVertical size={16} />
                  <span className="text-[10px] font-sans">Flip Vert</span>
                </button>
              </div>
            </div>

            <div>
              <h3 className="text-[10px] uppercase tracking-widest text-zinc-500 font-bold mb-3">Crop Boundaries Guide</h3>
              <div className="grid grid-cols-1 gap-2">
                {[
                  { id: 'free', name: 'Free Style (Full Bounds)' },
                  { id: '1:1', name: 'Square Profile (1:1)' },
                  { id: '4:3', name: 'Classic Snapshot (4:3)' },
                  { id: '16:9', name: 'Cinematic Widescreen (16:9)' },
                  { id: '9:16', name: 'Mobile Story (9:16)' }
                ].map((item) => (
                  <button
                    id={`crop-preset-${item.id}`}
                    key={item.id}
                    onClick={() => handleCropPreset(item.id)}
                    className={`flex items-center justify-between p-3 rounded-lg border text-xs text-left transition-all ${
                      transform.cropPreset === item.id
                        ? 'bg-emerald-950/30 border-emerald-500/50 text-emerald-400 font-semibold'
                        : 'bg-zinc-900/40 border-zinc-800 hover:bg-zinc-900 hover:border-zinc-700 text-zinc-300'
                    }`}
                  >
                    <span>{item.name}</span>
                    <span className="font-mono text-[9px] text-zinc-500 uppercase">{item.id}</span>
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Docked Control Action Bar at base */}
      <div className="p-4 border-t border-zinc-900 bg-zinc-950/80 flex items-center justify-between">
        <button
          id="toolbar-reset-all-btn"
          disabled={!isDirty}
          onClick={onResetAll}
          className={`flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold transition-all ${
            isDirty
              ? 'text-rose-400 hover:bg-rose-950/20 hover:text-rose-300 border border-transparent'
              : 'text-zinc-600 cursor-not-allowed opacity-50'
          }`}
        >
          <RefreshCw size={13} />
          <span>Reset All</span>
        </button>
      </div>
    </div>
  );
}
