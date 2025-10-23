// Constants for magic numbers and default values
const DEFAULT_CANVAS_SIZES = {
  small: { width: 240, height: 210 },
  medium: { width: 280, height: 245 },
  large: { width: 400, height: 320 },
  default: { width: 320, height: 280 },
};

const BREAKPOINTS = {
  small: 640,
  medium: 1279,
  large: 1280,
};


const RIPPLE_DURATION = 0.44;
const COLLAPSE_DURATION = 0.32;
const EXPAND_DURATION = 0.44;
const MAX_COLLAPSIBLE_ATTEMPTS = 5;
const ATTEMPT_DELAY = 500;

// Development mode flag - set to false for production
const IS_DEVELOPMENT = true;

// Logging utility
const logger = {
  log: (...args: any[]) => IS_DEVELOPMENT && console.log(...args),
  error: (...args: any[]) => console.error(...args), // Always log errors
  warn: (...args: any[]) => IS_DEVELOPMENT && console.warn(...args),
};

// Undo/Redo functionality
let settingsHistory: string[] = [];
let currentHistoryIndex = -1;
const MAX_HISTORY_SIZE = 50;

/**
 * Saves the current application state to the history stack for undo/redo functionality.
 */
function saveToHistory() {
  const currentState = JSON.stringify(settings);
  // Remove any history after current index (for when we undo then make new changes)
  settingsHistory = settingsHistory.slice(0, currentHistoryIndex + 1);
  // Add new state
  settingsHistory.push(currentState);
  currentHistoryIndex++;
  // Limit history size
  if (settingsHistory.length > MAX_HISTORY_SIZE) {
    settingsHistory.shift();
    currentHistoryIndex--;
  }
  logger.log(`📝 Saved state to history (index: ${currentHistoryIndex})`);
}

/**
 * Reverts the application state to the previous state in the history stack.
 */
function undo() {
  if (currentHistoryIndex > 0) {
    currentHistoryIndex--;
    const previousState = JSON.parse(settingsHistory[currentHistoryIndex]);
    Object.assign(settings, previousState);
    updateControlsFromState();
    ['front', 'back', 'border'].forEach(renderGradientStopsUI);
    renderShadowControls();
    drawIcon();
    setMessage('↶ Undid last change', 'info');
    logger.log(`↶ Undid to history index: ${currentHistoryIndex}`);
  } else {
    setMessage('❌ Nothing to undo', 'warning');
  }
}

/**
 * Advances the application state to the next state in the history stack (re-applies an undone change).
 */
function redo() {
  if (currentHistoryIndex < settingsHistory.length - 1) {
    currentHistoryIndex++;
    const nextState = JSON.parse(settingsHistory[currentHistoryIndex]);
    Object.assign(settings, nextState);
    updateControlsFromState();
    ['front', 'back', 'border'].forEach(renderGradientStopsUI);
    renderShadowControls();
    drawIcon();
    setMessage('↷ Redid last change', 'info');
    logger.log(`↷ Redid to history index: ${currentHistoryIndex}`);
  } else {
    setMessage('❌ Nothing to redo', 'warning');
  }
}

// Initialize history with default state
saveToHistory();

// All interactive buttons and collapsible panels now have GSAP-powered Material 3 expressive animations and ripple effects.
// No markup changes needed for most buttons, as ripple is JS/CSS driven. Collapsible panels are now fully animated and accessible.
// Event handlers and listeners
/**
 * Sets up the event listener for the main shadow enable/disable toggle switch.
 */
import {
  updateControlsFromState,
  handleFile,
  resetTransformValues,
  animateMessageArea,
} from './dom.ts';
import { drawIcon, hideCanvas } from './drawing.ts';
import { shapeRegistry } from './shapes.ts';
import {
  canvas,
  canvasOverlay,
  downloadButton,
  dropZone,
  imageInput,
  fileNameDisplay,
  shadowToggle,
} from './dom-elements.ts';
import { settings, loadedImage, loadedImageBase64, resetLoadedImage, defaultSettings } from './state.ts';
import { renderGradientStopsUI, updateGradientPreview } from './gradients.ts';
type GradientType = 'front' | 'back' | 'border';
import { renderShadowControls } from './shadow.ts';
import { updateCustomPresetsUI, loadPreset, saveCurrentAsPreset } from './presets.ts';
import { loadSettings, saveSettings, copyToClipboard, debounce, setMessage } from './utils.ts';
import { setupHarmonyControls } from './harmony.ts';
import {
  setupGeminiApiControls,
  suggestColorsFromImage,
  isGeminiApiKeyConfigured,
} from './gemini-api.ts';
import { downloadIcon } from './download.ts';
import { exportToSvg } from './svg-export.ts';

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
    toggle.checked = settings.dropShadowEnabled;

    // Helper to update state
    function setShadowEnabled(val: boolean) {
      try {
        settings.dropShadowEnabled = val;
        if (toggle) toggle.checked = val;
        saveSettings();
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
              settings[`${type}GradientAngle`] = parseInt(angleSlider.value, 10);
              updateGradientPreview(type); // Update preview immediately
              saveSettings();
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
              settings[`${type}GradientSpread`] = parseInt(spreadSlider.value, 10);
              updateGradientPreview(type); // Update preview immediately
              saveSettings();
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
              settings[`${type}GradientOffsetY`] = parseInt(offsetSlider.value, 10);
              updateGradientPreview(type); // Update preview immediately
              saveSettings();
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

import { gsap } from 'gsap';

/**
 * Animates the expansion or collapse of a menu section.
 * @param {HTMLElement} content - The content element to animate.
 * @param {boolean} expand - True to expand, false to collapse.
 */
function animateExpandCollapse(content: HTMLElement, expand: boolean) {
  // Animate height and opacity for expressive Material 3 feel
  if (expand) {
    gsap.killTweensOf(content);
    content.classList.add('expanded');
    content.style.display = 'block';
    content.style.overflow = 'hidden';

    // Measure full height with padding applied
    content.style.height = 'auto';
    const computed = window.getComputedStyle(content);
    const targetPaddingTop = parseFloat(computed.paddingTop) || 0;
    const targetPaddingBottom = parseFloat(computed.paddingBottom) || 0;
    const fullHeight = content.scrollHeight;

    // Reset to collapsed state before animating
    content.style.height = '0px';
    content.style.paddingTop = '0px';
    content.style.paddingBottom = '0px';
    content.style.opacity = '0';
    content.getBoundingClientRect(); // Force reflow so height reset takes effect

    gsap.to(content, {
      height: `${fullHeight}px`,
      opacity: 1,
      paddingTop: `${targetPaddingTop}px`,
      paddingBottom: `${targetPaddingBottom}px`,
      boxShadow: '0 4px 24px 0 rgba(137,180,250,0.10)',
      duration: EXPAND_DURATION,
      ease: 'power2.out',
      onComplete: () => {
        content.style.height = 'auto';
        content.style.paddingTop = '';
        content.style.paddingBottom = '';
        content.style.opacity = '';
        content.style.overflow = '';
      },
    });
  } else {
    gsap.killTweensOf(content);
    content.style.overflow = 'hidden';

    // Ensure we start from the current rendered height
    content.style.height = `${content.scrollHeight}px`;
    content.getBoundingClientRect();

    gsap.to(content, {
      height: '0px',
      opacity: 0,
      paddingTop: '0px',
      paddingBottom: '0px',
      boxShadow: '0 0 0 0 rgba(0,0,0,0)',
      duration: COLLAPSE_DURATION,
      ease: 'power1.in',
      onComplete: () => {
        content.style.display = 'none';
        content.classList.remove('expanded');
        content.style.height = '0px';
        content.style.paddingTop = '';
        content.style.paddingBottom = '';
        content.style.opacity = '';
        content.style.overflow = '';
      },
    });
  }
}

/**
 * Initializes all collapsible menu sections on the page.
 */
function initCollapsibleMenus() {
  logger.log('🔧 Initializing collapsible menus...');
  let attempts = 0;
  const maxAttempts = MAX_COLLAPSIBLE_ATTEMPTS;
  function attemptInit() {
    attempts++;
    const collapsibles = document.querySelectorAll('.collapsible');
    if (collapsibles.length === 0) {
      if (attempts < maxAttempts) {
        setTimeout(attemptInit, ATTEMPT_DELAY);
        return;
      } else {
        logger.error('❌ Failed to find collapsible elements after all attempts!');
        return;
      }
    }
    collapsibles.forEach((coll, index) => {
      // Set ARIA attributes for accessibility
      coll.setAttribute('role', 'button');
      coll.setAttribute('tabindex', '0');
      coll.setAttribute('aria-expanded', 'false');
      const content = coll.nextElementSibling as HTMLElement;
      if (content) {
        // Initialize content element styles if not already done
        if (!(content as any)._collapsibleInit) {
          content.setAttribute('aria-hidden', 'true');
          // Remove inline styles and use CSS classes instead
          content.style.overflow = 'hidden';
          content.style.display = 'none';
          content.style.height = '0';
          content.style.opacity = '0';
          (content as any)._collapsibleInit = true;
        }

        coll.addEventListener('click', function (this: HTMLElement, e: Event) {
          if ((e.target as HTMLElement)?.closest('.ripple')) return; // Don't trigger on ripple
          this.classList.toggle('active');
          const isActive = this.classList.contains('active');
          this.setAttribute('aria-expanded', String(isActive));
          content.setAttribute('aria-hidden', String(!isActive));
          logger.log('Collapsible click:', { isActive, index, contentClass: content.className });
          animateExpandCollapse(content, isActive);
        });

        // Keyboard accessibility
        coll.addEventListener('keydown', function (this: HTMLElement, e: Event) {
          const keyEvent = e as KeyboardEvent;
          if (keyEvent.key === 'Enter' || keyEvent.key === ' ' || keyEvent.key === 'Spacebar') {
            e.preventDefault();
            this.click();
          }
        });
      }
    });
    // Optionally open the first panel by default for demo
    if (collapsibles.length > 0) {
      const first = collapsibles[0];
      const content = first.nextElementSibling as HTMLElement;
      first.classList.add('active');
      first.setAttribute('aria-expanded', 'true');
      if (content) {
        content.setAttribute('aria-hidden', 'false');
        content.style.display = 'block';
        content.style.height = 'auto';
        content.style.opacity = '1';
        content.classList.add('expanded');
      }
    }
    logger.log('✅ Collapsible menu initialization complete!');
  }
  attemptInit();
}

// --- Material 3 Ripple Effect for Buttons ---
/**
 * Creates a ripple effect on a button element at the specified event location.
 * @param {PointerEvent} e - The pointer event that triggered the ripple.
 */
function createRipple(e: PointerEvent) {
  const button = e.currentTarget as HTMLElement;
  if (!button) return;

  let ripple = button.querySelector('.ripple');
  if (!ripple) {
    ripple = document.createElement('span');
    ripple.className = 'ripple';
    button.appendChild(ripple);
  }
  const rippleEl = ripple as HTMLElement;
  rippleEl.style.display = 'block';
  const rect = button.getBoundingClientRect();
  const size = Math.max(rect.width, rect.height) * 1.2;
  rippleEl.style.width = rippleEl.style.height = size + 'px';
  rippleEl.style.left = e.clientX - rect.left - size / 2 + 'px';
  rippleEl.style.top = e.clientY - rect.top - size / 2 + 'px';
  rippleEl.style.opacity = '1';
  rippleEl.style.pointerEvents = 'none';
  gsap.fromTo(
    rippleEl,
    {
      scale: 0.2,
      opacity: 0.32,
    },
    {
      scale: 1.1,
      opacity: 0.18,
      duration: RIPPLE_DURATION,
      ease: 'power2.out',
      onComplete: () => {
        gsap.to(ripple, {
          opacity: 0,
          duration: COLLAPSE_DURATION,
          onComplete: () => {
            (ripple as HTMLElement).style.display = 'none';
          },
        });
      },
    }
  );
}

/**
 * Sets up the Material Design-style ripple effect for all designated buttons.
 */
function setupMaterialRipple() {
  // All interactive buttons
  const selectors = [
    '.action-button',
    '.preset-button',
    '.gemini-button',
    '.collapsible',
    'button:not([disabled]):not(.no-ripple)',
  ];
  const buttons = document.querySelectorAll(selectors.join(','));
  buttons.forEach((btn) => {
    // Prevent duplicate listeners
    const element = btn as HTMLElement & { _rippleBound?: boolean };
    if (!element._rippleBound) {
      btn.addEventListener('pointerdown', createRipple as EventListener);
      element._rippleBound = true;
    }
  });
}

// --- Move all event listeners from script.js here ---

/**
 * Sets up event listeners for file input and drag-and-drop functionality.
 * Handles file selection, drag events, and updates the UI accordingly.
 */
export function setupFileHandling() {
  if (imageInput) {
    imageInput.addEventListener('change', (event) => {
      setMessage('');
      resetLoadedImage();
      if (downloadButton) downloadButton.disabled = true;
      hideCanvas();
      const target = event.target as HTMLInputElement;
      const file = target?.files?.[0];
      if (file) {
        handleFile(file);
        // Update AI Colors button state after image processing
        setTimeout(() => updateAIColorsButtonState(), 100);
      } else {
        fileNameDisplay.textContent = 'No file chosen';
        updateAIColorsButtonState();
      }
    });
  }

  if (dropZone) {
    ['dragenter', 'dragover', 'dragleave', 'drop'].forEach((eventName) => {
      dropZone.addEventListener(
        eventName,
        (e) => {
          e.preventDefault();
          e.stopPropagation();
        },
        false
      );
    });
    ['dragenter', 'dragover'].forEach((eventName) => {
      dropZone.addEventListener(
        eventName,
        () => {
          dropZone.classList.add('dragover');
          if (canvasOverlay && !canvas.classList.contains('hidden')) {
            canvasOverlay.style.opacity = '1';
          }
        },
        false
      );
    });
    ['dragleave', 'drop'].forEach((eventName) => {
      dropZone.addEventListener(
        eventName,
        () => {
          dropZone.classList.remove('dragover');
          if (canvasOverlay) {
            canvasOverlay.style.opacity = '0';
          }
        },
        false
      );
    });
    dropZone.addEventListener(
      'drop',
      (event) => {
        setMessage('');
        resetLoadedImage();
        downloadButton.disabled = true;
        hideCanvas();
        const files = event.dataTransfer.files;
        if (files.length > 0) {
          handleFile(files[0]);
          // Update AI Colors button state after image processing
          setTimeout(() => updateAIColorsButtonState(), 100);
          try {
            imageInput.files = files;
          } catch (e) {
            console.warn('Could not set input files property directly for drag and drop.');
          }
        } else {
          fileNameDisplay.textContent = 'No file chosen';
          updateAIColorsButtonState();
        }
      },
      false
    );
    dropZone.addEventListener('click', (e) => {
      if (e.target !== imageInput && !(e.target as HTMLElement).closest('button')) {
        imageInput.click();
      }
    });
  }
}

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
      settings[settingKey] = isPercent ? parseInt(sliderEl.value) / 100 : parseInt(sliderEl.value);
      saveSettings();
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
      settings.imageWarpMode = imageWarpModeSelect.value;
      saveSettings();
      drawIcon();
    });
  }

  if (imageFolderAlignmentCheckbox) {
    imageFolderAlignmentCheckbox.addEventListener('change', () => {
      settings.imageFolderAlignment = imageFolderAlignmentCheckbox.checked;
      saveSettings();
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
        if (el.id === 'imageFitSelect') settings.imageFit = (el as HTMLSelectElement).value;
        else if (el.id === 'blendModeSelect')
          settings.currentBlendMode = (el as HTMLSelectElement).value;
        else if (el.id === 'shadowColorPicker')
          settings.shadowColor = (el as HTMLInputElement).value;
        saveSettings();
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
}

/**
 * Sets up event listeners for enhanced features like randomize colors, AI suggestions, reset, copy/paste settings.
 * Includes animation triggers for message area.
 */
export function setupEnhancedFeatures() {
  // Enhanced Features Event Listeners
  const randomizeColorsBtn = document.getElementById('randomizeColorsBtn');
  const suggestColorsBtn = document.getElementById('suggestColorsFromImageButton');
  const resetToDefaultBtn = document.getElementById('resetToDefaultBtn');
  const copySettingsBtn = document.getElementById('copySettingsBtn');
  const pasteSettingsBtn = document.getElementById('pasteSettingsBtn');
  const resetTransformBtn = document.getElementById('resetTransformBtn');
  const undoButton = document.getElementById('undoButton');
  const redoButton = document.getElementById('redoButton');
  const exportSvgButton = document.getElementById('exportSvgButton');

  if (exportSvgButton) {
    exportSvgButton.addEventListener('click', () => {
      const svgString = exportToSvg(settings);
      const blob = new Blob([svgString], { type: 'image/svg+xml' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${settings.currentShapeId}-icon.svg`;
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
  if (downloadButton)
    downloadButton.addEventListener('click', () => {
      downloadIcon();
      animateMessageArea();
    });

  updateAIColorsButtonState();
}

// Quick Actions Functions
/**
 * Randomizes the gradient colors for the front, back, and border of the icon.
 */
function randomizeColors() {
  saveToHistory();
  const generateRandomColor = () =>
    '#' +
    Math.floor(Math.random() * 16777215)
      .toString(16)
      .padStart(6, '0');
  settings.frontGradientStops = [generateRandomColor(), generateRandomColor()];
  settings.backGradientStops = [generateRandomColor(), generateRandomColor()];
  settings.borderGradientStops = [generateRandomColor(), generateRandomColor()];
  updateControlsFromState();
  ['front', 'back', 'border'].forEach(renderGradientStopsUI);
  drawIcon();
  setMessage('🎨 Colors randomized!', 'success');
}

/**
 * An async function that triggers the Gemini API to suggest colors based on the loaded image.
 */
async function suggestColorsFromImageButton() {
  try {
    // Check if API key is configured
    if (!isGeminiApiKeyConfigured()) {
      setMessage('❌ Please configure your Gemini API key in the Advanced section first.', 'error');
      return;
    }

    // Check if image is loaded
    if (!loadedImageBase64) {
      setMessage('❌ Please load an image first to get AI color suggestions.', 'error');
      return;
    }

    // Show loading state
    const button = document.getElementById('suggestColorsFromImageButton');
    (button as HTMLButtonElement).disabled = true;
    button.innerHTML = '<span class="relative z-10">🔄 Analyzing...</span>';

    setMessage('🤖 AI is analyzing your image for color suggestions...', 'info');

    // Get color suggestions from Gemini API
    const imageData = `data:image/jpeg;base64,${loadedImageBase64}`;
    const suggestedColors = await suggestColorsFromImage(imageData);

    if (suggestedColors && suggestedColors.length >= 4) {
      // Apply the suggested colors to gradients
      // Use first 2 colors for front gradient
      settings.frontGradientStops = [suggestedColors[0], suggestedColors[1]];

      // Use next 2 colors for back gradient
      settings.backGradientStops = [suggestedColors[2], suggestedColors[3]];

      // Use the most vibrant color for border (or first color if only 4 total)
      settings.borderGradientStops = [suggestedColors[4] || suggestedColors[0]];

      // Update UI and redraw
      updateControlsFromState();
      ['front', 'back', 'border'].forEach(renderGradientStopsUI);
      drawIcon();

      setMessage(
        `✨ Applied ${suggestedColors.length} AI-suggested colors to your folder icon!`,
        'success'
      );
    } else {
      setMessage('⚠️ AI returned fewer colors than expected. Please try again.', 'warning');
    }
  } catch (error) {
    console.error('Error getting AI color suggestions:', error);
    let errorMessage = '❌ Failed to get AI color suggestions: ';

    const err = error as Error;
    if (err.message?.includes('API key')) {
      errorMessage += 'Please check your API key configuration.';
    } else if (err.message?.includes('quota') || err.message?.includes('limit')) {
      errorMessage += 'API quota exceeded. Please try again later.';
    } else if (err.message?.includes('Invalid response')) {
      errorMessage += 'AI returned unexpected format. Please try again.';
    } else {
      errorMessage += err.message || 'Unknown error occurred.';
    }

    setMessage(errorMessage, 'error');
  } finally {
    // Restore button state
    const button = document.getElementById('suggestColorsFromImageButton');
    (button as HTMLButtonElement).disabled = false;
    button.innerHTML = '<span class="relative z-10">✨ AI Colors</span>';
  }
}

/**
 * Resets all settings to their default values after a confirmation prompt.
 */
function resetToDefault() {
  if (confirm('Reset all settings to default? This will clear your current configuration.')) {
    // Reset to defaults
    Object.assign(settings, defaultSettings);
    updateControlsFromState();
    ['front', 'back', 'border'].forEach(renderGradientStopsUI);
    renderShadowControls();
    drawIcon();
    setMessage('🔄 Reset to defaults!', 'success');
  }
}

/**
 * Copies the current settings object to the clipboard as a JSON string.
 */
function copySettings() {
  try {
    const settingsJSON = JSON.stringify(settings, null, 2);
    copyToClipboard(settingsJSON);
  } catch (error) {
    setMessage('❌ Failed to copy settings.', 'error');
  }
}

/**
 * Pastes settings from the clipboard, parsing them as JSON and applying them to the application.
 */
async function pasteSettings() {
  try {
    const text = await navigator.clipboard.readText();
    const newSettings = JSON.parse(text);
    Object.assign(settings, newSettings);
    updateControlsFromState();
    ['front', 'back', 'border'].forEach(renderGradientStopsUI);
    renderShadowControls();
    drawIcon();
    setMessage('📋 Settings pasted!', 'success');
  } catch (error) {
    setMessage('❌ Invalid settings data in clipboard.', 'error');
  }
}

/**
 * Updates the AI Colors button state based on image availability and API key configuration.
 * Disables button and sets appropriate tooltips when requirements aren't met.
 */
export function updateAIColorsButtonState() {
  const suggestColorsBtn = document.getElementById('suggestColorsFromImageButton');
  if (!suggestColorsBtn) return;

  const hasImage = !!loadedImageBase64;
  const hasApiKey = isGeminiApiKeyConfigured();

  if (hasImage && hasApiKey) {
    (suggestColorsBtn as HTMLButtonElement).disabled = false;
    suggestColorsBtn.title = 'Get AI-powered color suggestions from your image';
  } else if (!hasImage && !hasApiKey) {
    (suggestColorsBtn as HTMLButtonElement).disabled = true;
    suggestColorsBtn.title =
      'Load an image and configure Gemini API key to enable AI color suggestions';
  } else if (!hasImage) {
    (suggestColorsBtn as HTMLButtonElement).disabled = true;
    suggestColorsBtn.title = 'Load an image to enable AI color suggestions';
  } else if (!hasApiKey) {
    (suggestColorsBtn as HTMLButtonElement).disabled = true;
    suggestColorsBtn.title =
      'Configure Gemini API key in Advanced section to enable AI color suggestions';
  }
}

// Listen for Gemini API key changes to update button state
window.addEventListener('geminiApiKeyChanged', updateAIColorsButtonState);

/**
 * Sets up keyboard shortcuts for common actions like save, download, randomize, reset, copy/paste.
 * Also supports number keys for quick preset loading.
 */
export function setupKeyboardShortcuts() {
  document.addEventListener('keydown', (e) => {
    // Only trigger if not typing in an input
    const target = e.target as HTMLElement;
    if (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA') return;

    if (e.ctrlKey || e.metaKey) {
      switch (e.key) {
        case 's':
          e.preventDefault();
          saveCurrentAsPreset();
          break;
        case 'd':
          e.preventDefault();
          // Enhanced export would need to be implemented
          if (downloadButton && !downloadButton.disabled) {
            downloadButton.click();
          }
          break;
        case 'r':
          e.preventDefault();
          // Trigger randomize colors
          const randomizeBtn = document.getElementById('randomizeColorsBtn');
          if (randomizeBtn) randomizeBtn.click();
          break;
        case 'z':
          if (e.shiftKey) {
            e.preventDefault();
            redo();
          } else {
            e.preventDefault();
            undo();
          }
          break;
        case 'y':
          e.preventDefault();
          redo();
          break;
        case 'c':
          e.preventDefault();
          // Trigger copy settings
          const copyBtn = document.getElementById('copySettingsBtn');
          if (copyBtn) copyBtn.click();
          break;
        case 'v':
          e.preventDefault();
          // Trigger paste settings
          const pasteBtn = document.getElementById('pasteSettingsBtn');
          if (pasteBtn) pasteBtn.click();
          break;
      }
    }

    // Number keys for quick presets
    if (e.key >= '1' && e.key <= '9') {
      const presetIndex = parseInt(e.key) - 1;
      const presetSelect = document.getElementById('presetSelect') as HTMLSelectElement;
      if (presetSelect && presetSelect.options[presetIndex + 1]) {
        // +1 to skip the first "Select preset" option
        presetSelect.selectedIndex = presetIndex + 1;
        loadPreset(presetSelect.value);
      }
    }
  });
}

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

  // Update canvas size
  (canvas as HTMLCanvasElement).width = Math.floor(width);
  (canvas as HTMLCanvasElement).height = Math.floor(height);

  // Update CSS sizing
  canvas.style.width = `${Math.floor(width)}px`;
  canvas.style.height = `${Math.floor(height)}px`;
  placeholder.style.width = `${Math.floor(width)}px`;
  placeholder.style.height = `${Math.floor(height)}px`;
  if (overlay) {
    overlay.style.width = `${Math.floor(width)}px`;
    overlay.style.height = `${Math.floor(height)}px`;
  }

  // Redraw if canvas is visible and has content
  if (!canvas.classList.contains('hidden') && loadedImage) {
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

/**
 * Main initialization function that runs when the DOM is fully loaded.
 * It sets up all event listeners, loads settings, and initializes the UI.
 */
document.addEventListener('DOMContentLoaded', () => {
  console.log('🚀 DOMContentLoaded event fired!');

  try {
    console.log('Loading settings...');
    loadSettings();
    console.log('✅ Settings loaded');
  } catch (e) {
    console.error('❌ Error loading settings:', (e as Error).message);
  }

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

  // Setup all event listeners
  try {
    console.log('Setting up file handling...');
    setupFileHandling();
    console.log('✅ File handling setup complete');
  } catch (e) {
    console.error('❌ Error setting up file handling:', (e as Error).message);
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
});

function setupCreativeEffectsListeners() {
    document.querySelectorAll('.effect-tab').forEach(tab => {
        tab.addEventListener('click', () => {
            const category = (tab as HTMLElement).dataset.category;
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
    shapeItem.className = `shape-item ${settings.currentShapeId === shape.id ? 'active' : ''}`;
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

  function updateFolderControlsVisibility(shapeId: string) {
    const isFolder = shapeId === 'folder';
    if (folderShapeControls) {
      folderShapeControls.style.display = isFolder ? 'contents' : 'none';
    }
    if (taperAmountControl) {
      taperAmountControl.style.display = isFolder ? 'block' : 'none';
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
          settings.currentShapeId = shapeId;
          saveSettings(); // Save the new shape choice
          drawIcon();
          // Update active class
          shapeGrid.querySelectorAll('.shape-item').forEach(item => {
            item.classList.remove('active');
          });
          target.classList.add('active');
          updateFolderControlsVisibility(shapeId);
        }
      }
    });
  }

  // Initial population of the grid with the default category
  populateShapeGrid();

  // Initial check for folder-specific controls visibility
  updateFolderControlsVisibility(settings.currentShapeId);
}
