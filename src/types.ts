/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface Adjustments {
  brightness: number;     // 0 - 200 (default 100)
  contrast: number;       // 0 - 200 (default 100)
  saturation: number;     // 0 - 200 (default 100)
  hueShift: number;       // 0 - 360 (default 0)
  blur: number;           // 0 - 20 (default 0)
  sepia: number;          // 0 - 100 (default 0)
  grayscale: number;      // 0 - 100 (default 0)
  temperature: number;    // -100 - 100 (default 0)
  vignette: number;       // 0 - 100 (default 0)
}

export interface TransformState {
  rotate: number;         // 0, 90, 180, 270
  flipH: boolean;
  flipV: boolean;
  cropPreset: string;     // 'free', '1:1', '4:3', '16:9', '21:9'
}

export interface FilterPreset {
  id: string;
  name: string;
  adjustments: Partial<Adjustments>;
  description: string;
}

export type EditorTab = 'filters' | 'tune' | 'transform';

export interface EditorHistory {
  adjustments: Adjustments;
  transform: TransformState;
  activeFilterId: string;
}
