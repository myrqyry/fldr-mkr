/**
 * @file Centralized state management for the folder icon generator application.
 * @module state
 * @description This file initializes and manages the global application state,
 * including default settings, user-configurable options, and the currently loaded image.
 * It handles loading settings from and saving settings to localStorage.
 */

/**
 * Defines the comprehensive set of settings for generating a folder icon.
 * This interface includes properties for controlling the folder's shape, colors, gradients,
 * borders, shadows, text overlays, and badges.
 *
 * @property {any} [key: string] - Allows for dynamic property access.
 */
export interface FolderIconSettings {
  borderWidth: number;
  cornerRadius: number;
  taperAmount: number;
  frontPartOffsetY: number;
  dynamicTabWidth: number;
  dynamicTabOffset: number;
  frontGradientStops: string[];
  frontGradientAngle: number;
  frontGradientSpread: number;
  frontGradientOffsetY: number;
  backGradientStops: string[];
  backGradientAngle: number;
  backGradientSpread: number;
  backGradientOffsetY: number;
  borderGradientStops: string[];
  borderGradientAngle: number;
  borderGradientSpread: number;
  borderGradientOffsetY: number;
  highlightStrength: number;
  currentImageOpacity: number;
  imageFit: string;
  currentBlendMode: string;
  imageBlur: number;
  imageBrightness: number;
  imageContrast: number;
  imageSaturation: number;
  imageScaleX: number;
  imageScaleY: number;
  imageOffsetX: number;
  imageOffsetY: number;
  imageSkewX: number;
  imageSkewY: number;
  imageSkewZ: number;
  imageRotation: number;
  dropShadowEnabled: boolean;
  shadowColor: string;
  shadowBlur: number;
  shadowOffsetX: number;
  shadowOffsetY: number;
  shadowOpacity: number;
  shadowSpread: number;
  textOverlayEnabled: boolean;
  textOverlayContent: string;
  textOverlayFont: string;
  textOverlaySize: number;
  textOverlayColor: string;
  textOverlayX: number;
  textOverlayY: number;
  textOverlayAlign: string;
  textOverlayBaseline: string;
  textOverlayBold: boolean;
  textOverlayItalic: boolean;
  textOverlayOpacity: number;
  textOverlayShadowEnabled: boolean;
  textOverlayShadowColor: string;
  textOverlayShadowBlur: number;
  textOverlayShadowOffsetX: number;
  textOverlayShadowOffsetY: number;
  textOverlayStrokeEnabled: boolean;
  textOverlayStrokeColor: string;
  textOverlayStrokeWidth: number;
  textOverlayRotation: number;
  badgeEnabled: boolean;
  badgeType: string;
  badgeEmoji: string;
  badgeSvgPath: string;
  badgeSize: number;
  badgeX: number;
  badgeY: number;
  badgeOpacity: number;
  badgeRotation: number;
  badgeShadowEnabled: boolean;
  badgeShadowColor: string;
  badgeShadowBlur: number;
  [key: string]: any;
}

/**
 * The key used to store and retrieve the main application settings from localStorage.
 * @type {string}
 */
export const SETTINGS_KEY = 'folderIconGeneratorSettings_v11';

/**
 * The key used to store and retrieve user-created custom presets from localStorage.
 * @type {string}
 */
export const CUSTOM_PRESETS_KEY = 'folderIconGeneratorCustomPresets_v1';

/**
 * The fixed height of the folder's top tab in pixels.
 * @type {number}
 */
export const TAB_HEIGHT = 45;

/**
 * The fixed inset of the back panel of the folder in pixels.
 * @type {number}
 */
export const BACK_PANEL_INSET = 5;

/**
 * An object containing the default values for all folder icon settings.
 * This is used to initialize the application state and to reset settings.
 * @type {FolderIconSettings}
 */
export const defaultSettings: FolderIconSettings = {
  borderWidth: 6,
  cornerRadius: 15,
  taperAmount: 20,
  frontPartOffsetY: 10,
  dynamicTabWidth: 160,
  dynamicTabOffset: 30,
  frontGradientStops: ['#45475a', '#585b70'],
  frontGradientAngle: 90,
  frontGradientSpread: 100,
  frontGradientOffsetY: 0,
  backGradientStops: ['#313244', '#1e1e2e'],
  backGradientAngle: 90,
  backGradientSpread: 100,
  backGradientOffsetY: 0,
  borderGradientStops: ['#cba6f7', '#89b4fa'],
  borderGradientAngle: 45,
  borderGradientSpread: 100,
  borderGradientOffsetY: 0,
  highlightStrength: 0.5,
  currentImageOpacity: 1.0,
  imageFit: 'cover',
  currentBlendMode: 'source-over',
  imageBlur: 0,
  imageBrightness: 100,
  imageContrast: 100,
  imageSaturation: 100,
  imageScaleX: 100,
  imageScaleY: 100,
  imageOffsetX: 0,
  imageOffsetY: 0,
  imageSkewX: 0,
  imageSkewY: 0,
  imageSkewZ: 0,
  imageRotation: 0,
  dropShadowEnabled: false,
  shadowColor: '#000000',
  shadowBlur: 8,
  shadowOffsetX: 3,
  shadowOffsetY: 4,
  shadowOpacity: 0.4,
  shadowSpread: 0,
  textOverlayEnabled: false,
  textOverlayContent: 'Folder',
  textOverlayFont: 'Inter, sans-serif',
  textOverlaySize: 48,
  textOverlayColor: '#ffffff',
  textOverlayX: 50,
  textOverlayY: 50,
  textOverlayAlign: 'center',
  textOverlayBaseline: 'middle',
  textOverlayBold: true,
  textOverlayItalic: false,
  textOverlayOpacity: 1.0,
  textOverlayShadowEnabled: true,
  textOverlayShadowColor: '#000000',
  textOverlayShadowBlur: 4,
  textOverlayShadowOffsetX: 2,
  textOverlayShadowOffsetY: 2,
  textOverlayStrokeEnabled: false,
  textOverlayStrokeColor: '#000000',
  textOverlayStrokeWidth: 2,
  textOverlayRotation: 0,
  badgeEnabled: false,
  badgeType: 'emoji',
  badgeEmoji: '⭐',
  badgeSvgPath: '',
  badgeSize: 64,
  badgeX: 85,
  badgeY: 15,
  badgeOpacity: 1.0,
  badgeRotation: 0,
  badgeShadowEnabled: true,
  badgeShadowColor: '#000000',
  badgeShadowBlur: 8,
};

/**
 * Internal function to load settings from localStorage. If no settings are found
 * or if there's an error, it returns a copy of the default settings.
 * @private
 * @returns {FolderIconSettings} The loaded or default settings.
 */
function loadSettings(): FolderIconSettings {
  try {
    const stored = localStorage.getItem(SETTINGS_KEY);
    if (stored) {
      const parsed = JSON.parse(stored);
      return { ...defaultSettings, ...parsed };
    }
  } catch (error) {
    console.error('Error loading settings:', error);
  }
  return { ...defaultSettings };
}

/**
 * Internal function to save the current settings object to localStorage.
 * @private
 * @param {FolderIconSettings} settingsToSave - The settings object to save.
 */
function saveSettingsToStorage(settingsToSave: FolderIconSettings): void {
  try {
    localStorage.setItem(SETTINGS_KEY, JSON.stringify(settingsToSave));
  } catch (error) {
    console.error('Error saving settings:', error);
  }
}

/**
 * The global, mutable settings object for the application.
 * It is initialized with values loaded from localStorage or with the `defaultSettings`.
 * **Note:** This object is mutated directly by functions like `updateSettings` and `resetSettingsToDefaults`
 * to ensure all parts of the application that reference it see the latest state.
 *
 * @type {FolderIconSettings}
 */
export let settings: FolderIconSettings = loadSettings();

/**
 * Holds the currently loaded `HTMLImageElement` to be displayed on the folder icon.
 * It is `null` if no image has been loaded.
 *
 * @type {HTMLImageElement | null}
 */
export let loadedImage: HTMLImageElement | null = null;

/**
 * Stores the base64 representation of the currently loaded image.
 * This is useful for saving and re-loading the image data without user interaction.
 * It is `null` if no image has been loaded.
 *
 * @type {string | null}
 */
export let loadedImageBase64: string | null = null;

/**
 * Updates the global settings object with a set of new values.
 * This function performs a shallow merge of the new settings into the existing
 * settings object and then persists the updated state to localStorage.
 *
 * @param {Partial<FolderIconSettings>} newSettings - An object containing the settings to update.
 */
export function updateSettings(newSettings: Partial<FolderIconSettings>): void {
  settings = { ...settings, ...newSettings };
  saveSettingsToStorage(settings);
}

/**
 * Resets the global settings object to its default values.
 * This function directly mutates the `settings` object to ensure that all modules
 * referencing it receive the updates, and then saves the cleared state to localStorage.
 */
export function resetSettingsToDefaults(): void {
  // Clear the existing settings object by deleting all its properties.
  for (const key in settings) {
    if (Object.prototype.hasOwnProperty.call(settings, key)) {
      delete settings[key];
    }
  }
  // Assign the default settings properties to the now-empty settings object.
  Object.assign(settings, defaultSettings);
  saveSettingsToStorage(settings);
}

/**
 * Sets the currently loaded image and its base64 representation in the global state.
 *
 * @param {HTMLImageElement} image - The image element that has been loaded by the browser.
 * @param {string} base64Data - The base64-encoded string representation of the image.
 */
export function setLoadedImage(image: HTMLImageElement, base64Data: string): void {
  loadedImage = image;
  loadedImageBase64 = base64Data;
}

/**
 * Clears the currently loaded image and its base64 data from the global state.
 */
export function resetLoadedImage(): void {
  loadedImage = null;
  loadedImageBase64 = null;
}

/**
 * Retrieves the current, up-to-date settings object.
 *
 * @returns {FolderIconSettings} The current application settings.
 */
export function getSettings(): FolderIconSettings {
  return settings;
}

/**
 * Holds the API key for Google Gemini features.
 * **IMPORTANT:** A valid API key must be inserted here to enable AI-powered features
 * like color palette generation.
 * @type {string}
 */
export const API_KEY = '';
