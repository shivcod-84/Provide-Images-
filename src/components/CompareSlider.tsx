/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Eye } from 'lucide-react';

interface CompareSliderProps {
  originalSrc: string | null;
  editedSrc: string | null;
  // CSS filter string to apply to the original if editedSrc is the same URL
  filterString?: string;
  // Sizing styles (flip, rotation)
  transformStyle?: React.CSSProperties;
  vignetteValue: number;
  temperatureValue: number;
}

export default function CompareSlider({
  originalSrc,
  editedSrc,
  filterString = '',
  transformStyle = {},
  vignetteValue = 0,
  temperatureValue = 0,
}: CompareSliderProps) {
  const [sliderPosition, setSliderPosition] = useState<number>(50);
  const [isPressingOriginal, setIsPressingOriginal] = useState<boolean>(false);

  if (!originalSrc) return null;

  // We write temperature and vignette as extra visual layers on top.
  // Vignette: radial-gradient overlay
  // Temperature: a warm orange or cool cyan tint overlay using mix-blend-mode
  const vignetteOverlayStyle: React.CSSProperties = {
    background: `radial-gradient(circle, transparent ${100 - vignetteValue * 0.7}%, rgba(0,0,0,${vignetteValue * 0.008}) 100%)`,
    pointerEvents: 'none',
  };

  const getTemperatureOverlayStyle = (val: number): React.CSSProperties => {
    if (val === 0) return { display: 'none' };
    const color = val > 0 ? 'rgba(245, 158, 11, 0.15)' : 'rgba(59, 130, 246, 0.15)'; // warm warmth / cool cyan
    const opacity = Math.abs(val) / 100;
    return {
      backgroundColor: color,
      opacity: opacity,
      mixBlendMode: 'color-burn',
      pointerEvents: 'none',
    };
  };

  const handleSliderChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSliderPosition(Number(e.target.value));
  };

  return (
    <div id="compare-slider-root" className="relative w-full h-full flex items-center justify-center select-none overflow-hidden rounded-xl">
      {/* Outer container sizing relative to image height aspect */}
      <div className="relative max-w-full max-h-full aspect-auto flex items-center justify-center p-2">
        <div className="relative overflow-hidden rounded-lg shadow-2xl bg-zinc-950 border border-zinc-800 flex items-center justify-center">
          {/* Base: Original Image (rendered underneath) */}
          <div className="relative w-full h-full max-h-[60vh] md:max-h-[65vh] flex justify-center items-center">
            <img
              src={originalSrc}
              alt="Original Unedited"
              referrerPolicy="no-referrer"
              className="max-w-full max-h-[60vh] md:max-h-[65vh] object-contain block transition-transform duration-200"
              style={transformStyle}
            />
            <div className="absolute top-4 left-4 bg-black/70 border border-zinc-700 font-mono text-[10px] text-zinc-300 px-2 py-1 rounded-md tracking-wider">
              ORIGINAL
            </div>
          </div>

          {/* Foreground overlay: Edited Image (clipped based on slider) */}
          <div
            id="compare-edited-wrapper"
            className="absolute inset-0 w-full h-full pointer-events-none"
            style={{
              clipPath: isPressingOriginal
                ? 'polygon(0 0, 0 0, 0 100%, 0 100%)' // hide modified entirely
                : `polygon(0 0, ${sliderPosition}% 0, ${sliderPosition}% 100%, 0 100%)`,
            }}
          >
            <div className="relative w-full h-full flex justify-center items-center bg-zinc-950">
              <img
                src={editedSrc || originalSrc}
                alt="Edited"
                referrerPolicy="no-referrer"
                className="max-w-full max-h-[60vh] md:max-h-[65vh] object-contain block transition-transform duration-200"
                style={{
                  ...transformStyle,
                  filter: filterString,
                }}
              />
              {/* Temperature tone overlay */}
              <div className="absolute inset-0 max-w-full max-h-full" style={getTemperatureOverlayStyle(temperatureValue)} />
              {/* Vignette dark edges ring overlay */}
              <div className="absolute inset-0 max-w-full max-h-full" style={vignetteOverlayStyle} />

              <div className="absolute top-4 right-4 bg-emerald-950/90 border border-emerald-500/30 font-mono text-[10px] text-emerald-400 px-2 py-1 rounded-md tracking-wider">
                EDITED
              </div>
            </div>
          </div>

          {/* Slicing Vertical Line with Dragger Handle */}
          {!isPressingOriginal && (
            <div
              id="compare-divider-line"
              className="absolute top-0 bottom-0 w-0.5 bg-white shadow-[0_0_10px_rgba(255,255,255,0.8)] pointer-events-none z-20"
              style={{ left: `${sliderPosition}%` }}
            >
              <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-white select-none shadow-[0_4px_10px_rgba(0,0,0,0.5)] border border-zinc-300 flex items-center justify-center text-zinc-800">
                <span className="text-[10px] font-bold font-mono">↔</span>
              </div>
            </div>
          )}

          {/* Full-width invisible Ranger Slider to capture drags anywhere */}
          <input
            id="compare-slider-input"
            type="range"
            min="0"
            max="100"
            value={sliderPosition}
            onChange={handleSliderChange}
            className="absolute inset-0 w-full h-full opacity-0 cursor-ew-resize z-30"
            style={{ display: isPressingOriginal ? 'none' : 'block' }}
          />
        </div>
      </div>

      {/* Auxiliary holding panel for mobile/quick peek preview */}
      <div className="absolute bottom-4 left-1/2 -translate-x-1/2 z-40 bg-zinc-900/90 hover:bg-zinc-800 border border-zinc-700/80 rounded-full px-4 py-1.5 shadow-lg flex items-center gap-2 text-xs text-zinc-300 transition-all cursor-pointer select-none active:scale-95"
        onMouseDown={() => setIsPressingOriginal(true)}
        onMouseUp={() => setIsPressingOriginal(false)}
        onMouseLeave={() => setIsPressingOriginal(false)}
        onTouchStart={() => setIsPressingOriginal(true)}
        onTouchEnd={() => setIsPressingOriginal(false)}
      >
        <Eye size={13} className="text-zinc-400 group-hover:text-emerald-400" />
        <span className="font-medium tracking-wide">Hold here to view original</span>
      </div>
    </div>
  );
}
