// Color Harmony Tools
import { stateManager } from '../../core/state/state-manager';
import { updateControlsFromState } from '../../ui/dom/dom-utils';
import { drawIcon, debouncedDrawIcon } from '../../core/canvas/drawing';
import { setMessage } from '../../shared/utils';
import { renderGradientStopsUI } from '../gradients/gradient-manager';
import { eventManager } from '../../core/events/event-manager';

type HarmonyType = 'complementary' | 'analogous' | 'triadic' | 'monochromatic';

/**
 * Converts a HEX color string to an HSL color array.
 * @param {string} hex - The hex color string (e.g., '#RRGGBB').
 * @returns {[number, number, number]} An array containing the HSL values [hue, saturation, lightness].
 */
function hexToHsl(hex: string): [number, number, number] {
  const r = parseInt(hex.slice(1, 3), 16) / 255;
  const g = parseInt(hex.slice(3, 5), 16) / 255;
  const b = parseInt(hex.slice(5, 7), 16) / 255;

  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  let h = 0;
  let s = 0;
  const l = (max + min) / 2;

  if (max !== min) {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    switch (max) {
      case r:
        h = (g - b) / d + (g < b ? 6 : 0);
        break;
      case g:
        h = (b - r) / d + 2;
        break;
      case b:
        h = (r - g) / d + 4;
        break;
    }
    h /= 6;
  }

  return [h * 360, s * 100, l * 100];
}

/**
 * Converts an HSL color value to a HEX color string.
 * @param {number} h - Hue (0-360).
 * @param {number} s - Saturation (0-100).
 * @param {number} l - Lightness (0-100).
 * @returns {string} The hex color string.
 */
function hslToHex(h: number, s: number, l: number): string {
  h /= 360;
  s /= 100;
  l /= 100;
  const a = s * Math.min(l, 1 - l);
  const f = (n: number) => {
    const k = (n + h * 12) % 12;
    const color = l - a * Math.max(Math.min(k - 3, 9 - k, 1), -1);
    return Math.round(255 * color)
      .toString(16)
      .padStart(2, '0');
  };
  return `#${f(0)}${f(8)}${f(4)}`;
}

/**
 * Generates a color palette based on a specified harmony type and applies it to the icon's gradients.
 * @param {HarmonyType} type - The type of color harmony to generate ('complementary', 'analogous', 'triadic', 'monochromatic').
 */
export function generateColorHarmony(type: HarmonyType): void {
  const { settings } = stateManager.getState();
  // Use the first front gradient color as the base
  const baseColor = settings.frontGradientStops[0] || '#89b4fa';
  const [h, s, l] = hexToHsl(baseColor);
  const colors: string[] = [];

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
      colors.push(
        hslToHex(h, s, Math.max(10, l - 20)),
        baseColor,
        hslToHex(h, s, Math.min(90, l + 20))
      );
      break;
    default:
      console.error('Unknown harmony type:', type);
      return;
  }

  // Apply colors to gradients via batch update
  const updates: any = {};
  updates.frontGradientStops = colors.slice(0, 2);

  // Ensure we have enough colors for back gradient, fallback if needed
  if (colors.length >= 3) {
      updates.backGradientStops = colors.slice(1, 3);
  } else {
      updates.backGradientStops = [colors[0], colors[1]];
  }

  updates.borderGradientStops = [colors[0], colors[colors.length - 1]];

  stateManager.batchUpdateSettings(updates);

  // Update UI and canvas
  updateControlsFromState();

  // Re-render gradient UIs to reflect changes
  renderGradientStopsUI('front');
  renderGradientStopsUI('back');
  renderGradientStopsUI('border');

  drawIcon();
  setMessage(`🌈 Applied ${type} harmony!`, 'success');
}

/**
 * Sets up the event listeners for the color harmony buttons.
 */
export function setupHarmonyControls() {
  console.log('🔧 Setting up color harmony controls...');

  const complementaryBtn = document.getElementById('complementaryBtn');
  const analogousBtn = document.getElementById('analogousBtn');
  const triadicBtn = document.getElementById('triadicBtn');
  const monochromaticBtn = document.getElementById('monochromaticBtn');

  if (complementaryBtn) {
    eventManager.on(complementaryBtn, 'click', () => generateColorHarmony('complementary'));
    console.log('✅ Complementary button listener added');
  }

  if (analogousBtn) {
    eventManager.on(analogousBtn, 'click', () => generateColorHarmony('analogous'));
    console.log('✅ Analogous button listener added');
  }

  if (triadicBtn) {
    eventManager.on(triadicBtn, 'click', () => generateColorHarmony('triadic'));
    console.log('✅ Triadic button listener added');
  }

  if (monochromaticBtn) {
    eventManager.on(monochromaticBtn, 'click', () => generateColorHarmony('monochromatic'));
    console.log('✅ Monochromatic button listener added');
  }

  console.log('✅ Color harmony controls setup complete');
}
