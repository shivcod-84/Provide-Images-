/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Adjustments, FilterPreset, TransformState } from './types';

export const DEFAULT_ADJUSTMENTS: Adjustments = {
  brightness: 100,
  contrast: 100,
  saturation: 100,
  hueShift: 0,
  blur: 0,
  sepia: 0,
  grayscale: 0,
  temperature: 0,
  vignette: 0,
};

export const DEFAULT_TRANSFORM: TransformState = {
  rotate: 0,
  flipH: false,
  flipV: false,
  cropPreset: 'free',
};

export interface SampleImage {
  id: string;
  name: string;
  url: string;
  category: string;
  photographer: string;
}

export const SAMPLE_IMAGES: SampleImage[] = [
  {
    id: 'portrait',
    name: 'Classic Portrait',
    url: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&q=80&w=800',
    category: 'Portrait',
    photographer: 'Joseph Gonzalez'
  },
  {
    id: 'cyber',
    name: 'Neon Cyberpunk Street',
    url: 'https://images.unsplash.com/photo-1545239351-1141bd82e8a6?auto=format&fit=crop&q=80&w=800',
    category: 'Cyberpunk',
    photographer: 'Sora Sagano'
  },
  {
    id: 'landscape',
    name: 'Mountain Lake',
    url: 'https://images.unsplash.com/photo-1470071459604-3b5ec3a7fe05?auto=format&fit=crop&q=80&w=800',
    category: 'Landscape',
    photographer: 'v2osc'
  }
];

export const FILTER_PRESETS: FilterPreset[] = [
  {
    id: 'original',
    name: 'Original',
    adjustments: {},
    description: 'The image in its original form without adjustments.'
  },
  {
    id: 'vivid',
    name: 'Vivid Chrome',
    adjustments: {
      saturation: 140,
      contrast: 115,
      brightness: 105
    },
    description: 'Boosts saturation and contrast for a lively, colorful look.'
  },
  {
    id: 'noir',
    name: 'Noir Mono',
    adjustments: {
      grayscale: 100,
      contrast: 140,
      brightness: 90
    },
    description: 'High contrast monochrome style with deep dramatic shadows.'
  },
  {
    id: 'vintage',
    name: 'Vintage Faded',
    adjustments: {
      sepia: 45,
      saturation: 85,
      contrast: 85,
      brightness: 102,
      temperature: 30
    },
    description: 'Classic warm sepia tones with faded highlights.'
  },
  {
    id: 'cyber',
    name: 'Cool Cyber',
    adjustments: {
      hueShift: 200,
      saturation: 150,
      contrast: 120,
      brightness: 110,
      temperature: -40
    },
    description: 'Shift colors into neon cyan and pink for a futurist look.'
  },
  {
    id: 'golden',
    name: 'Golden Hour',
    adjustments: {
      brightness: 110,
      contrast: 105,
      saturation: 115,
      sepia: 25,
      temperature: 55
    },
    description: 'Infuses a warm, inviting sunrise/sunset honey glow.'
  },
  {
    id: 'cinematic',
    name: 'Teal & Orange',
    adjustments: {
      contrast: 125,
      saturation: 90,
      brightness: 95,
      temperature: -15,
      sepia: 10
    },
    description: 'Hollywood teal and orange tone grading with cinematic mood.'
  },
  {
    id: 'faded-polaroid',
    name: 'Warm Retro',
    adjustments: {
      brightness: 115,
      contrast: 80,
      saturation: 90,
      sepia: 30,
      temperature: 20
    },
    description: 'Low-contrast analog Polaroid style with creamy whites.'
  },
  {
    id: 'edge-boost',
    name: 'Dramatic Gritty',
    adjustments: {
      contrast: 155,
      saturation: 75,
      brightness: 95,
      vignette: 40
    },
    description: 'Intense shadows and lowered color bounds for an industrial aesthetic.'
  }
];

export function getCSSFilterString(adj: Adjustments): string {
  const parts = [
    `brightness(${adj.brightness}%)`,
    `contrast(${adj.contrast}%)`,
    `saturate(${adj.saturation}%)`,
    `hue-rotate(${adj.hueShift}deg)`,
    `blur(${adj.blur}px)`,
    `sepia(${adj.sepia}%)`,
    `grayscale(${adj.grayscale}%)`
  ];
  return parts.join(' ');
}
