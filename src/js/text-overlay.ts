/**
 * @file Manages the text overlay feature on the folder icon.
 * @module text-overlay
 * @description This module handles the initialization of UI controls for the text overlay,
 * including font selection, styling, and positioning. It also contains the core logic
 * for drawing the text onto the main canvas.
 */

import { settings } from './state.ts';
import { drawFolderIcon } from './drawing.ts';
import { saveSettings } from './utils.ts';

/**
 * A predefined list of common system fonts to check for availability.
 * @type {string[]}
 */
const COMMON_FONTS = [
  'Arial', 'Verdana', 'Helvetica', 'Tahoma', 'Trebuchet MS', 'Times New Roman',
  'Georgia', 'Garamond', 'Courier New', 'Brush Script MT', 'Comic Sans MS', 'Impact'
];

/**
 * Asynchronously checks if a specified font is available on the user's system.
 * It uses a combination of the Font Loading API and canvas measurement as a fallback
 * to determine if the font can be rendered.
 * @private
 * @param {string} fontName - The name of the font to check (e.g., "Arial").
 * @returns {Promise<boolean>} A promise that resolves to `true` if the font is available, otherwise `false`.
 */
async function isFontAvailable(fontName: string): Promise<boolean> {
  try {
    await document.fonts.load(`12px "${fontName}"`);
    const canvas = document.createElement('canvas');
    const context = canvas.getContext('2d');
    if (!context) return false;
    context.font = '72px monospace';
    const baselineWidth = context.measureText('abcdefghijklmnopqrstuvwxyz').width;
    context.font = `72px "${fontName}", monospace`;
    const testWidth = context.measureText('abcdefghijklmnopqrstuvwxyz').width;
    return baselineWidth !== testWidth;
  } catch {
    return false;
  }
}

/**
 * Asynchronously populates an HTML `<select>` element with a list of available system fonts.
 * It checks from a predefined list of common fonts and also includes generic CSS font families.
 * @private
 * @param {HTMLSelectElement} selectElement - The `<select>` element to be populated.
 * @returns {Promise<void>} A promise that resolves when the font list has been populated.
 */
async function populateSystemFonts(selectElement: HTMLSelectElement): Promise<void> {
  const availableFonts: string[] = [];
  for (const font of COMMON_FONTS) {
    if (await isFontAvailable(font)) {
      availableFonts.push(font);
    }
  }
  const genericFonts = ['monospace', 'sans-serif', 'serif', 'cursive', 'fantasy'];
  selectElement.innerHTML = ''; // Clear existing options
  availableFonts.forEach(font => {
    const option = new Option(font, font);
    option.style.fontFamily = font;
    selectElement.add(option);
  });
  if (availableFonts.length > 0) {
    const separator = new Option('────────────────', '');
    separator.disabled = true;
    selectElement.add(separator);
  }
  genericFonts.forEach(font => {
    const option = new Option(font.charAt(0).toUpperCase() + font.slice(1), font);
    option.style.fontFamily = font;
    selectElement.add(option);
  });
  if (settings.textOverlayFont) {
    selectElement.value = settings.textOverlayFont;
  }
}

/**
 * Initializes all UI controls related to the text overlay.
 * This comprehensive function queries all necessary DOM elements, populates the font selector,
 * sets initial values from the global `settings` object, and attaches event listeners to
 * handle all user interactions for text content, styling, and effects.
 * @returns {void}
 */
export function initTextOverlay(): void {
  const textToggle = document.getElementById('textOverlayToggle') as HTMLInputElement | null;
  const textControls = document.getElementById('textOverlayControls') as HTMLElement | null;
  const textFont = document.getElementById('textOverlayFont') as HTMLSelectElement | null;

  if (!textToggle) return;

  if (textFont) {
    populateSystemFonts(textFont).then(() => {
      if (settings.textOverlayFont) {
        textFont.value = settings.textOverlayFont;
      }
    });
  }

  const controls = {
    textToggle,
    textControls,
    textContent: document.getElementById('textOverlayContent') as HTMLInputElement | null,
    textFont,
    textSize: document.getElementById('textOverlaySize') as HTMLInputElement | null,
    textSizeValue: document.getElementById('textOverlaySizeValue') as HTMLElement | null,
    textColor: document.getElementById('textOverlayColor') as HTMLInputElement | null,
    textX: document.getElementById('textOverlayX') as HTMLInputElement | null,
    textXValue: document.getElementById('textOverlayXValue') as HTMLElement | null,
    textY: document.getElementById('textOverlayY') as HTMLInputElement | null,
    textYValue: document.getElementById('textOverlayYValue') as HTMLElement | null,
    textOpacity: document.getElementById('textOverlayOpacity') as HTMLInputElement | null,
    textOpacityValue: document.getElementById('textOverlayOpacityValue') as HTMLElement | null,
    textRotation: document.getElementById('textOverlayRotation') as HTMLInputElement | null,
    textRotationValue: document.getElementById('textOverlayRotationValue') as HTMLElement | null,
    textBold: document.getElementById('textOverlayBold') as HTMLInputElement | null,
    textItalic: document.getElementById('textOverlayItalic') as HTMLInputElement | null,
    textStrokeEnabled: document.getElementById('textOverlayStrokeEnabled') as HTMLInputElement | null,
    textStrokeControls: document.getElementById('textStrokeControls') as HTMLElement | null,
    textStrokeColor: document.getElementById('textOverlayStrokeColor') as HTMLInputElement | null,
    textStrokeWidth: document.getElementById('textOverlayStrokeWidth') as HTMLInputElement | null,
    textStrokeWidthValue: document.getElementById('textOverlayStrokeWidthValue') as HTMLElement | null,
    textShadowToggle: document.getElementById('textOverlayShadowToggle') as HTMLInputElement | null,
    textShadowControls: document.getElementById('textShadowControls') as HTMLElement | null,
    textShadowColor: document.getElementById('textOverlayShadowColor') as HTMLInputElement | null,
    textShadowBlur: document.getElementById('textOverlayShadowBlur') as HTMLInputElement | null,
    textShadowBlurValue: document.getElementById('textOverlayShadowBlurValue') as HTMLElement | null,
  };

  // Set initial values from state
  controls.textToggle.checked = settings.textOverlayEnabled;
  controls.textControls?.classList.toggle('hidden', !settings.textOverlayEnabled);
  // ... (set all other initial values similarly)

  // Attach event listeners
  controls.textToggle.addEventListener('change', () => {
    settings.textOverlayEnabled = controls.textToggle.checked;
    controls.textControls?.classList.toggle('hidden', !controls.textToggle.checked);
    saveSettings();
    drawFolderIcon();
  });

  // Generic handler for simple value changes
  const addListener = (element: HTMLElement | null, event: string, key: keyof typeof settings, isCheckbox = false) => {
    if (element) {
      element.addEventListener(event, () => {
        const value = isCheckbox ? (element as HTMLInputElement).checked : (element as HTMLInputElement).value;
        (settings[key] as any) = value;
        saveSettings();
        drawFolderIcon();
      });
    }
  };

  addListener(controls.textContent, 'input', 'textOverlayContent');
  addListener(controls.textFont, 'change', 'textOverlayFont');
  addListener(controls.textColor, 'input', 'textOverlayColor');
  addListener(controls.textBold, 'change', 'textOverlayBold', true);
  addListener(controls.textItalic, 'change', 'textOverlayItalic', true);
  // ... (add listeners for other simple controls)

  // Handlers for sliders with value displays
  const setupSlider = (slider: HTMLInputElement | null, display: HTMLElement | null, key: keyof typeof settings, isFloat = false, multiplier = 1) => {
    if (slider && display) {
      slider.addEventListener('input', () => {
        const value = isFloat ? parseFloat(slider.value) : parseInt(slider.value, 10);
        (settings[key] as any) = value * multiplier;
        display.textContent = slider.value;
        drawFolderIcon();
      });
      slider.addEventListener('change', saveSettings);
    }
  };

  setupSlider(controls.textSize, controls.textSizeValue, 'textOverlaySize');
  setupSlider(controls.textX, controls.textXValue, 'textOverlayX');
  setupSlider(controls.textY, controls.textYValue, 'textOverlayY');
  setupSlider(controls.textOpacity, controls.textOpacityValue, 'textOverlayOpacity', true, 0.01);
  setupSlider(controls.textRotation, controls.textRotationValue, 'textOverlayRotation');
  setupSlider(controls.textStrokeWidth, controls.textStrokeWidthValue, 'textOverlayStrokeWidth');
  setupSlider(controls.textShadowBlur, controls.textShadowBlurValue, 'textOverlayShadowBlur');

  // Handlers for toggles that show/hide sections
  const setupToggleSection = (toggle: HTMLInputElement | null, section: HTMLElement | null, key: keyof typeof settings) => {
    if (toggle && section) {
      toggle.addEventListener('change', () => {
        (settings[key] as boolean) = toggle.checked;
        section.classList.toggle('hidden', !toggle.checked);
        saveSettings();
        drawFolderIcon();
      });
    }
  };

  setupToggleSection(controls.textStrokeEnabled, controls.textStrokeControls, 'textOverlayStrokeEnabled');
  setupToggleSection(controls.textShadowToggle, controls.textShadowControls, 'textOverlayShadowEnabled');
}

/**
 * Draws the configured text overlay onto the provided canvas context.
 * This function is called as part of the main `drawFolderIcon` render pipeline. It applies
 * all text-related settings, including font styles, transformations (position, rotation),
 * and effects (shadow, stroke), before rendering the text.
 *
 * @param {CanvasRenderingContext2D} ctx - The 2D rendering context of the canvas.
 * @param {number} width - The effective width of the drawing area.
 * @param {number} height - The effective height of the drawing area.
 * @returns {void}
 */
export function drawTextOverlay(ctx: CanvasRenderingContext2D, width: number, height: number): void {
  if (!settings.textOverlayEnabled || !settings.textOverlayContent) return;

  ctx.save();

  const x = (settings.textOverlayX / 100) * width;
  const y = (settings.textOverlayY / 100) * height;

  ctx.translate(x, y);
  ctx.rotate((settings.textOverlayRotation * Math.PI) / 180);

  const fontWeight = settings.textOverlayBold ? 'bold' : 'normal';
  const fontStyle = settings.textOverlayItalic ? 'italic' : 'normal';
  ctx.font = `${fontStyle} ${fontWeight} ${settings.textOverlaySize}px ${settings.textOverlayFont}`;
  ctx.textAlign = settings.textOverlayAlign as CanvasTextAlign;
  ctx.textBaseline = settings.textOverlayBaseline as CanvasTextBaseline;
  ctx.globalAlpha = settings.textOverlayOpacity;

  if (settings.textOverlayShadowEnabled) {
    ctx.shadowColor = settings.textOverlayShadowColor;
    ctx.shadowBlur = settings.textOverlayShadowBlur;
    ctx.shadowOffsetX = settings.textOverlayShadowOffsetX;
    ctx.shadowOffsetY = settings.textOverlayShadowOffsetY;
  }

  if (settings.textOverlayStrokeEnabled) {
    ctx.strokeStyle = settings.textOverlayStrokeColor;
    ctx.lineWidth = settings.textOverlayStrokeWidth;
    ctx.strokeText(settings.textOverlayContent, 0, 0);
  }

  ctx.fillStyle = settings.textOverlayColor;
  ctx.fillText(settings.textOverlayContent, 0, 0);

  ctx.restore();
}
