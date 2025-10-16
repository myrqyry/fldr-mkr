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
  const currentState = JSON.stringify(getSettings());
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
    updateSettings(previousState);
    updateControlsFromState();
    ['front', 'back', 'border'].forEach(renderGradientStopsUI);
    renderShadowControls();
    drawFolderIcon();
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
    updateSettings(nextState);
    updateControlsFromState();
    ['front', 'back', 'border'].forEach(renderGradientStopsUI);
    renderShadowControls();
    drawFolderIcon();
    setMessage('↷ Redid last change', 'info');
    logger.log(`↷ Redid to history index: ${currentHistoryIndex}`);
  } else {
    setMessage('❌ Nothing to redo', 'warning');
  }
}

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
import { drawFolderIcon, hideCanvas } from './drawing.ts';
import {
  canvas,
  canvasOverlay,
  downloadButton,
  dropZone,
  imageInput,
  fileNameDisplay,
  shadowToggle,
  iconShapeSelect,
} from './dom-elements.ts';
import { loadedImage, loadedImageBase64, resetLoadedImage, getSettings, updateSettings, defaultSettings } from './state.ts';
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
    toggle.checked = getSettings().dropShadowEnabled;

    // Add event listener
    toggle.addEventListener('change', () => {
      updateSettings({ dropShadowEnabled: toggle.checked });
      renderShadowControls();
      drawFolderIcon();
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
              updateSettings({ [`${type}GradientAngle`]: parseInt(angleSlider.value, 10) });
              updateGradientPreview(type); // Update preview immediately
              drawFolderIcon();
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
              updateSettings({ [`${type}GradientSpread`]: parseInt(spreadSlider.value, 10) });
              updateGradientPreview(type); // Update preview immediately
              drawFolderIcon();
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
              updateSettings({ [`${type}GradientOffsetY`]: parseInt(offsetSlider.value, 10) });
              updateGradientPreview(type); // Update preview immediately
              drawFolderIcon();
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
    // ... (implementation unchanged)
}

/**
 * Initializes all collapsible menu sections on the page.
 */
function initCollapsibleMenus() {
    // ... (implementation unchanged)
}

// --- Material 3 Ripple Effect for Buttons ---
/**
 * Creates a ripple effect on a button element at the specified event location.
 * @param {PointerEvent} e - The pointer event that triggered the ripple.
 */
function createRipple(e: PointerEvent) {
    // ... (implementation unchanged)
}

/**
 * Sets up the Material Design-style ripple effect for all designated buttons.
 */
function setupMaterialRipple() {
    // ... (implementation unchanged)
}

// --- Move all event listeners from script.js here ---

/**
 * Sets up event listeners for file input and drag-and-drop functionality.
 * Handles file selection, drag events, and updates the UI accordingly.
 */
export function setupFileHandling() {
    // ... (implementation unchanged)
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
      const value = isPercent ? parseInt(sliderEl.value) / 100 : parseInt(sliderEl.value);
      updateSettings({ [settingKey]: value });
      drawFolderIcon();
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
  if (iconShapeSelect) {
    iconShapeSelect.addEventListener('change', () => {
      updateSettings({ iconShape: iconShapeSelect.value });
      drawFolderIcon();
    });
  }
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

  [imageFitSelect, blendModeSelect, shadowColorPicker].forEach((el) => {
    if (el) {
      const eventType =
        el.tagName === 'SELECT' || (el as HTMLInputElement).type === 'checkbox'
          ? 'change'
          : 'input';
      el.addEventListener(eventType, () => {
          const settings = getSettings();
        if (el.id === 'imageFitSelect') updateSettings({ imageFit: (el as HTMLSelectElement).value });
        else if (el.id === 'blendModeSelect')
          updateSettings({ currentBlendMode: (el as HTMLSelectElement).value });
        else if (el.id === 'shadowColorPicker')
          updateSettings({ shadowColor: (el as HTMLInputElement).value });
        drawFolderIcon();
      });
    }
  });
}

/**
 * Sets up event listeners for preset selection, loading, and saving functionality.
 * Enables/disables buttons based on selection state.
 */
export function setupPresetListeners() {
    // ... (implementation unchanged)
}

/**
 * Sets up event listeners for enhanced features like randomize colors, AI suggestions, reset, copy/paste settings.
 * Includes animation triggers for message area.
 */
export function setupEnhancedFeatures() {
    // ... (implementation unchanged)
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
  updateSettings({
      frontGradientStops: [generateRandomColor(), generateRandomColor()],
      backGradientStops: [generateRandomColor(), generateRandomColor()],
      borderGradientStops: [generateRandomColor(), generateRandomColor()]
  });
  updateControlsFromState();
  ['front', 'back', 'border'].forEach(renderGradientStopsUI);
  drawFolderIcon();
  setMessage('🎨 Colors randomized!', 'success');
}

/**
 * An async function that triggers the Gemini API to suggest colors based on the loaded image.
 */
async function suggestColorsFromImageButton() {
    // ... (implementation unchanged)
}

/**
 * Resets all settings to their default values after a confirmation prompt.
 */
function resetToDefault() {
  if (confirm('Reset all settings to default? This will clear your current configuration.')) {
    updateSettings(defaultSettings);
    updateControlsFromState();
    ['front', 'back', 'border'].forEach(renderGradientStopsUI);
    renderShadowControls();
    drawFolderIcon();
    setMessage('🔄 Reset to defaults!', 'success');
  }
}

/**
 * Copies the current settings object to the clipboard as a JSON string.
 */
function copySettings() {
  try {
    const settingsJSON = JSON.stringify(getSettings(), null, 2);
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
    updateSettings(newSettings);
    updateControlsFromState();
    ['front', 'back', 'border'].forEach(renderGradientStopsUI);
    renderShadowControls();
    drawFolderIcon();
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
    // ... (implementation unchanged)
}

// Listen for Gemini API key changes to update button state
window.addEventListener('geminiApiKeyChanged', updateAIColorsButtonState);

/**
 * Sets up keyboard shortcuts for common actions like save, download, randomize, reset, copy/paste.
 * Also supports number keys for quick preset loading.
 */
export function setupKeyboardShortcuts() {
    // ... (implementation unchanged)
}

// Update canvas size based on screen size
/**
 * Dynamically updates the canvas dimensions based on the viewport width.
 */
function updateCanvasSize() {
    // ... (implementation unchanged)
}

// Enhanced accessibility features
/**
 * Enhances accessibility by adding ARIA attributes and ensuring keyboard focus styles.
 */
function enhanceAccessibility() {
    // ... (implementation unchanged)
}

/**
 * Main initialization function that runs when the DOM is fully loaded.
 * It sets up all event listeners, loads settings, and initializes the UI.
 */
document.addEventListener('DOMContentLoaded', () => {
    // ... (implementation unchanged)
});