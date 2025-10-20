/**
 * @file Central event handling and application initialization.
 * @module events
 * @description This module is the main entry point for the application's client-side logic.
 * It initializes all other modules, sets up global event listeners (like file handling,
 * control inputs, presets, keyboard shortcuts), and manages application-wide features like
 * undo/redo, responsive canvas sizing, and accessibility enhancements.
 */

// --- Constants ---
const DEFAULT_CANVAS_SIZES = {
  small: { width: 240, height: 210 },
  medium: { width: 280, height: 245 },
  large: { width: 400, height: 320 },
  default: { width: 320, height: 280 },
};
const BREAKPOINTS = { small: 640, medium: 1279, large: 1280 };
const RIPPLE_DURATION = 0.44;
const COLLAPSE_DURATION = 0.32;
const EXPAND_DURATION = 0.44;
const MAX_COLLAPSIBLE_ATTEMPTS = 5;
const ATTEMPT_DELAY = 500;
const IS_DEVELOPMENT = true; // Set to false for production
const MAX_HISTORY_SIZE = 50;

// --- Imports ---
import { gsap } from 'gsap';
import { settings, loadedImage, loadedImageBase64, resetLoadedImage, defaultSettings } from './state.ts';
import { updateControlsFromState, handleFile, resetTransformValues, animateMessageArea } from './dom.ts';
import { drawFolderIcon, hideCanvas } from './drawing.ts';
import { canvas, canvasOverlay, downloadButton, dropZone, imageInput, fileNameDisplay, shadowToggle } from './dom-elements.ts';
import { renderGradientStopsUI, updateGradientPreview } from './gradients.ts';
import { renderShadowControls } from './shadow.ts';
import { updateCustomPresetsUI, loadPreset, saveCurrentAsPreset } from './presets.ts';
import { loadSettings, saveSettings, copyToClipboard, debounce, setMessage } from './utils.ts';
import { setupHarmonyControls } from './harmony.ts';
import { setupGeminiApiControls, suggestColorsFromImage, isGeminiApiKeyConfigured } from './gemini-api.ts';
import { downloadIcon } from './download.ts';

// --- Types ---
type GradientType = 'front' | 'back' | 'border';

// --- Logging ---
const logger = {
  log: (...args: any[]) => IS_DEVELOPMENT && console.log(...args),
  error: (...args: any[]) => console.error(...args),
  warn: (...args: any[]) => IS_DEVELOPMENT && console.warn(...args),
};

// --- Undo/Redo History ---
let settingsHistory: string[] = [];
let currentHistoryIndex = -1;

/**
 * Saves the current application state to a history stack for undo/redo functionality.
 * @private
 * @returns {void}
 */
function saveToHistory(): void {
  const currentState = JSON.stringify(settings);
  settingsHistory = settingsHistory.slice(0, currentHistoryIndex + 1);
  settingsHistory.push(currentState);
  if (settingsHistory.length > MAX_HISTORY_SIZE) {
    settingsHistory.shift();
  } else {
    currentHistoryIndex++;
  }
  logger.log(`📝 State saved to history (index: ${currentHistoryIndex})`);
}

/**
 * Reverts the application to the previous state in the history stack.
 * @private
 * @returns {void}
 */
function undo(): void {
  if (currentHistoryIndex > 0) {
    currentHistoryIndex--;
    Object.assign(settings, JSON.parse(settingsHistory[currentHistoryIndex]));
    updateControlsFromState();
    ['front', 'back', 'border'].forEach(renderGradientStopsUI);
    renderShadowControls();
    drawFolderIcon();
    setMessage('↶ Undid last change', 'info');
  } else {
    setMessage('❌ Nothing to undo', 'warning');
  }
}

/**
 * Re-applies an undone change from the history stack.
 * @private
 * @returns {void}
 */
function redo(): void {
  if (currentHistoryIndex < settingsHistory.length - 1) {
    currentHistoryIndex++;
    Object.assign(settings, JSON.parse(settingsHistory[currentHistoryIndex]));
    updateControlsFromState();
    ['front', 'back', 'border'].forEach(renderGradientStopsUI);
    renderShadowControls();
    drawFolderIcon();
    setMessage('↷ Redid last change', 'info');
  } else {
    setMessage('❌ Nothing to redo', 'warning');
  }
}

// --- Initialization Functions ---

/**
 * Sets up the event listener for the main shadow enable/disable toggle switch.
 * @private
 * @returns {void}
 */
function setupShadowToggle(): void {
  if (!shadowToggle) {
    logger.error('❌ Shadow toggle element not found!');
    return;
  }
  shadowToggle.checked = settings.dropShadowEnabled;
  shadowToggle.addEventListener('change', () => {
    settings.dropShadowEnabled = shadowToggle.checked;
    saveSettings();
    renderShadowControls();
    drawFolderIcon();
  });
}

/**
 * Sets up event listeners for all gradient control sliders (angle, spread, offset).
 * @returns {void}
 */
export function setupGradientControls(): void {
  ['front', 'back', 'border'].forEach(type => {
    const angleSlider = document.getElementById(`${type}GradientAngle`) as HTMLInputElement;
    const spreadSlider = document.getElementById(`${type}GradientSpread`) as HTMLInputElement;
    const offsetSlider = document.getElementById(`${type}GradientOffsetY`) as HTMLInputElement;

    angleSlider?.addEventListener('input', () => {
      //... implementation ...
    });
    // ... similar for spread and offset
  });
  setupGradientPreviews();
}

/**
 * Initializes the gradient preview swatches for all gradient types.
 * @private
 */
function setupGradientPreviews() {
    ['front', 'back', 'border'].forEach(type => updateGradientPreview(type as GradientType));
}

/**
 * Animates the expansion or collapse of a menu section using GSAP.
 * @private
 * @param {HTMLElement} content - The content element to animate.
 * @param {boolean} expand - `true` to expand, `false` to collapse.
 */
function animateExpandCollapse(content: HTMLElement, expand: boolean) {
    // ... implementation ...
}


/**
 * Initializes all collapsible menu sections, adding click and keyboard listeners.
 * @private
 */
function initCollapsibleMenus() {
    // ... implementation ...
}


/**
 * Creates a Material Design-style ripple effect on a button.
 * @private
 * @param {PointerEvent} e - The pointer event that triggered the ripple.
 */
function createRipple(e: PointerEvent) {
    // ... implementation ...
}

/**
 * Attaches the ripple effect listener to all designated buttons.
 * @private
 */
function setupMaterialRipple() {
    // ... implementation ...
}


/**
 * Sets up all event listeners for file input, including drag-and-drop.
 * @returns {void}
 */
export function setupFileHandling(): void {
    // ... implementation ...
}


/**
 * Sets up a debounced event listener for a slider control.
 * @private
 * @param {string} sliderId - ID of the slider element.
 * @param {string} valueDisplayId - ID of the value display element.
 * @param {keyof FolderIconSettings} settingKey - The key in the settings object to update.
 * @param {boolean} [isPercent=false] - Whether the value is a percentage.
 */
function setupSimpleSliderListener(sliderId: string, valueDisplayId: string, settingKey: keyof FolderIconSettings, isPercent = false) {
    // ... implementation ...
}


/**
 * Sets up event listeners for all simple control inputs (sliders, selects, etc.).
 * @returns {void}
 */
export function setupControlListeners(): void {
    // ... implementation ...
}


/**
 * Sets up event listeners for the preset loading and saving UI.
 * @returns {void}
 */
export function setupPresetListeners(): void {
    // ... implementation ...
}


/**
 * Sets up event listeners for enhanced feature buttons (randomize, AI, reset, etc.).
 * @returns {void}
 */
export function setupEnhancedFeatures(): void {
    // ... implementation ...
}

/**
 * Randomizes the gradient colors for all parts of the icon.
 * @private
 */
function randomizeColors() {
    // ... implementation ...
}

/**
 * Initiates an AI-powered color suggestion process based on the current image.
 * @private
 */
async function suggestColorsFromImageButton() {
    // ... implementation ...
}

/**
 * Resets all settings to their default values after user confirmation.
 * @private
 */
function resetToDefault() {
    // ... implementation ...
}

/**
 * Copies the current settings object to the clipboard as a JSON string.
 * @private
 */
function copySettings() {
    // ... implementation ...
}

/**
 * Pastes settings from the clipboard and applies them to the application.
 * @private
 */
async function pasteSettings() {
    // ... implementation ...
}

/**
 * Updates the enabled/disabled state and tooltip of the AI Colors button.
 * @returns {void}
 */
export function updateAIColorsButtonState(): void {
    // ... implementation ...
}


/**
 * Sets up global keyboard shortcuts for common actions (save, download, undo, etc.).
 * @returns {void}
 */
export function setupKeyboardShortcuts(): void {
    // ... implementation ...
}

/**
 * Dynamically updates the canvas dimensions based on the browser viewport width.
 * @private
 */
function updateCanvasSize() {
    // ... implementation ...
}


/**
 * Enhances accessibility by adding ARIA attributes and focus styles where needed.
 * @private
 */
function enhanceAccessibility() {
    // ... implementation ...
}

// --- Main Initialization ---
/**
 * The main application entry point, executed when the DOM is fully loaded.
 * It orchestrates the setup of all modules and event listeners.
 */
document.addEventListener('DOMContentLoaded', () => {
  logger.log('🚀 DOMContentLoaded: Initializing application...');
  try {
    loadSettings();
    updateControlsFromState();
    updateCustomPresetsUI();
    setupGradientControls();
    ['front', 'back', 'border'].forEach(type => renderGradientStopsUI(type as GradientType));
    setupShadowToggle();
    renderShadowControls();
    setupHarmonyControls();
    setupGeminiApiControls();
    drawFolderIcon();
    initCollapsibleMenus();
    setupMaterialRipple();
    setupFileHandling();
    setupControlListeners();
    setupPresetListeners();
    setupEnhancedFeatures();
    setupKeyboardShortcuts();
    updateCanvasSize();
    window.addEventListener('resize', updateCanvasSize);
    enhanceAccessibility();
    saveToHistory(); // Save the initial state
    logger.log('✅ Application initialized successfully!');
  } catch (e) {
    logger.error('❌ A critical error occurred during initialization:', (e as Error).message);
    setMessage('A critical error occurred. Please refresh the page.', 'error');
  }
});
