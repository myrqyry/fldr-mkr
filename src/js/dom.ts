// Import GSAP for smooth animations
import { gsap } from 'gsap';
import { setMessage } from './utils.ts';
// Re-export setMessage so modules can import it from './dom' for convenience
export { setMessage };
import { renderGradientStopsUI } from './gradients.ts';
import * as domElements from './dom-elements.ts';
import { effects } from './effects.ts';

// Only pull the DOM elements used in this file
const {
  preEffectsGrid,
  postEffectsGrid,
  canvas,
  messageArea,
  fileNameDisplay,
  imageInput,
  shadowToggle,
  strokeWidthSlider,
  strokeWidthValue,
  cornerRadiusSlider,
  cornerRadiusValue,
  taperAmountSlider,
  taperAmountValue,
  frontOffsetYSlider,
  frontOffsetYValue,
  tabWidthSlider,
  tabWidthValue,
  tabOffsetSlider,
  tabOffsetValue,
  frontGradientAngle,
  frontGradientAngleValue,
  frontGradientSpread,
  frontGradientSpreadValue,
  frontGradientOffsetY,
  frontGradientOffsetYValue,
  backGradientAngle,
  backGradientAngleValue,
  backGradientSpread,
  backGradientSpreadValue,
  backGradientOffsetY,
  backGradientOffsetYValue,
  borderGradientAngle,
  borderGradientAngleValue,
  borderGradientSpread,
  borderGradientSpreadValue,
  borderGradientOffsetY,
  borderGradientOffsetYValue,
  highlightStrengthSlider,
  highlightStrengthValue,
  imageOpacitySlider,
  imageOpacityValue,
  imageFitSelect,
  blendModeSelect,
  imageBlurSlider,
  imageBlurValue,
  imageBrightnessSlider,
  imageBrightnessValue,
  imageContrastSlider,
  imageContrastValue,
  imageSaturationSlider,
  imageSaturationValue,
  imageScaleXSlider,
  imageScaleXValue,
  imageScaleYSlider,
  imageScaleYValue,
  imageOffsetXSlider,
  imageOffsetXValue,
  imageOffsetYSlider,
  imageOffsetYValue,
  imageSkewXSlider,
  imageSkewXValue,
  imageSkewYSlider,
  imageSkewYValue,
  imageSkewZSlider,
  imageSkewZValue,
  imageRotationSlider,
  imageRotationValue,
  shadowColorPicker,
  shadowBlurSlider,
  shadowBlurValue,
  shadowOffsetXSlider,
  shadowOffsetXValue,
  shadowOffsetYSlider,
  shadowOffsetYValue,
  shadowOpacitySlider,
  shadowOpacityValue,
  shadowSpreadSlider,
  shadowSpreadValue,
  effectControls,
  effectSettings,
} = domElements;

// Re-export DOM element references from a single module for convenience
export * from './dom-elements.ts';

import { drawIcon } from './drawing.ts';
import { settings, resetLoadedImage, setLoadedImage } from './state.ts';

/**
 * Animates the canvas entrance using GSAP.
 * Fades and scales the canvas into view.
 */
export function animateCanvasIn() {
  if (canvas) {
    gsap.fromTo(
      canvas,
      { opacity: 0, scale: 0.95 },
      { opacity: 1, scale: 1, duration: 0.6, ease: 'power2.out' }
    );
  }
}

/**
 * Animates the message area entrance using GSAP.
 * Slides up and fades in the message area.
 */
export function animateMessageArea() {
  if (messageArea) {
    gsap.fromTo(
      messageArea,
      { y: 20, opacity: 0 },
      { y: 0, opacity: 1, duration: 0.5, ease: 'power2.out' }
    );
  }
}
/**
 * Updates all UI controls (sliders, color pickers, etc.) to reflect the current state.
 * This function is crucial for ensuring the UI is in sync with the underlying settings object,
 * especially after loading a preset or resetting values.
 */
export function updateControlsFromState() {
  // Shape controls
  if (strokeWidthSlider) strokeWidthSlider.value = settings.borderWidth.toString();
  if (strokeWidthValue) strokeWidthValue.textContent = settings.borderWidth.toString();
  if (cornerRadiusSlider) cornerRadiusSlider.value = settings.cornerRadius.toString();
  if (cornerRadiusValue) cornerRadiusValue.textContent = settings.cornerRadius.toString();
  if (taperAmountSlider) taperAmountSlider.value = settings.taperAmount.toString();
  if (taperAmountValue) taperAmountValue.textContent = settings.taperAmount.toString();
  if (frontOffsetYSlider) frontOffsetYSlider.value = settings.frontPartOffsetY.toString();
  if (frontOffsetYValue) frontOffsetYValue.textContent = settings.frontPartOffsetY.toString();
  if (tabWidthSlider) tabWidthSlider.value = settings.dynamicTabWidth.toString();
  if (tabWidthValue) tabWidthValue.textContent = settings.dynamicTabWidth.toString();
  if (tabOffsetSlider) tabOffsetSlider.value = settings.dynamicTabOffset.toString();
  if (tabOffsetValue) tabOffsetValue.textContent = settings.dynamicTabOffset.toString();

  // Colors - Render dynamic UI
  renderGradientStopsUI('front');
  renderGradientStopsUI('back');
  renderGradientStopsUI('border');

  // Gradient controls
  if (frontGradientAngle) frontGradientAngle.value = settings.frontGradientAngle.toString();
  if (frontGradientAngleValue)
    frontGradientAngleValue.textContent = `${settings.frontGradientAngle}°`;
  if (frontGradientSpread) frontGradientSpread.value = settings.frontGradientSpread.toString();
  if (frontGradientSpreadValue)
    frontGradientSpreadValue.textContent = `${settings.frontGradientSpread}%`;
  if (frontGradientOffsetY) frontGradientOffsetY.value = settings.frontGradientOffsetY.toString();
  if (frontGradientOffsetYValue)
    frontGradientOffsetYValue.textContent = `${settings.frontGradientOffsetY}px`;

  if (backGradientAngle) backGradientAngle.value = settings.backGradientAngle.toString();
  if (backGradientAngleValue) backGradientAngleValue.textContent = `${settings.backGradientAngle}°`;
  if (backGradientSpread) backGradientSpread.value = settings.backGradientSpread.toString();
  if (backGradientSpreadValue)
    backGradientSpreadValue.textContent = `${settings.backGradientSpread}%`;
  if (backGradientOffsetY) backGradientOffsetY.value = settings.backGradientOffsetY.toString();
  if (backGradientOffsetYValue)
    backGradientOffsetYValue.textContent = `${settings.backGradientOffsetY}px`;

  if (borderGradientAngle) borderGradientAngle.value = settings.borderGradientAngle.toString();
  if (borderGradientAngleValue)
    borderGradientAngleValue.textContent = `${settings.borderGradientAngle}°`;
  if (borderGradientSpread) borderGradientSpread.value = settings.borderGradientSpread.toString();
  if (borderGradientSpreadValue)
    borderGradientSpreadValue.textContent = `${settings.borderGradientSpread}%`;
  if (borderGradientOffsetY)
    borderGradientOffsetY.value = settings.borderGradientOffsetY.toString();
  if (borderGradientOffsetYValue)
    borderGradientOffsetYValue.textContent = `${settings.borderGradientOffsetY}px`;

  // Image & effects
  if (highlightStrengthSlider)
    highlightStrengthSlider.value = String(settings.highlightStrength * 100);
  if (highlightStrengthValue)
    highlightStrengthValue.textContent = Math.round(settings.highlightStrength * 100).toString();
  if (imageOpacitySlider) imageOpacitySlider.value = String(settings.currentImageOpacity * 100);
  if (imageOpacityValue)
    imageOpacityValue.textContent = Math.round(settings.currentImageOpacity * 100).toString();
  if (imageFitSelect) imageFitSelect.value = settings.imageFit;
  if (blendModeSelect) blendModeSelect.value = settings.currentBlendMode;

  // Image filter controls
  const blur = settings.imageBlur ?? 0;
  if (imageBlurSlider) imageBlurSlider.value = blur.toString();
  if (imageBlurValue) imageBlurValue.textContent = blur.toString();

  const brightness = settings.imageBrightness ?? 100;
  if (imageBrightnessSlider) imageBrightnessSlider.value = brightness.toString();
  if (imageBrightnessValue) imageBrightnessValue.textContent = brightness.toString();

  const contrast = settings.imageContrast ?? 100;
  if (imageContrastSlider) imageContrastSlider.value = contrast.toString();
  if (imageContrastValue) imageContrastValue.textContent = contrast.toString();

  const saturation = settings.imageSaturation ?? 100;
  if (imageSaturationSlider) imageSaturationSlider.value = saturation.toString();
  if (imageSaturationValue) imageSaturationValue.textContent = saturation.toString();

  // Image transform controls
  const scaleX = settings.imageScaleX ?? 100;
  if (imageScaleXSlider) imageScaleXSlider.value = scaleX.toString();
  if (imageScaleXValue) imageScaleXValue.textContent = scaleX.toString();

  const scaleY = settings.imageScaleY ?? 100;
  if (imageScaleYSlider) imageScaleYSlider.value = scaleY.toString();
  if (imageScaleYValue) imageScaleYValue.textContent = scaleY.toString();

  const offsetX = settings.imageOffsetX ?? 0;
  if (imageOffsetXSlider) imageOffsetXSlider.value = offsetX.toString();
  if (imageOffsetXValue) imageOffsetXValue.textContent = offsetX.toString();

  const offsetY = settings.imageOffsetY ?? 0;
  if (imageOffsetYSlider) imageOffsetYSlider.value = offsetY.toString();
  if (imageOffsetYValue) imageOffsetYValue.textContent = offsetY.toString();

  const skewX = settings.imageSkewX ?? 0;
  if (imageSkewXSlider) imageSkewXSlider.value = skewX.toString();
  if (imageSkewXValue) imageSkewXValue.textContent = skewX.toString();

  const skewY = settings.imageSkewY ?? 0;
  if (imageSkewYSlider) imageSkewYSlider.value = skewY.toString();
  if (imageSkewYValue) imageSkewYValue.textContent = skewY.toString();

  const skewZ = settings.imageSkewZ ?? 0;
  if (imageSkewZSlider) imageSkewZSlider.value = skewZ.toString();
  if (imageSkewZValue) imageSkewZValue.textContent = skewZ.toString();

  const rotation = settings.imageRotation ?? 0;
  if (imageRotationSlider) imageRotationSlider.value = rotation.toString();
  if (imageRotationValue) imageRotationValue.textContent = rotation.toString();

  // Shadow controls
  if (shadowToggle) shadowToggle.checked = settings.dropShadowEnabled;
  if (shadowColorPicker) shadowColorPicker.value = settings.shadowColor;

  if (shadowBlurSlider) shadowBlurSlider.value = settings.shadowBlur.toString();
  if (shadowBlurValue) shadowBlurValue.textContent = settings.shadowBlur.toString();

  if (shadowOffsetXSlider) shadowOffsetXSlider.value = settings.shadowOffsetX.toString();
  if (shadowOffsetXValue) shadowOffsetXValue.textContent = settings.shadowOffsetX.toString();

  if (shadowOffsetYSlider) shadowOffsetYSlider.value = settings.shadowOffsetY.toString();
  if (shadowOffsetYValue) shadowOffsetYValue.textContent = settings.shadowOffsetY.toString();

  if (shadowOpacitySlider) shadowOpacitySlider.value = String(settings.shadowOpacity * 100);
  if (shadowOpacityValue)
    shadowOpacityValue.textContent = Math.round(settings.shadowOpacity * 100).toString();

  const shadowSpread = settings.shadowSpread ?? 0;
  if (shadowSpreadSlider) shadowSpreadSlider.value = shadowSpread.toString();
  if (shadowSpreadValue) shadowSpreadValue.textContent = shadowSpread.toString();
}

/**
 * Resets all image transform-related settings to their default values.
 * It updates the settings object, refreshes the UI controls, and redraws the icon.
 */
export function resetTransformValues() {
  // Reset scale controls
  if (imageScaleXSlider) {
    imageScaleXSlider.value = '100';
    if (imageScaleXValue) imageScaleXValue.textContent = '100';
    // Trigger change event to update settings
    imageScaleXSlider.dispatchEvent(new Event('input', { bubbles: true }));
  }
  if (imageScaleYSlider) {
    imageScaleYSlider.value = '100';
    if (imageScaleYValue) imageScaleYValue.textContent = '100';
    imageScaleYSlider.dispatchEvent(new Event('input', { bubbles: true }));
  }

  // Reset offset controls
  if (imageOffsetXSlider) {
    imageOffsetXSlider.value = '0';
    if (imageOffsetXValue) imageOffsetXValue.textContent = '0';
    imageOffsetXSlider.dispatchEvent(new Event('input', { bubbles: true }));
  }
  if (imageOffsetYSlider) {
    imageOffsetYSlider.value = '0';
    if (imageOffsetYValue) imageOffsetYValue.textContent = '0';
    imageOffsetYSlider.dispatchEvent(new Event('input', { bubbles: true }));
  }

  // Reset skew controls
  if (imageSkewXSlider) {
    imageSkewXSlider.value = '0';
    if (imageSkewXValue) imageSkewXValue.textContent = '0';
    imageSkewXSlider.dispatchEvent(new Event('input', { bubbles: true }));
  }
  if (imageSkewYSlider) {
    imageSkewYSlider.value = '0';
    if (imageSkewYValue) imageSkewYValue.textContent = '0';
    imageSkewYSlider.dispatchEvent(new Event('input', { bubbles: true }));
  }
  if (imageSkewZSlider) {
    imageSkewZSlider.value = '0';
    if (imageSkewZValue) imageSkewZValue.textContent = '0';
    imageSkewZSlider.dispatchEvent(new Event('input', { bubbles: true }));
  }

  // Reset rotation control
  if (imageRotationSlider) {
    imageRotationSlider.value = '0';
    if (imageRotationValue) imageRotationValue.textContent = '0';
    imageRotationSlider.dispatchEvent(new Event('input', { bubbles: true }));
  }

  // The canvas will be updated by the event listeners triggered above
}

/**
 * Handles the file input (from selection or drag-and-drop).
 * It validates the file type, reads the image data, and triggers the icon generation process.
 * @param {File | null} file - The file to be processed. Can be null if no file is selected.
 */
export function handleFile(file: File | null): void {
  const exportSvgButton = document.getElementById('exportSvgButton') as HTMLButtonElement | null;
  if (exportSvgButton) {
    exportSvgButton.disabled = true;
  }

  if (!file) {
    setMessage('No file provided.', 'error');
    return;
  }
  if (!file.type.startsWith('image/')) {
    setMessage('❌ Please select/drop an image file.', 'error');
    if (fileNameDisplay) fileNameDisplay.textContent = 'No file chosen';
    if (imageInput) imageInput.value = '';
    return;
  }
  if (fileNameDisplay) fileNameDisplay.textContent = file.name;
  setMessage('⏳ Loading image...', 'info');
  const reader = new FileReader();
  reader.onload = (e) => {
    const img = new Image();
    img.onload = () => {
      setLoadedImage(img, (e.target!.result as string).split(',')[1]);
      setMessage('✅ Image loaded. Generating icon...', 'success');
      drawIcon(); // Draw immediately after image loads
      const exportSvgButton = document.getElementById('exportSvgButton') as HTMLButtonElement | null;
      if (exportSvgButton) {
        exportSvgButton.disabled = false;
      }
    };
    img.onerror = () => {
      setMessage('❌ Error loading image data.', 'error');
      if (fileNameDisplay) fileNameDisplay.textContent = 'No file chosen';
      resetLoadedImage();
    };
    img.src = e.target!.result as string;
  };
  reader.onerror = () => {
    setMessage('❌ Error reading file.', 'error');
    if (fileNameDisplay) fileNameDisplay.textContent = 'No file chosen';
  };
  reader.readAsDataURL(file);
}

/**
 * Populates the pre- and post-effect grids with available effects.
 */
export function populateEffectGrids() {
    const preEffects = effects.filter(effect => effect.type === 'pre');
    const postEffects = effects.filter(effect => effect.type === 'post');

    if (preEffectsGrid) {
        preEffectsGrid.innerHTML = preEffects.map(effect => `
            <div class="effect-item" data-effect-id="${effect.id}">
                ${effect.name}
            </div>
        `).join('');
    }

    if (postEffectsGrid) {
        postEffectsGrid.innerHTML = postEffects.map(effect => `
            <div class="effect-item" data-effect-id="${effect.id}">
                ${effect.name}
            </div>
        `).join('');

        preEffectsGrid.querySelectorAll('.effect-item').forEach(item => {
            item.addEventListener('click', () => {
                const effectId = (item as HTMLElement).dataset.effectId;
                if (effectId) {
                    settings.activePreEffect = effectId;
                    renderEffectControls(effectId);
                    drawIcon();
                }
            });
        });
    }

    if (postEffectsGrid) {
        postEffectsGrid.innerHTML = postEffects.map(effect => `
            <div class="effect-item" data-effect-id="${effect.id}">
                ${effect.name}
            </div>
        `).join('');

        postEffectsGrid.querySelectorAll('.effect-item').forEach(item => {
            item.addEventListener('click', () => {
                const effectId = (item as HTMLElement).dataset.effectId;
                if (effectId) {
                    settings.activePostEffect = effectId;
                    renderEffectControls(effectId);
                    drawIcon();
                }
            });
        });
    }
}

export function renderEffectControls(effectId: string) {
    const effect = effects.find(e => e.id === effectId);
    if (!effect || !effectControls || !effectSettings) {
        if (effectControls) effectControls.style.display = 'none';
        return;
    }

  // Special-case UI for the Gemini AI effect
  if (effect.id === 'gemini-ai') {
    const SHAPE_ASPECT_RATIOS: Record<string, string> = {
      folder: '16:9',
      circle: '1:1',
      hexagon: '1:1',
      rectangle: '4:5',
      phone: '9:16',
    };
    const DEFAULT_ASPECT_RATIO = '1:1';

    effectSettings.innerHTML = `
      <div class="gemini-ui space-y-2">
        <label class="text-sm">Prompt</label>
        <input id="gemini-prompt-input" class="w-full p-2 rounded bg-[var(--bg0)] border" placeholder="Describe the image or edits you want" />
        <label class="text-sm">Mode</label>
        <select id="gemini-mode-select" class="w-full p-2 rounded bg-[var(--bg0)] border">
          <option value="generate">Generate</option>
          <option value="edit">Edit (use current canvas)</option>
        </select>
        <div class="flex gap-2">
          <button id="gemini-generate-btn" class="btn">Generate</button>
          <button id="gemini-accept-btn" class="btn" disabled>Accept</button>
        </div>
        <div id="gemini-status" class="text-sm text-[var(--subtext0)] mt-2"></div>
      </div>
    `;

    // Attach listeners after DOM populated
    setTimeout(() => {
      const promptInput = document.getElementById('gemini-prompt-input') as HTMLInputElement | null;
      const modeSelect = document.getElementById('gemini-mode-select') as HTMLSelectElement | null;
      const genBtn = document.getElementById('gemini-generate-btn') as HTMLButtonElement | null;
      const acceptBtn = document.getElementById('gemini-accept-btn') as HTMLButtonElement | null;
      const status = document.getElementById('gemini-status') as HTMLElement | null;

      if (!genBtn || !promptInput) return;

      genBtn.addEventListener('click', async () => {
        try {
          if (status) status.textContent = '⏳ Sending request...';
          genBtn.disabled = true;

          const mode = (modeSelect?.value) || 'generate';
          const prompt = promptInput.value || '';

          const payload: any = { prompt };
          if (mode === 'edit') {
            // capture current canvas as data URL and send as image
            const canvasEl = document.getElementById('outputCanvas') as HTMLCanvasElement | null;
            if (canvasEl) {
              const dataUrl = canvasEl.toDataURL('image/png');
              payload.images = [dataUrl];
            }
          }

          const aspectRatio =
            SHAPE_ASPECT_RATIOS[settings.currentShapeId] || DEFAULT_ASPECT_RATIO;
          payload.opts = {
            ...(payload.opts || {}),
            aspectRatio,
          };

          const { generateWithGemini } = await import('./gemini-client.ts');
          const resp = await generateWithGemini(payload as any);

          // resp.images is array of base64 strings
          if (resp.images && resp.images.length > 0) {
            // use the first returned image as preview
            const b64 = resp.images[0];
            // If it doesn't look like dataURL, create one
            const maybeDataUrl = b64.startsWith('data:') ? b64 : `data:image/png;base64,${b64}`;
            const img = new Image();
            img.onload = () => {
              // set the loaded image into the editor state but don't auto-accept
              // Use existing setLoadedImage to preserve state
              // setLoadedImage expects (img, rawBase64)
              const raw = maybeDataUrl.split(',')[1];
              // import state setter lazily to avoid circulars
              import('./state.ts').then(({ setLoadedImage }) => {
                setLoadedImage(img, raw);
                // redraw icon
                drawIcon();
                if (status) status.textContent = '✅ Image ready — click Accept to apply.';
                if (acceptBtn) acceptBtn.disabled = false;
              });
            };
            img.onerror = () => {
              if (status) status.textContent = '❌ Error loading generated image.';
            };
            img.src = maybeDataUrl;
          } else if (resp.texts && resp.texts.length) {
            if (status) status.textContent = resp.texts.join('\n');
          } else {
            if (status) status.textContent = 'No image returned.';
          }
        } catch (err) {
          console.error('Gemini UI error', err);
          const status = document.getElementById('gemini-status') as HTMLElement | null;
          if (status) status.textContent = `Error: ${String((err as any)?.message ?? err)}`;
        } finally {
          const genBtn = document.getElementById('gemini-generate-btn') as HTMLButtonElement | null;
          if (genBtn) genBtn.disabled = false;
        }
      });

      if (acceptBtn) {
        acceptBtn.addEventListener('click', () => {
          // Accept simply redraws with current loaded image (already set via setLoadedImage)
          drawIcon();
          acceptBtn.disabled = true;
          if (status) status.textContent = 'Applied.';
        });
      }
    }, 0);

    effectControls.style.display = 'block';
    return;
  }

  effectSettings.innerHTML = effect.controls.map(control => {
        const controlId = `effect-${effect.id}-${control.name.replace(/\s+/g, '-')}`;
        const value = settings.effectSettings?.[effect.id]?.[control.name] ?? control.default;

        if (control.type === 'slider') {
            return `
                <div class="advanced-control">
                    <label for="${controlId}" class="text-[var(--subtext0)] text-sm mb-1 flex items-center gap-2">
                        <span>${control.name}:</span>
                        <span id="${controlId}-value" class="font-bold text-[var(--text)]">${value}</span>
                    </label>
                    <input type="range" id="${controlId}" min="${control.min}" max="${control.max}" value="${value}" class="w-full">
                </div>
            `;
        }
        return '';
    }).join('');

    effect.controls.forEach(control => {
        const controlId = `effect-${effect.id}-${control.name.replace(/\s+/g, '-')}`;
        const input = document.getElementById(controlId) as HTMLInputElement;
        const valueDisplay = document.getElementById(`${controlId}-value`);

        if (input) {
            input.addEventListener('input', () => {
                if (!settings.effectSettings) {
                    settings.effectSettings = {};
                }
                if (!settings.effectSettings[effect.id]) {
                    settings.effectSettings[effect.id] = {};
                }
                settings.effectSettings[effect.id][control.name] = input.value;
                if (valueDisplay) {
                    valueDisplay.textContent = input.value;
                }
                drawIcon();
            });
        }
    });

    effectControls.style.display = 'block';
}
// --- Event Listeners (moved to events.js) ---
// document.addEventListener('DOMContentLoaded', () => { ... });
// imageInput.addEventListener('change', handleImageUpload);
// ... and all other event listeners ...

// --- Initialization (will be in events.js or a main app.js if created) ---
// loadSettings();
// updateControlsFromState();
// drawFolderIcon();
// updateCustomPresetsUI();
// ['front', 'back', 'border'].forEach(renderGradientStopsUI);
// renderShadowControls();
