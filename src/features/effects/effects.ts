// Creative Effects System
export interface EffectControl {
  type: 'slider' | 'select';
  name: string;
  min?: number;
  max?: number;
  default: number | string;
  options?: string[];
}
export interface CreativeEffect {
  id: string;
  name: string;
  category: 'artistic' | 'distortion' | 'texture' | 'atmospheric' | 'glitch' | 'overlay';
  type: 'pre' | 'post';
  apply: (ctx: CanvasRenderingContext2D, settings: any) => void;
  controls: EffectControl[];
}

// Example: Vintage Film Effect
const vintageFilmEffect: CreativeEffect = {
  id: 'vintage-film',
  name: '📸 Vintage Film',
  category: 'artistic',
  type: 'pre',
  apply: (ctx, settings) => {
    // Apply sepia tone
    ctx.filter = `sepia(${settings.sepiaAmount}%) contrast(${settings.contrast}%) brightness(${settings.brightness}%)`;

    // Add film grain overlay
    // addFilmGrain(ctx, settings.grainIntensity);

    // Add subtle vignette
    // addVignette(ctx, settings.vignetteStrength);
  },
  controls: [
    { type: 'slider', name: 'Sepia Amount', min: 0, max: 100, default: 60 },
    { type: 'slider', name: 'Grain Intensity', min: 0, max: 100, default: 30 },
    { type: 'slider', name: 'Vignette Strength', min: 0, max: 100, default: 20 }
  ]
};

// Example: Glitch Effect
const glitchEffect: CreativeEffect = {
  id: 'digital-glitch',
  name: '⚡ Digital Glitch',
  category: 'glitch',
  type: 'post',
  apply: (_ctx, _settings) => {
    // RGB channel separation
    // applyRGBShift(ctx, settings.shiftAmount);

    // Horizontal scanlines
    // addScanlines(ctx, settings.lineSpacing, settings.lineOpacity);

    // Random pixel corruption
    // addPixelNoise(ctx, settings.corruptionLevel);
  },
  controls: [
    { type: 'slider', name: 'RGB Shift', min: 0, max: 20, default: 5 },
    { type: 'slider', name: 'Scanline Spacing', min: 1, max: 10, default: 3 },
    { type: 'slider', name: 'Corruption Level', min: 0, max: 100, default: 15 }
  ]
};

export const effects: CreativeEffect[] = [
    vintageFilmEffect,
    glitchEffect
      // Gemini AI effect: presents a UI in the effects panel for image generation/editing
      ,{
        id: 'gemini-ai',
        name: '🤖 Gemini AI',
        category: 'overlay',
        type: 'post',
        apply: (_ctx, _settings) => {
          // No canvas-side effect here; this effect provides UI hooks to generate/edit images
        },
        controls: []
      }
];