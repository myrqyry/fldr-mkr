/**
 * @file Provides tools for generating color harmonies.
 * @module harmony
 * @description This module includes functions for converting colors between HEX and HSL formats,
 * generating different types of color harmonies (complementary, analogous, etc.) based on a
 * starting color, and setting up the UI controls to trigger these generation functions.
 */

import { settings } from './state.ts';
import { updateControlsFromState } from './dom.ts';
import { drawFolderIcon } from './drawing.ts';
import { saveSettings, setMessage } from './utils.ts';

/**
 * A type representing the supported color harmony generation strategies.
 * @typedef {'complementary' | 'analogous' | 'triadic' | 'monochromatic'} HarmonyType
 */
type HarmonyType = 'complementary' | 'analogous' | 'triadic' | 'monochromatic';

/**
 * Converts a hexadecimal color string to its HSL (Hue, Saturation, Lightness) representation.
 * @private
 * @param {string} hex - The hexadecimal color string (e.g., '#RRGGBB').
 * @returns {[number, number, number]} An array containing the HSL values: `[hue, saturation, lightness]`.
 */
function hexToHsl(hex: string): [number, number, number] {
  const r = parseInt(hex.slice(1, 3), 16) / 255;
  const g = parseInt(hex.slice(3, 5), 16) / 255;
  const b = parseInt(hex.slice(5, 7), 16) / 255;
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  let h = 0, s = 0, l = (max + min) / 2;

  if (max !== min) {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    switch (max) {
      case r: h = (g - b) / d + (g < b ? 6 : 0); break;
      case g: h = (b - r) / d + 2; break;
      case b: h = (r - g) / d + 4; break;
    }
    h /= 6;
  }

  return [h * 360, s * 100, l * 100];
}

/**
 * Converts an HSL color representation to its hexadecimal string equivalent.
 * @private
 * @param {number} h - The hue value (0-360).
 * @param {number} s - The saturation value (0-100).
 * @param {number} l - The lightness value (0-100).
 * @returns {string} The hexadecimal color string (e.g., '#RRGGBB').
 */
function hslToHex(h: number, s: number, l: number): string {
  s /= 100;
  l /= 100;
  const a = s * Math.min(l, 1 - l);
  const f = (n: number) => {
    const k = (n + h / 30) % 12;
    const color = l - a * Math.max(Math.min(k - 3, 9 - k, 1), -1);
    return Math.round(255 * color).toString(16).padStart(2, '0');
  };
  return `#${f(0)}${f(8)}${f(4)}`;
}

/**
 * Generates a palette of colors based on a specified harmony type and a base color.
 * The generated colors are then applied to the application's gradient settings, and the UI is updated.
 *
 * @param {HarmonyType} type - The type of color harmony to generate.
 * @returns {void}
 */
export function generateColorHarmony(type: HarmonyType): void {
  const baseColor = settings.frontGradientStops[0] || '#89b4fa';
  const [h, s, l] = hexToHsl(baseColor);
  let colors: string[] = [];

  switch (type) {
    case 'complementary':
      colors.push(baseColor, hslToHex((h + 180) % 360, s, l));
      break;
    case 'analogous':
      colors.push(baseColor, hslToHex((h + 30) % 360, s, l), hslToHex((h - 30 + 360) % 360, s, l));
      break;
    case 'triadic':
      colors.push(baseColor, hslToHex((h + 120) % 360, s, l), hslToHex((h + 240) % 360, s, l));
      break;
    case 'monochromatic':
      colors.push(hslToHex(h, s, Math.max(10, l - 20)), baseColor, hslToHex(h, s, Math.min(90, l + 20)));
      break;
    default:
      console.error('Unknown harmony type:', type);
      return;
  }

  settings.frontGradientStops = colors.slice(0, 2);
  settings.backGradientStops = colors.length > 2 ? colors.slice(1, 3) : [colors[1], colors[0]];
  settings.borderGradientStops = [colors[0], colors[colors.length - 1]];

  updateControlsFromState();
  saveSettings();
  drawFolderIcon();
  setMessage(`🌈 Applied ${type} harmony!`, 'success');
}

/**
 * Initializes the event listeners for the color harmony control buttons.
 * Each button is set up to trigger the generation of its respective color harmony.
 * @returns {void}
 */
export function setupHarmonyControls(): void {
  console.log('🔧 Setting up color harmony controls...');
  const buttons: { id: string; type: HarmonyType }[] = [
    { id: 'complementaryBtn', type: 'complementary' },
    { id: 'analogousBtn', type: 'analogous' },
    { id: 'triadicBtn', type: 'triadic' },
    { id: 'monochromaticBtn', type: 'monochromatic' },
  ];

  buttons.forEach(({ id, type }) => {
    const button = document.getElementById(id);
    if (button) {
      button.addEventListener('click', () => generateColorHarmony(type));
      console.log(`✅ ${type.charAt(0).toUpperCase() + type.slice(1)} button listener added`);
    }
  });

  console.log('✅ Color harmony controls setup complete');
}
