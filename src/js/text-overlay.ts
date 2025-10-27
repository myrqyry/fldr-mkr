// Text Overlay System
import { settings } from './state.ts';
import { drawIcon } from './drawing.ts';
import { saveSettings } from './utils.ts';
// Note: specific text overlay controls are accessed via document.getElementById fallbacks below.

// Common system fonts to detect
const COMMON_FONTS = [
  'Arial',
  'Arial Black',
  'Helvetica',
  'Helvetica Neue',
  'Times New Roman',
  'Times',
  'Georgia',
  'Courier New',
  'Courier',
  'Verdana',
  'Trebuchet MS',
  'Comic Sans MS',
  'Impact',
  'Lucida Console',
  'Lucida Sans Unicode',
  'Tahoma',
  'Palatino',
  'Palatino Linotype',
  'Garamond',
  'Bookman',
  'Century Gothic',
  'Franklin Gothic Medium',
  'Monaco',
  'Consolas',
  'Segoe UI',
  'Roboto',
  'Ubuntu',
  'Cantarell',
  'Open Sans',
  'Calibri',
  'Cambria',
  'Baskerville',
  'Optima',
  'Gill Sans',
  'Futura',
  'Rockwell',
  'Copperplate',
  'Brush Script MT',
];

// Reuse a single offscreen canvas and context for font detection to avoid
// creating many temporary canvases which can stress the GC on startup.
const _fontTestCanvas = document.createElement('canvas');
const _fontTestCtx = _fontTestCanvas.getContext('2d');

// Cache font availability to avoid repeated expensive checks.
const _fontAvailabilityCache = new Map<string, boolean>();
const _cachedAvailableFontsKey = 'fldr-mkr.availableFonts';
let _cachedAvailableFonts: string[] | null = null;

// Attempt to load persisted available fonts from sessionStorage to skip checks across reloads
try {
  const raw = sessionStorage.getItem(_cachedAvailableFontsKey);
  if (raw) {
    const parsed = JSON.parse(raw) as string[];
    if (Array.isArray(parsed)) {
      _cachedAvailableFonts = parsed;
      for (const f of parsed) _fontAvailabilityCache.set(f, true);
    }
  }
} catch (e) {
  // ignore storage errors
}
/**
 * Detects if a font is available on the user's system using the Font Loading API and canvas measurement.
 * @param {string} fontName - The name of the font to check.
 * @returns {Promise<boolean>} A promise that resolves to true if the font is available, false otherwise.
 */
async function isFontAvailable(fontName: string): Promise<boolean> {
  try {
    // Use the Font Loading API
    await document.fonts.load(`12px "${fontName}"`);
    // Check cache first
    if (_fontAvailabilityCache.has(fontName)) return _fontAvailabilityCache.get(fontName)!;

    // Use the shared test context
    if (!_fontTestCtx) return false;
    // Measure text width with a baseline font
    _fontTestCtx.font = '72px monospace';
    const baselineWidth = _fontTestCtx.measureText('abcdefghijklmnopqrstuvwxyz').width;

    // Measure with the test font (with monospace fallback)
    _fontTestCtx.font = `72px "${fontName}", monospace`;
    const testWidth = _fontTestCtx.measureText('abcdefghijklmnopqrstuvwxyz').width;

    const avail = baselineWidth !== testWidth;
    _fontAvailabilityCache.set(fontName, avail);
    return avail;
  } catch {
    return false;
  }
}

/**
 * Populates a select element with available system fonts.
 * @param {HTMLSelectElement} selectElement - The <select> element to populate with font options.
 */
async function populateSystemFonts(selectElement: HTMLSelectElement): Promise<void> {
  // If we have a cached available fonts list, use that to populate immediately
  if (_cachedAvailableFonts) {
    selectElement.innerHTML = '';
    _cachedAvailableFonts.forEach(font => {
      const option = document.createElement('option');
      option.value = font;
      option.textContent = font;
      option.style.fontFamily = font;
      selectElement.appendChild(option);
    });
    // Append separator & generic fonts
    if (_cachedAvailableFonts.length > 0) {
      const separator = document.createElement('option');
      separator.disabled = true;
      separator.textContent = '────────────────';
      selectElement.appendChild(separator);
    }
    const genericFonts = ['monospace', 'sans-serif', 'serif', 'cursive', 'fantasy'];
    genericFonts.forEach(font => {
      const option = document.createElement('option');
      option.value = font;
      option.textContent = font.charAt(0).toUpperCase() + font.slice(1);
      option.style.fontFamily = font;
      selectElement.appendChild(option);
    });
    return;
  }

  const availableFonts: string[] = [];

  // Check each common font (with memoized checks inside isFontAvailable)
  for (const font of COMMON_FONTS) {
    if (await isFontAvailable(font)) {
      availableFonts.push(font);
    }
  }

  // Persist the discovered set to sessionStorage to speed up future loads
  try {
    sessionStorage.setItem(_cachedAvailableFontsKey, JSON.stringify(availableFonts));
    _cachedAvailableFonts = availableFonts.slice();
  } catch (e) {
    // ignore storage errors
  }
  
  // Add generic font families at the end
  const genericFonts = ['monospace', 'sans-serif', 'serif', 'cursive', 'fantasy'];
  
  // Clear existing options
  selectElement.innerHTML = '';
  
  // Add available fonts
  availableFonts.forEach(font => {
    const option = document.createElement('option');
    option.value = font;
    option.textContent = font;
    option.style.fontFamily = font;
    selectElement.appendChild(option);
  });
  
  // Add separator
  if (availableFonts.length > 0) {
    const separator = document.createElement('option');
    separator.disabled = true;
    separator.textContent = '────────────────';
    selectElement.appendChild(separator);
  }
  
  // Add generic fonts
  genericFonts.forEach(font => {
    const option = document.createElement('option');
    option.value = font;
    option.textContent = font.charAt(0).toUpperCase() + font.slice(1);
    option.style.fontFamily = font;
    selectElement.appendChild(option);
  });
  
  // Set current value if it exists
  if (settings.textOverlayFont) {
    selectElement.value = settings.textOverlayFont;
  }
}

/**
 * Initializes the text overlay controls, sets their initial values from state, and attaches event listeners.
 */
export function initTextOverlay(): void {
  // Fallback to document queries in case dom-elements.ts doesn't export these specific controls
  const textToggle = (document.getElementById('textOverlayToggle') as HTMLInputElement) || null;
  const textControls = document.getElementById('textOverlayControls') as HTMLElement | null;
  const textContent = document.getElementById('textOverlayContent') as HTMLInputElement | null;
  const textFont = document.getElementById('textOverlayFont') as HTMLSelectElement | null;
  const textSize = document.getElementById('textOverlaySize') as HTMLInputElement | null;
  const textSizeValue = document.getElementById('textOverlaySizeValue') as HTMLElement | null;
  const textColor = document.getElementById('textOverlayColor') as HTMLInputElement | null;
  const textX = document.getElementById('textOverlayX') as HTMLInputElement | null;
  const textXValue = document.getElementById('textOverlayXValue') as HTMLElement | null;
  const textY = document.getElementById('textOverlayY') as HTMLInputElement | null;
  const textYValue = document.getElementById('textOverlayYValue') as HTMLElement | null;
  const textOpacity = document.getElementById('textOverlayOpacity') as HTMLInputElement | null;
  const textOpacityValue = document.getElementById('textOverlayOpacityValue') as HTMLElement | null;
  const textRotation = document.getElementById('textOverlayRotation') as HTMLInputElement | null;
  const textRotationValue = document.getElementById('textOverlayRotationValue') as HTMLElement | null;
  const textBold = document.getElementById('textOverlayBold') as HTMLInputElement | null;
  const textItalic = document.getElementById('textOverlayItalic') as HTMLInputElement | null;
  const textStrokeEnabled = document.getElementById('textOverlayStrokeEnabled') as HTMLInputElement | null;
  const textStrokeControls = document.getElementById('textStrokeControls') as HTMLElement | null;
  const textStrokeColor = document.getElementById('textOverlayStrokeColor') as HTMLInputElement | null;
  const textStrokeWidth = document.getElementById('textOverlayStrokeWidth') as HTMLInputElement | null;
  const textStrokeWidthValue = document.getElementById('textOverlayStrokeWidthValue') as HTMLElement | null;
  const textShadowToggle = document.getElementById('textOverlayShadowToggle') as HTMLInputElement | null;
  const textShadowControls = document.getElementById('textShadowControls') as HTMLElement | null;
  const textShadowColor = document.getElementById('textOverlayShadowColor') as HTMLInputElement | null;
  const textShadowBlur = document.getElementById('textOverlayShadowBlur') as HTMLInputElement | null;
  const textShadowBlurValue = document.getElementById('textOverlayShadowBlurValue') as HTMLElement | null;

  if (!textToggle) return;

  // Populate font selector with system fonts
  if (textFont) {
    // Lazy-populate fonts only when the user opens the select.
    // If we already discovered available fonts earlier, populate immediately.
    const doPopulate = async () => {
      await populateSystemFonts(textFont);
      if (settings.textOverlayFont) {
        try {
          textFont.value = settings.textOverlayFont;
        } catch {}
      }
    };

    if (_cachedAvailableFonts) {
      // fast-path
      void doPopulate();
    } else {
      // Populate on first user interaction (focus or mouse down)
      const onOpen = () => {
        void doPopulate();
      };
      textFont.addEventListener('focus', onOpen, { once: true });
      textFont.addEventListener('mousedown', onOpen, { once: true });
    }
  }

  // Initialize values from state
  textToggle.checked = settings.textOverlayEnabled;
  if (textControls) {
    textControls.classList.toggle('hidden', !settings.textOverlayEnabled);
  }
  if (textContent) textContent.value = settings.textOverlayContent;
  if (textFont) textFont.value = settings.textOverlayFont;
  if (textSize) textSize.value = settings.textOverlaySize.toString();
  if (textSizeValue) textSizeValue.textContent = settings.textOverlaySize.toString();
  if (textColor) textColor.value = settings.textOverlayColor;
  if (textX) textX.value = settings.textOverlayX.toString();
  if (textXValue) textXValue.textContent = settings.textOverlayX.toString();
  if (textY) textY.value = settings.textOverlayY.toString();
  if (textYValue) textYValue.textContent = settings.textOverlayY.toString();
  if (textOpacity) textOpacity.value = (settings.textOverlayOpacity * 100).toString();
  if (textOpacityValue) textOpacityValue.textContent = (settings.textOverlayOpacity * 100).toString();
  if (textRotation) textRotation.value = settings.textOverlayRotation.toString();
  if (textRotationValue) textRotationValue.textContent = settings.textOverlayRotation.toString();
  if (textBold) textBold.checked = settings.textOverlayBold;
  if (textItalic) textItalic.checked = settings.textOverlayItalic;
  if (textStrokeEnabled) textStrokeEnabled.checked = settings.textOverlayStrokeEnabled;
  if (textStrokeControls) {
    textStrokeControls.classList.toggle('hidden', !settings.textOverlayStrokeEnabled);
  }
  if (textStrokeColor) textStrokeColor.value = settings.textOverlayStrokeColor;
  if (textStrokeWidth) textStrokeWidth.value = settings.textOverlayStrokeWidth.toString();
  if (textStrokeWidthValue) textStrokeWidthValue.textContent = settings.textOverlayStrokeWidth.toString();
  if (textShadowToggle) textShadowToggle.checked = settings.textOverlayShadowEnabled;
  if (textShadowControls) {
    textShadowControls.classList.toggle('hidden', !settings.textOverlayShadowEnabled);
  }
  if (textShadowColor) textShadowColor.value = settings.textOverlayShadowColor;
  if (textShadowBlur) textShadowBlur.value = settings.textOverlayShadowBlur.toString();
  if (textShadowBlurValue) textShadowBlurValue.textContent = settings.textOverlayShadowBlur.toString();

  // Toggle text overlay
  textToggle.addEventListener('change', () => {
    settings.textOverlayEnabled = textToggle.checked;
    if (textControls) {
      textControls.classList.toggle('hidden', !textToggle.checked);
    }
    saveSettings();
    drawIcon();
  });

  // Text content
  if (textContent) {
    textContent.addEventListener('input', () => {
      settings.textOverlayContent = textContent.value;
      saveSettings();
      drawIcon();
    });
  }

  // Font family
  if (textFont) {
    textFont.addEventListener('change', () => {
      settings.textOverlayFont = textFont.value;
      saveSettings();
      drawIcon();
    });
  }

  // Font size
  if (textSize && textSizeValue) {
    textSize.addEventListener('input', () => {
      settings.textOverlaySize = parseFloat(textSize.value);
      textSizeValue.textContent = textSize.value;
      drawIcon();
    });
    textSize.addEventListener('change', saveSettings);
  }

  // Text color
  if (textColor) {
    textColor.addEventListener('input', () => {
      settings.textOverlayColor = textColor.value;
      drawIcon();
    });
    textColor.addEventListener('change', saveSettings);
  }

  // Position X
  if (textX && textXValue) {
    textX.addEventListener('input', () => {
      settings.textOverlayX = parseFloat(textX.value);
      textXValue.textContent = textX.value;
      drawIcon();
    });
    textX.addEventListener('change', saveSettings);
  }

  // Position Y
  if (textY && textYValue) {
    textY.addEventListener('input', () => {
      settings.textOverlayY = parseFloat(textY.value);
      textYValue.textContent = textY.value;
      drawIcon();
    });
    textY.addEventListener('change', saveSettings);
  }

  // Opacity
  if (textOpacity && textOpacityValue) {
    textOpacity.addEventListener('input', () => {
      settings.textOverlayOpacity = parseFloat(textOpacity.value) / 100;
      textOpacityValue.textContent = textOpacity.value;
      drawIcon();
    });
    textOpacity.addEventListener('change', saveSettings);
  }

  // Rotation
  if (textRotation && textRotationValue) {
    textRotation.addEventListener('input', () => {
      settings.textOverlayRotation = parseFloat(textRotation.value);
      textRotationValue.textContent = textRotation.value;
      drawIcon();
    });
    textRotation.addEventListener('change', saveSettings);
  }

  // Bold
  if (textBold) {
    textBold.addEventListener('change', () => {
      settings.textOverlayBold = textBold.checked;
      saveSettings();
      drawIcon();
    });
  }

  // Italic
  if (textItalic) {
    textItalic.addEventListener('change', () => {
      settings.textOverlayItalic = textItalic.checked;
      saveSettings();
      drawIcon();
    });
  }

  // Stroke enabled
  if (textStrokeEnabled && textStrokeControls) {
    textStrokeEnabled.addEventListener('change', () => {
      settings.textOverlayStrokeEnabled = textStrokeEnabled.checked;
      textStrokeControls.classList.toggle('hidden', !textStrokeEnabled.checked);
      saveSettings();
      drawIcon();
    });
  }

  // Stroke color
  if (textStrokeColor) {
    textStrokeColor.addEventListener('input', () => {
      settings.textOverlayStrokeColor = textStrokeColor.value;
      drawIcon();
    });
    textStrokeColor.addEventListener('change', saveSettings);
  }

  // Stroke width
  if (textStrokeWidth && textStrokeWidthValue) {
    textStrokeWidth.addEventListener('input', () => {
      settings.textOverlayStrokeWidth = parseFloat(textStrokeWidth.value);
      textStrokeWidthValue.textContent = textStrokeWidth.value;
      drawIcon();
    });
    textStrokeWidth.addEventListener('change', saveSettings);
  }

  // Shadow toggle
  if (textShadowToggle && textShadowControls) {
    textShadowToggle.addEventListener('change', () => {
      settings.textOverlayShadowEnabled = textShadowToggle.checked;
      textShadowControls.classList.toggle('hidden', !textShadowToggle.checked);
      saveSettings();
      drawIcon();
    });
  }

  // Shadow color
  if (textShadowColor) {
    textShadowColor.addEventListener('input', () => {
      settings.textOverlayShadowColor = textShadowColor.value;
      drawIcon();
    });
    textShadowColor.addEventListener('change', saveSettings);
  }

  // Shadow blur
  if (textShadowBlur && textShadowBlurValue) {
    textShadowBlur.addEventListener('input', () => {
      settings.textOverlayShadowBlur = parseFloat(textShadowBlur.value);
      textShadowBlurValue.textContent = textShadowBlur.value;
      drawIcon();
    });
    textShadowBlur.addEventListener('change', saveSettings);
  }
}

/**
 * Draws the text overlay onto the main canvas.
 * @param {CanvasRenderingContext2D} ctx - The canvas rendering context.
 * @param {number} width - The width of the canvas drawing area.
 * @param {number} height - The height of the canvas drawing area.
 */
export function drawTextOverlay(ctx: CanvasRenderingContext2D, width: number, height: number): void {
  if (!settings.textOverlayEnabled || !settings.textOverlayContent) return;

  ctx.save();

  // Calculate position
  const x = (settings.textOverlayX / 100) * width;
  const y = (settings.textOverlayY / 100) * height;

  // Move to position and rotate
  ctx.translate(x, y);
  ctx.rotate((settings.textOverlayRotation * Math.PI) / 180);

  // Set font
  const fontWeight = settings.textOverlayBold ? 'bold' : 'normal';
  const fontStyle = settings.textOverlayItalic ? 'italic' : 'normal';
  ctx.font = `${fontStyle} ${fontWeight} ${settings.textOverlaySize}px ${settings.textOverlayFont}`;
  ctx.textAlign = settings.textOverlayAlign as CanvasTextAlign;
  ctx.textBaseline = settings.textOverlayBaseline as CanvasTextBaseline;

  // Set opacity
  ctx.globalAlpha = settings.textOverlayOpacity;

  // Apply text shadow if enabled
  if (settings.textOverlayShadowEnabled) {
    ctx.shadowColor = settings.textOverlayShadowColor;
    ctx.shadowBlur = settings.textOverlayShadowBlur;
    ctx.shadowOffsetX = settings.textOverlayShadowOffsetX;
    ctx.shadowOffsetY = settings.textOverlayShadowOffsetY;
  }

  // Draw stroke if enabled
  if (settings.textOverlayStrokeEnabled) {
    ctx.strokeStyle = settings.textOverlayStrokeColor;
    ctx.lineWidth = settings.textOverlayStrokeWidth;
    ctx.strokeText(settings.textOverlayContent, 0, 0);
  }

  // Draw fill
  ctx.fillStyle = settings.textOverlayColor;
  ctx.fillText(settings.textOverlayContent, 0, 0);

  ctx.restore();
}
