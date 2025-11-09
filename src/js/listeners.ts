
import { BREAKPOINTS, DEFAULT_CANVAS_SIZES } from './constants';
import { logger } from './logger';
import { undo, redo } from './history';

// All interactive buttons and collapsible panels now have GSAP-powered Material 3 expressive animations and ripple effects.
// No markup changes needed for most buttons, as ripple is JS/CSS driven. Collapsible panels are now fully animated and accessible.
// Event handlers and listeners
/**
 * Sets up the event listener for the main shadow enable/disable toggle switch.
 */
import { updateControlsFromState, resetTransformValues, animateMessageArea } from './dom.ts';
import { drawIcon, getCanvasImageBase64 } from './drawing.ts';
import { shapeRegistry } from './shapes.ts';
import { shadowToggle } from './dom-elements.ts';
import { stateManager } from './state.ts';
import { renderGradientStopsUI, updateGradientPreview } from './gradients.ts';
type GradientType = 'front' | 'back' | 'border';
import { renderShadowControls } from './shadow.ts';
import { updateCustomPresetsUI, loadPreset, saveCurrentAsPreset, importPreset, exportPreset } from './presets.ts';
import { debounce, setMessage } from './utils.ts';
import { setupHarmonyControls } from './harmony.ts';
import { setupGeminiApiControls, generateImage } from './gemini-api.ts';
import { downloadIcon } from './download.ts';
import { exportToSvg } from './svg-export.ts';
import { downloadGif } from './animation.ts';
import { batchGenerate } from './batch.ts';

// Setup shadow toggle functionality
/**
 * Sets up the event listener for the main shadow enable/disable toggle switch.
 */
function setupShadowToggle() {
  try {
    logger.log('🔧 Setting up shadow toggle...');

    const toggle = shadowToggle;
    if (!toggle) {
      logger.error('❌ Shadow toggle element not found!');
      return;
    }

    // Set initial state
    toggle.checked = stateManager.getState().settings.dropShadowEnabled;

    // Helper to update state
    function setShadowEnabled(val: boolean) {
      try {
        stateManager.updateSettings({ dropShadowEnabled: val });
        if (toggle) toggle.checked = val;
        renderShadowControls();
        drawIcon();
        logger.log(`🔔 Shadow ${val ? 'enabled' : 'disabled'}`);
      } catch (error) {
        logger.error('Error updating shadow settings:', error);
        setMessage('❌ Failed to update shadow settings.', 'error');
      }
    }

    // Add event listener
    toggle.addEventListener('change', () => {
      setShadowEnabled(toggle.checked);
    });

    logger.log('✅ Shadow toggle setup complete');
  } catch (error) {
    logger.error('Error setting up shadow toggle:', error);
    setMessage('❌ Failed to initialize shadow controls.', 'error');
  }
}

/**
 * Sets up event listeners for gradient control sliders (angle, spread, offset) for front, back, and border gradients.
 * Updates the UI values, settings, and triggers preview updates and icon redraws.
 */
export function setupGradientControls() {
  try {
    logger.log('🔧 Setting up gradient control listeners...');

    // Setup gradient angle, spread and offset sliders for each gradient section
    ['front', 'back', 'border'].forEach((rawType) => {
      try {
        const type = rawType as GradientType;
        const angleSlider = document.getElementById(
          `${type}GradientAngle`
        ) as HTMLInputElement | null;
        const spreadSlider = document.getElementById(
          `${type}GradientSpread`
        ) as HTMLInputElement | null;
        const offsetSlider = document.getElementById(
          `${type}GradientOffsetY`
        ) as HTMLInputElement | null;

        if (angleSlider) {
          const angleValueEl = document.getElementById(`${type}GradientAngleValue`);
          angleSlider.addEventListener('input', () => {
            try {
              if (angleValueEl) angleValueEl.textContent = `${angleSlider.value}°`;
              stateManager.updateSettings({ [`${type}GradientAngle`]: parseInt(angleSlider.value, 10) });
              updateGradientPreview(type); // Update preview immediately
              drawIcon();
            } catch (error) {
              console.error(`Error updating ${type} gradient angle:`, error);
            }
          });
        }

        if (spreadSlider) {
          const spreadValueEl = document.getElementById(`${type}GradientSpreadValue`);
          spreadSlider.addEventListener('input', () => {
            try {
              if (spreadValueEl) spreadValueEl.textContent = `${spreadSlider.value}%`;
              stateManager.updateSettings({ [`${type}GradientSpread`]: parseInt(spreadSlider.value, 10) });
              updateGradientPreview(type); // Update preview immediately
              drawIcon();
            } catch (error) {
              console.error(`Error updating ${type} gradient spread:`, error);
            }
          });
        }

        if (offsetSlider) {
          const offsetValueEl = document.getElementById(`${type}GradientOffsetYValue`);
          offsetSlider.addEventListener('input', () => {
            try {
              if (offsetValueEl) offsetValueEl.textContent = `${offsetSlider.value}px`;
              stateManager.updateSettings({ [`${type}GradientOffsetY`]: parseInt(offsetSlider.value, 10) });
              updateGradientPreview(type); // Update preview immediately
              drawIcon();
            } catch (error) {
              console.error(`Error updating ${type} gradient offset:`, error);
            }
          });
        }
      } catch (error) {
        console.error(`Error setting up gradient controls:`, error);
      }
    });

    // Initialize all gradient previews
    setupGradientPreviews();

    logger.log('✅ Gradient control listeners setup complete');
  } catch (error) {
    console.error('Error setting up gradient controls:', error);
    setMessage('❌ Failed to initialize gradient controls.', 'error');
  }
}

/**
 * Initializes the gradient preview swatches for all gradient types.
 */
function setupGradientPreviews() {
  logger.log('🔧 Setting up gradient previews...');
  ['front', 'back', 'border'].forEach((rawType) => {
    updateGradientPreview(rawType as GradientType);
  });
  logger.log('✅ Gradient previews setup complete');
}

import { initCollapsibleMenus } from './ui/collapsible';

import { setupMaterialRipple } from './ui/ripple';
import {
  applyHoverAnimation,
  removeHoverAnimation,
  applyPressAnimation,
  removePressAnimation,
  setupInputAnimations
} from './ui/animations';

function setupInteractiveElementAnimations() {
  const interactiveElements = document.querySelectorAll('.action-button, .preset-button, .gemini-button, .collapsible, .shape-tab, .effect-tab');
  interactiveElements.forEach(element => {
    const htmlElement = element as HTMLElement;
    htmlElement.classList.add('interactive-element');

    htmlElement.addEventListener('mouseenter', () => applyHoverAnimation(htmlElement));
    htmlElement.addEventListener('mouseleave', () => removeHoverAnimation(htmlElement));
    htmlElement.addEventListener('mousedown', () => applyPressAnimation(htmlElement));
    htmlElement.addEventListener('mouseup', () => removePressAnimation(htmlElement));
    htmlElement.addEventListener('focus', () => applyHoverAnimation(htmlElement));
    htmlElement.addEventListener('blur', () => removeHoverAnimation(htmlElement));
  });
}

function setupFormInputAnimations() {
  const inputs = document.querySelectorAll('input[type="text"], input[type="password"], textarea');
  inputs.forEach(input => {
    const inputElement = input as HTMLInputElement | HTMLTextAreaElement;
    const label = document.querySelector(`label[for="${inputElement.id}"]`) as HTMLLabelElement;
    if (label) {
      setupInputAnimations(inputElement, label);
    }
  });
}

// --- Move all event listeners from script.js here ---

import { setupFileHandling, updateAIColorsButtonState } from './features/file-handling';
import { renderEffectControls } from './dom.ts';

// Generic Control Listeners for non-color controls
/**
 * A helper function to set up a debounced event listener for a slider control.
 * @param {string} sliderId - The ID of the slider input element.
 * @param {string} valueDisplayId - The ID of the element that displays the slider's value.
 * @param {string} settingKey - The key in the settings object to update.
 * @param {boolean} [isPercent=false] - Whether the value should be treated as a percentage.
 */
function setupSimpleSliderListener(
  sliderId: string,
  valueDisplayId: string,
  settingKey: string,
  isPercent = false
) {
  const slider = document.getElementById(sliderId);
  const valueDisplay = document.getElementById(valueDisplayId);
  if (slider && valueDisplay) {
    const debouncedUpdate = debounce(() => {
      const sliderEl = slider as HTMLInputElement;
      valueDisplay.textContent = sliderEl.value;
      stateManager.updateSettings({ [settingKey]: isPercent ? parseInt(sliderEl.value) / 100 : parseInt(sliderEl.value) });
      drawIcon();
    }, 100); // 100ms debounce

    slider.addEventListener('input', debouncedUpdate);
  }
}

/**
 * Sets up event listeners for various control sliders and selects (shape, image, effects, shadow).
 * Updates settings and triggers icon redraws on input changes.
 */
export function setupControlListeners() {
  // Shape controls
  setupSimpleSliderListener('strokeWidthSlider', 'strokeWidthValue', 'borderWidth');
  setupSimpleSliderListener('cornerRadiusSlider', 'cornerRadiusValue', 'cornerRadius');
  setupSimpleSliderListener('taperAmountSlider', 'taperAmountValue', 'taperAmount');
  setupSimpleSliderListener('frontOffsetYSlider', 'frontOffsetYValue', 'frontPartOffsetY');
  setupSimpleSliderListener('tabWidthSlider', 'tabWidthValue', 'dynamicTabWidth');
  setupSimpleSliderListener('tabOffsetSlider', 'tabOffsetValue', 'dynamicTabOffset');
  setupSimpleSliderListener('spineWidthSlider', 'spineWidthValue', 'spineWidth');
  setupSimpleSliderListener('flapHeightSlider', 'flapHeightValue', 'flapHeight');

  // Image & Effects controls
  setupSimpleSliderListener('imageOpacitySlider', 'imageOpacityValue', 'currentImageOpacity', true);
  setupSimpleSliderListener(
    'highlightStrengthSlider',
    'highlightStrengthValue',
    'highlightStrength',
    true
  );

  // Image Adjustment controls (blur, brightness, contrast, saturation)
  setupSimpleSliderListener('imageBlurSlider', 'imageBlurValue', 'imageBlur');
  setupSimpleSliderListener('imageBrightnessSlider', 'imageBrightnessValue', 'imageBrightness');
  setupSimpleSliderListener('imageContrastSlider', 'imageContrastValue', 'imageContrast');
  setupSimpleSliderListener('imageSaturationSlider', 'imageSaturationValue', 'imageSaturation');

  // Image Transform Controls
  setupSimpleSliderListener('imageScaleXSlider', 'imageScaleXValue', 'imageScaleX');
  setupSimpleSliderListener('imageScaleYSlider', 'imageScaleYValue', 'imageScaleY');
  setupSimpleSliderListener('imageOffsetXSlider', 'imageOffsetXValue', 'imageOffsetX');
  setupSimpleSliderListener('imageOffsetYSlider', 'imageOffsetYValue', 'imageOffsetY');
  setupSimpleSliderListener('imageSkewXSlider', 'imageSkewXValue', 'imageSkewX');
  setupSimpleSliderListener('imageSkewYSlider', 'imageSkewYValue', 'imageSkewY');
  setupSimpleSliderListener('imageSkewZSlider', 'imageSkewZValue', 'imageSkewZ');
  setupSimpleSliderListener('imageRotationSlider', 'imageRotationValue', 'imageRotation');

  // Shadow controls
  setupSimpleSliderListener('shadowBlurSlider', 'shadowBlurValue', 'shadowBlur');
  setupSimpleSliderListener('shadowOffsetXSlider', 'shadowOffsetXValue', 'shadowOffsetX');
  setupSimpleSliderListener('shadowOffsetYSlider', 'shadowOffsetYValue', 'shadowOffsetY');
  setupSimpleSliderListener('shadowOpacitySlider', 'shadowOpacityValue', 'shadowOpacity', true);

  // Select and checkbox controls
  const imageFitSelect = document.getElementById('imageFitSelect');
  const blendModeSelect = document.getElementById('blendModeSelect');
  const shadowColorPicker = document.getElementById('shadowColorPicker');
  const imageWarpModeSelect = document.getElementById('imageWarpMode') as HTMLSelectElement;
  const imageFolderAlignmentCheckbox = document.getElementById('imageFolderAlignment') as HTMLInputElement;

  if (imageWarpModeSelect) {
    imageWarpModeSelect.addEventListener('change', () => {
      stateManager.updateSettings({ imageWarpMode: imageWarpModeSelect.value });
      drawIcon();
    });
  }

  if (imageFolderAlignmentCheckbox) {
    imageFolderAlignmentCheckbox.addEventListener('change', () => {
      stateManager.updateSettings({ imageFolderAlignment: imageFolderAlignmentCheckbox.checked });
      drawIcon();
    });
  }

  [imageFitSelect, blendModeSelect, shadowColorPicker].forEach((el) => {
    if (el) {
      const eventType =
        el.tagName === 'SELECT' || (el as HTMLInputElement).type === 'checkbox'
          ? 'change'
          : 'input';
      el.addEventListener(eventType, () => {
        if (el.id === 'imageFitSelect') stateManager.updateSettings({ imageFit: (el as HTMLSelectElement).value });
        else if (el.id === 'blendModeSelect')
          stateManager.updateSettings({ currentBlendMode: (el as HTMLSelectElement).value });
        else if (el.id === 'shadowColorPicker')
          stateManager.updateSettings({ shadowColor: (el as HTMLInputElement).value });
        drawIcon();
      });
    }
  });
}

/**
 * Sets up event listeners for preset selection, loading, and saving functionality.
 * Enables/disables buttons based on selection state.
 */
export function setupPresetListeners() {
  const presetSelect = document.getElementById('presetSelect');
  const loadPresetButton = document.getElementById('loadPresetButton');
  const savePresetButton = document.getElementById('savePresetButton');

  if (presetSelect) {
    presetSelect.addEventListener('change', () => {
      if (loadPresetButton) {
        (loadPresetButton as HTMLButtonElement).disabled = !(presetSelect as HTMLSelectElement)
          .value;
      }
    });
  }

  if (loadPresetButton) {
    loadPresetButton.addEventListener('click', () => {
      if (presetSelect && (presetSelect as HTMLSelectElement).value) {
        loadPreset((presetSelect as HTMLSelectElement).value);
      } else {
        setMessage('Please select a preset to load.', 'default');
      }
    });
  }

  if (savePresetButton) {
    savePresetButton.addEventListener('click', () => {
      saveCurrentAsPreset();
    });
  }

  const importPresetButton = document.getElementById('importPresetButton');
  if (importPresetButton) {
    importPresetButton.addEventListener('click', () => {
      importPreset();
    });
  }

  const exportPresetButton = document.getElementById('exportPresetButton');
  if (exportPresetButton) {
    exportPresetButton.addEventListener('click', () => {
      exportPreset();
    });
  }
}

/**
 * Sets up the split Load / Generate button in the main action row.
 * Primary area performs the current mode; toggle flips between modes.
 */
export function setupLoadGenerateSplit() {
  try {
    const container = document.getElementById('loadGenerateSplit') as HTMLElement | null;
    const primaryBtn = document.getElementById('splitPrimaryBtn') as HTMLButtonElement | null;
    const toggleBtn = document.getElementById('splitToggleBtn') as HTMLButtonElement | null;
    const primaryText = document.getElementById('splitPrimaryText') as HTMLElement | null;
    const imageInputEl = document.getElementById('imageInput') as HTMLInputElement | null;

    if (!container || !primaryBtn || !toggleBtn || !primaryText) return;

    // Default mode is 'load'
    if (!container.dataset.mode) container.dataset.mode = 'load';

    function setMode(mode: 'load' | 'generate') {
      container.dataset.mode = mode;
      primaryText.textContent = mode === 'load' ? 'Load Image' : 'Generate Image';
      toggleBtn.setAttribute('aria-pressed', String(mode === 'generate'));
      // Update visual hint on container
      if (mode === 'generate') container.setAttribute('data-mode', 'generate');
      else container.setAttribute('data-mode', 'load');
    }

    // Toggle click switches the mode
    toggleBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      const newMode = container.dataset.mode === 'load' ? 'generate' : 'load';
      setMode(newMode as 'load' | 'generate');
    });

    // Primary action: either open file picker or open Gemini generate UI
    primaryBtn.addEventListener('click', async (e) => {
      e.preventDefault();
      const mode = (container.dataset.mode as 'load' | 'generate') || 'load';
      if (mode === 'load') {
        if (imageInputEl) {
          imageInputEl.click();
        } else {
          setMessage('❌ File picker not available.', 'error');
        }
        return;
      }

      // Generate mode: open the Effects panel and render the Gemini UI
      try {
        // Try to open the Effects collapsible if present
        const effectsCollapsible = document.querySelector('.settings-effects') as HTMLElement | null;
        if (effectsCollapsible && !effectsCollapsible.classList.contains('active')) {
          effectsCollapsible.click();
        }

        // Render the Gemini AI controls (dom.ts exposes renderEffectControls)
        renderEffectControls('gemini-ai');

        // Focus the prompt input if present
        setTimeout(() => {
          const prompt = document.getElementById('gemini-prompt-input') as HTMLInputElement | null;
          if (prompt) prompt.focus();
        }, 150);
      } catch (err) {
        console.error('Error opening Gemini UI', err);
        setMessage('❌ Gemini generation not available. Make sure AI is enabled in settings.', 'error');
      }
    });

    // Keyboard accessibility: Enter on container triggers primary action
    container.addEventListener('keydown', (ev) => {
      const k = ev as KeyboardEvent;
      if (k.key === 'Enter' || k.key === ' ') {
        k.preventDefault();
        primaryBtn.click();
      }
    });

    // Initialize visual mode
    setMode(container.dataset.mode === 'generate' ? 'generate' : 'load');
  } catch (error) {
    console.error('Failed to initialize Load/Generate split button', error);
  }
}

/**
 * Sets up the standalone Generate button in the main action row.
 * When clicked it opens the Effects collapsible and renders the Gemini AI controls.
 */
export function setupGenerateButton() {
  try {
    const btn = document.getElementById('generateImageBtn') as HTMLButtonElement | null;
    const promptInput = document.getElementById('imageGenerationPrompt') as HTMLInputElement | null;
    if (!btn || !promptInput) return;

    btn.addEventListener('click', async (e) => {
      e.preventDefault();
      setMessage('Generating image...', 'info');
      try {
        const prompt = promptInput.value.trim();
        if (!prompt) {
          setMessage('Please enter a prompt for image generation.', 'warning');
          return;
        }

        const currentImageBase64 = getCanvasImageBase64(); // Get current image from canvas if available
        const images = currentImageBase64 ? [currentImageBase64] : [];

        const result = await generateImage(prompt, images);

        if (result.images && result.images.length > 0) {
          // Assuming the first image is the one to display
          const generatedImageBase64 = result.images[0];
          // Update the state with the new image
          stateManager.updateState((prevState) => ({
            ...prevState,
            loadedImage: {
              ...prevState.loadedImage,
              dataURL: `data:image/png;base64,${generatedImageBase64}`,
              // You might need to update width/height if the generated image has different dimensions
            },
          }));
          drawIcon(); // Redraw the icon with the new image
          setMessage('Image generated successfully!', 'success');
        } else if (result.texts && result.texts.length > 0) {
          setMessage(`Generated text: ${result.texts[0]}`, 'info');
        } else {
          setMessage('No image or text generated.', 'warning');
        }
      } catch (err: any) {
        console.error('Error generating image:', err);
        setMessage(`❌ Error generating image: ${err.message}`, 'error');
      }
    });
  } catch (error) {
    console.error('Failed to set up Generate button', error);
  }
}

/**
 * Sets up event listeners for enhanced features like randomize colors, AI suggestions, reset, copy/paste settings.
 * Includes animation triggers for message area.
 */
export function setupEnhancedFeatures() {
  // Enhanced Features Event Listeners
  const randomizeColorsBtn = document.getElementById('randomizeColorsBtn');
  const suggestColorsBtn = document.getElementById('suggestColorsFromImageButton');
  const suggestColorsFromPromptBtn = document.getElementById('suggestColorsFromPromptButton');
  const resetToDefaultBtn = document.getElementById('resetToDefaultBtn');
  const copySettingsBtn = document.getElementById('copySettingsBtn');
  const pasteSettingsBtn = document.getElementById('pasteSettingsBtn');
  const resetTransformBtn = document.getElementById('resetTransformBtn');
  const undoButton = document.getElementById('undoButton');
  const redoButton = document.getElementById('redoButton');
  const exportSvgButton = document.getElementById('exportSvgButton');

  if (exportSvgButton) {
    exportSvgButton.addEventListener('click', () => {
      const svgString = exportToSvg(stateManager.getState().settings);
      const blob = new Blob([svgString], { type: 'image/svg+xml' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${stateManager.getState().settings.currentShapeId}-icon.svg`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    });
  }

  if (randomizeColorsBtn)
    randomizeColorsBtn.addEventListener('click', () => {
      randomizeColors();
      animateMessageArea();
    });
  if (suggestColorsBtn)
    suggestColorsBtn.addEventListener('click', async () => {
      await suggestColorsFromImageButton();
      animateMessageArea();
    });
  if (suggestColorsFromPromptBtn)
    suggestColorsFromPromptBtn.addEventListener('click', async () => {
        await suggestColorsFromPromptButton();
        animateMessageArea();
    });
  if (resetToDefaultBtn)
    resetToDefaultBtn.addEventListener('click', () => {
      resetToDefault();
      animateMessageArea();
    });
  if (copySettingsBtn)
    copySettingsBtn.addEventListener('click', () => {
      copySettings();
      animateMessageArea();
    });
  if (pasteSettingsBtn)
    pasteSettingsBtn.addEventListener('click', async () => {
      await pasteSettings();
      animateMessageArea();
    });
  if (resetTransformBtn) resetTransformBtn.addEventListener('click', resetTransformValues);
  if (undoButton)
    undoButton.addEventListener('click', () => {
      undo();
      animateMessageArea();
    });
  if (redoButton)
    redoButton.addEventListener('click', () => {
      redo();
      animateMessageArea();
    });
  const downloadButtonEl = document.getElementById('downloadButton');
  if (downloadButtonEl) {
    downloadButtonEl.addEventListener('click', () => {
      downloadIcon();
      animateMessageArea();
    });
  }

  const downloadGifButton = document.getElementById('downloadGifButton');
  if (downloadGifButton) {
    downloadGifButton.addEventListener('click', () => {
      downloadGif();
      animateMessageArea();
    });
  }

  const animationFramesSlider = document.getElementById('animationFrames');
  const animationFramesValue = document.getElementById('animationFramesValue');
  if (animationFramesSlider && animationFramesValue) {
    animationFramesSlider.addEventListener('input', () => {
      animationFramesValue.textContent = (animationFramesSlider as HTMLInputElement).value;
    });
  }

  const animationDelaySlider = document.getElementById('animationDelay');
  const animationDelayValue = document.getElementById('animationDelayValue');
  if (animationDelaySlider && animationDelayValue) {
    animationDelaySlider.addEventListener('input', () => {
      animationDelayValue.textContent = `${(animationDelaySlider as HTMLInputElement).value}ms`;
    });
  }

  const batchGenerateButton = document.getElementById('batchGenerateButton');
  if (batchGenerateButton) {
    batchGenerateButton.addEventListener('click', () => {
      batchGenerate();
      animateMessageArea();
    });
  }

  updateAIColorsButtonState();
}

import {
  randomizeColors,
  suggestColorsFromImageButton,
  suggestColorsFromPromptButton,
  resetToDefault,
  copySettings,
  pasteSettings,
} from './features/actions';

// Listen for Gemini API key changes to update button state
window.addEventListener('geminiApiKeyChanged', updateAIColorsButtonState);

import { setupKeyboardShortcuts } from './features/keyboard-shortcuts';

// Update canvas size based on screen size
/**
 * Dynamically updates the canvas dimensions based on the viewport width.
 */
function updateCanvasSize() {
  const canvas = document.getElementById('outputCanvas');
  const placeholder = document.getElementById('canvasPlaceholder');
  const overlay = document.getElementById('canvasOverlay');

  if (!canvas || !placeholder) return;

  let width, height;
  if (window.innerWidth <= BREAKPOINTS.small) {
    ({ width, height } = DEFAULT_CANVAS_SIZES.small);
  } else if (window.innerWidth <= BREAKPOINTS.medium) {
    ({ width, height } = DEFAULT_CANVAS_SIZES.medium);
  } else if (window.innerWidth >= BREAKPOINTS.large) {
    ({ width, height } = DEFAULT_CANVAS_SIZES.large);
  } else {
    ({ width, height } = DEFAULT_CANVAS_SIZES.default);
  }

  // Prefer using the placeholder's rendered size so CSS constraints (max-width/max-height)
  // are respected. This avoids cases where the canvas is sized larger than its container
  // and then visually overflows / gets cropped.
  const rect = placeholder.getBoundingClientRect();
  const dpr = window.devicePixelRatio || 1;

  // Compute pixel-backed canvas size using devicePixelRatio for crisp rendering
  const targetWidth = Math.floor(rect.width * dpr) || Math.floor(width * dpr);
  const targetHeight = Math.floor(rect.height * dpr) || Math.floor(height * dpr);

  (canvas as HTMLCanvasElement).width = targetWidth;
  (canvas as HTMLCanvasElement).height = targetHeight;

  // CSS size should match the placeholder's layout size (not the pixel backing)
  const cssWidth = Math.floor(rect.width) || Math.floor(width);
  const cssHeight = Math.floor(rect.height) || Math.floor(height);
  canvas.style.width = `${cssWidth}px`;
  canvas.style.height = `${cssHeight}px`;

  // Ensure the placeholder/overlay reflect the actual layout size as well
  placeholder.style.width = `${cssWidth}px`;
  placeholder.style.height = `${cssHeight}px`;
  if (overlay) {
    overlay.style.width = `${cssWidth}px`;
    overlay.style.height = `${cssHeight}px`;
  }

  // Add defensive max sizing on the canvas element so CSS rules can't be bypassed
  canvas.style.maxWidth = '100%';
  canvas.style.maxHeight = '100%';

  // Redraw if canvas is visible and has content
  if (!canvas.classList.contains('hidden') && stateManager.getState().loadedImage) {
    setTimeout(() => drawIcon(), 100);
  }
}

// Enhanced accessibility features
/**
 * Enhances accessibility by adding ARIA attributes and ensuring keyboard focus styles.
 */
function enhanceAccessibility() {
  // Add ARIA labels to controls
  const controls = document.querySelectorAll('input, button, select');
  controls.forEach((control) => {
    if (!control.getAttribute('aria-label') && !control.getAttribute('aria-labelledby')) {
      const label =
        control.previousElementSibling?.textContent ||
        control.parentElement?.textContent ||
        (control as HTMLInputElement).title ||
        (control as HTMLInputElement).placeholder;
      if (label) {
        control.setAttribute('aria-label', label.trim());
      }
    }
  });

  // Add focus indicators
  const style = document.createElement('style');
  style.textContent = `
        input:focus, button:focus, select:focus {
            outline: 2px solid var(--blue) !important;
            outline-offset: 2px !important;
        }
        
        .collapsible:focus {
            background-color: var(--surface2) !important;
        }
    `;
  document.head.appendChild(style);
}

export function initializeApp() {
  console.log('🚀 Initializing application...');
  try {
    console.log('Updating controls from state...');
    updateControlsFromState();
    console.log('✅ Controls updated');
  } catch (e) {
    console.error('❌ Error updating controls:', (e as Error).message);
  }

  try {
    console.log('Updating custom presets UI...');
    updateCustomPresetsUI();
    console.log('✅ Custom presets UI updated');
  } catch (e) {
    console.error('❌ Error updating custom presets UI:', (e as Error).message);
  }

  try {
    console.log('Setting up gradient controls...');
    setupGradientControls();
    console.log('✅ Gradient controls setup complete');
  } catch (e) {
    console.error('❌ Error setting up gradient controls:', (e as Error).message);
  }

  try {
    console.log('Rendering gradient stops UI...');
    ['front', 'back', 'border'].forEach((type) => renderGradientStopsUI(type));
    console.log('✅ Gradient stops UI rendered');
  } catch (e) {
    console.error('❌ Error rendering gradient stops UI:', (e as Error).message);
  }

  try {
    console.log('Initializing shadow controls...');
    setupShadowToggle(); // Use local function instead of importing one
    renderShadowControls();
    console.log('✅ Shadow controls initialized');
  } catch (e) {
    console.error('❌ Error initializing shadow controls:', (e as Error).message);
  }

  try {
    console.log('Setting up color harmony controls...');
    setupHarmonyControls();
    console.log('✅ Color harmony controls setup complete');
  } catch (e) {
    console.error('❌ Error setting up color harmony controls:', (e as Error).message);
  }

  try {
    console.log('Setting up Gemini API controls...');
    setupGeminiApiControls();
    console.log('✅ Gemini API controls setup complete');
  } catch (e) {
    console.error('❌ Error setting up Gemini API controls:', (e as Error).message);
  }

  try {
    console.log('Drawing folder icon...');
    drawIcon();
    console.log('✅ Folder icon drawn');
  } catch (e) {
    console.error('❌ Error drawing folder icon:', (e as Error).message);
  }

  try {
    console.log('Initializing collapsible menus...');
    initCollapsibleMenus();
    console.log('✅ Collapsible menus initialized');
  } catch (e) {
    console.error('❌ Error initializing collapsible menus:', (e as Error).message);
  }
  try {
    setupMaterialRipple();
    console.log('✅ Material 3 ripple effect enabled');
  } catch (e) {
    console.error('❌ Error setting up ripple effect:', (e as Error).message);
  }

  try {
    console.log('Setting up interactive element animations...');
    setupInteractiveElementAnimations();
    console.log('✅ Interactive element animations setup complete');
  } catch (e) {
    console.error('❌ Error setting up interactive element animations:', (e as Error).message);
  }

  try {
    console.log('Setting up form input animations...');
    setupFormInputAnimations();
    console.log('✅ Form input animations setup complete');
  } catch (e) {
    console.error('❌ Error setting up form input animations:', (e as Error).message);
  }

  // Setup all event listeners
  try {
    console.log('Setting up file handling...');
    setupFileHandling();
    console.log('✅ File handling setup complete');
  } catch (e) {
    console.error('❌ Error setting up file handling:', (e as Error).message);
  }
  try {
    console.log('Setting up Generate button...');
    setupGenerateButton();
    console.log('✅ Generate button setup complete');
  } catch (e) {
    console.error('❌ Error setting up Generate button:', (e as Error).message);
  }

  try {
    console.log('Setting up control listeners...');
    setupControlListeners();
    console.log('✅ Control listeners setup complete');
  } catch (e) {
    console.error('❌ Error setting up control listeners:', (e as Error).message);
  }

  try {
    console.log('Setting up preset listeners...');
    setupPresetListeners();
    console.log('✅ Preset listeners setup complete');
  } catch (e) {
    console.error('❌ Error setting up preset listeners:', (e as Error).message);
  }

  try {
    console.log('Setting up enhanced features...');
    setupEnhancedFeatures();
    console.log('✅ Enhanced features setup complete');
  } catch (e) {
    console.error('❌ Error setting up enhanced features:', (e as Error).message);
  }

  try {
    console.log('Setting up keyboard shortcuts...');
    setupKeyboardShortcuts();
    console.log('✅ Keyboard shortcuts setup complete');
  } catch (e) {
    console.error('❌ Error setting up keyboard shortcuts:', (e as Error).message);
  }

  // Setup responsive canvas and accessibility
  try {
    console.log('Updating canvas size...');
    updateCanvasSize();
    window.addEventListener('resize', updateCanvasSize);
    console.log('✅ Canvas size setup complete');
  } catch (e) {
    console.error('❌ Error updating canvas size:', (e as Error).message);
  }

  try {
    console.log('Enhancing accessibility...');
    enhanceAccessibility();
    console.log('✅ Accessibility enhanced');
  } catch (e) {
    console.error('❌ Error enhancing accessibility:', (e as Error).message);
  }

  try {
    console.log('Setting up creative effects listeners...');
    setupCreativeEffectsListeners();
    console.log('✅ Creative effects listeners setup complete');
  } catch (e) {
    console.error('❌ Error setting up creative effects listeners:', (e as Error).message);
  }

  console.log('🚀 Advanced folder icon maker loaded with enhanced features!');
  console.log('💡 Keyboard shortcuts:');
  console.log('   Ctrl+S: Save preset');
  console.log('   Ctrl+D: Download');
  console.log('   Ctrl+R: Randomize');
  console.log('   Ctrl+Z: Reset');
  console.log('   Ctrl+C: Copy settings');
  console.log('   Ctrl+V: Paste settings');
  console.log('   1-9: Load preset');
  setupShapeSelector();
}

function setupCreativeEffectsListeners() {
    document.querySelectorAll('.effect-tab').forEach(tab => {
      tab.addEventListener('click', () => {
        const parent = tab.closest('.panel-section');
        if (parent) {
          parent.querySelectorAll('.effect-tab').forEach(t => t.classList.remove('active'));
          tab.classList.add('active');
          // In a real implementation, you would filter the effects grid here
        }
      });
    });

    document.querySelectorAll('.effect-item').forEach(item => {
        item.addEventListener('click', () => {
            const effectId = (item as HTMLElement).dataset.effectId;
            // In a real implementation, you would show controls for the selected effect
            console.log(`Effect selected: ${effectId}`);
        });
    });
}

function populateShapeGrid(category: string = 'basic') {
  const shapeGrid = document.getElementById('shapeGrid');
  if (!shapeGrid) return;

  shapeGrid.innerHTML = '';
  const shapes = Array.from(shapeRegistry.values()).filter(
    shape => shape.category === category
  );

  shapes.forEach(shape => {
    const shapeItem = document.createElement('div');
    shapeItem.className = `shape-item ${stateManager.getState().settings.currentShapeId === shape.id ? 'active' : ''}`;
    shapeItem.dataset.shapeId = shape.id;
    shapeItem.innerHTML = `
      <div class="shape-preview">${shape.preview}</div>
      <div class="shape-name">${shape.name}</div>
    `;
    shapeGrid.appendChild(shapeItem);
  });
}

function setupShapeSelector() {
  const shapeTabs = document.querySelectorAll('.shape-tab');
  const shapeGrid = document.getElementById('shapeGrid');
  const folderShapeControls = document.getElementById('folderShapeControls') as HTMLElement | null;
  const taperAmountControl = document.getElementById('taperAmountControl') as HTMLElement | null;

  function updateShapeSpecificControlsVisibility(shapeId: string) {
    const selectedShape = shapeRegistry.get(shapeId);
    if (!selectedShape) return;

    // Hide all shape-specific control groups first
    document.querySelectorAll('.shape-specific-control').forEach(controlGroup => {
      (controlGroup as HTMLElement).style.display = 'none';
    });

    // Show controls relevant to the selected shape
    const controlsToShow = document.querySelectorAll(`.shape-specific-control[data-shape-id="${shapeId}"]`);
    controlsToShow.forEach(controlGroup => {
      (controlGroup as HTMLElement).style.display = 'contents'; // Use 'contents' for grid layout
    });

    // Handle folder-specific controls which are not grouped under .shape-specific-control
    const folderControls = document.getElementById('folderShapeControls');
    const taperAmountControl = document.getElementById('taperAmountControl');
    if (shapeId === 'folder') {
      if (folderControls) folderControls.style.display = 'contents';
      if (taperAmountControl) taperAmountControl.style.display = 'block';
    } else {
      if (folderControls) folderControls.style.display = 'none';
      if (taperAmountControl) taperAmountControl.style.display = 'none';
    }
  }

  shapeTabs.forEach(tab => {
    tab.addEventListener('click', () => {
      shapeTabs.forEach(t => t.classList.remove('active'));
      tab.classList.add('active');
      const category = (tab as HTMLElement).dataset.category;
      if (category) {
        populateShapeGrid(category);
      }
    });
  });

  if (shapeGrid) {
    shapeGrid.addEventListener('click', e => {
      const target = (e.target as HTMLElement).closest('.shape-item');
      if (target) {
        const shapeId = (target as HTMLElement).dataset.shapeId;
        if (shapeId) {
          stateManager.updateSettings({ currentShapeId: shapeId });
          drawIcon();
          // Update active class
          shapeGrid.querySelectorAll('.shape-item').forEach(item => {
            item.classList.remove('active');
          });
          target.classList.add('active');
          updateShapeSpecificControlsVisibility(shapeId);
        }
      }
    });
  }

  // Initial population of the grid with the default category
  populateShapeGrid();

  // Initial check for shape-specific controls visibility
  updateShapeSpecificControlsVisibility(stateManager.getState().settings.currentShapeId);
}
