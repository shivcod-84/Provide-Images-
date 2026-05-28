/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { RotateCcw } from 'lucide-react';

interface AdjustmentSliderProps {
  id: string;
  label: string;
  value: number;
  min: number;
  max: number;
  defaultValue: number;
  unit?: string;
  onChange: (value: number) => void;
}

export default function AdjustmentSlider({
  id,
  label,
  value,
  min,
  max,
  defaultValue,
  unit = '',
  onChange,
}: AdjustmentSliderProps) {
  const isDirty = value !== defaultValue;

  const handleReset = (e: React.MouseEvent) => {
    e.stopPropagation();
    onChange(defaultValue);
  };

  const getPercentage = () => {
    return ((value - min) / (max - min)) * 100;
  };

  return (
    <div id={`adj-slider-container-${id}`} className="flex flex-col gap-1.5 p-3 rounded-lg bg-zinc-900/30 border border-zinc-800/40 hover:bg-zinc-900/50 transition-all duration-250">
      <div className="flex items-center justify-between text-xs">
        <label htmlFor={`range-slider-${id}`} className="text-zinc-400 font-medium tracking-wide">
          {label}
        </label>
        
        <div className="flex items-center gap-2">
          {/* Active Value */}
          <span className="font-mono text-zinc-300 font-medium">
            {value > 0 && id === 'temperature' ? '+' : ''}
            {value}
            <span className="text-[10px] text-zinc-500 ml-0.5">{unit}</span>
          </span>

          {/* Reset button shown if value is dirty */}
          {isDirty && (
            <button
              id={`reset-slider-btn-${id}`}
              onClick={handleReset}
              className="p-1 rounded bg-zinc-800 hover:bg-zinc-700 hover:text-emerald-400 text-zinc-400 transition-all"
              title={`Reset ${label} to default`}
            >
              <RotateCcw size={10} />
            </button>
          )}
        </div>
      </div>

      <div className="relative flex items-center h-5">
        <input
          id={`range-slider-${id}`}
          type="range"
          min={min}
          max={max}
          value={value}
          onChange={(e) => onChange(Number(e.target.value))}
          className="w-full h-1 bg-zinc-800 rounded-lg appearance-none cursor-ew-resize accent-emerald-500 focus:outline-none focus:ring-1 focus:ring-emerald-500"
          style={{
            background: `linear-gradient(to right, #10b981 0%, #10b981 ${getPercentage()}%, #27272a ${getPercentage()}%, #27272a 100%)`
          }}
        />
      </div>
    </div>
  );
}
