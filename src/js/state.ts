/**
 * @file Centralized state management using Zustand for the folder icon generator app.
 * @module state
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
  imageWarpMode: string;
  imageFolderAlignment: boolean;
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
  currentShapeId: string;
  shapeSettings: Record<string, any>;
  [key: string]: any; // For dynamic access
}

/**
 * LocalStorage key for app settings.
 * @type {string}
 */
export const SETTINGS_KEY = 'folderIconGeneratorSettings_v11';
/**
 * LocalStorage key for custom presets.
 * @type {string}
 */
export const CUSTOM_PRESETS_KEY = 'folderIconGeneratorCustomPresets_v1';
/**
 * Tab height in px.
 * @type {number}
 */
export const TAB_HEIGHT = 45;
/**
 * Back panel inset in px.
 * @type {number}
 */
export const BACK_PANEL_INSET = 5;

/**
 * Default settings for folder icon generation.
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
  imageWarpMode: 'simple',
  imageFolderAlignment: true,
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
  currentShapeId: 'rectangle',
  shapeSettings: {},
};

/**
 * Loads settings from local storage, merging them with defaults.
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
 * Saves the current settings object to local storage.
 * @param {FolderIconSettings} settings - The settings object to save.
 */
function saveSettingsToStorage(settings: FolderIconSettings): void {
  try {
    localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
  } catch (error) {
    console.error('Error saving settings:', error);
  }
}

/**
 * App state management
 */
export let settings: FolderIconSettings = loadSettings();
export let loadedImage: HTMLImageElement | null = null;
export let loadedImageBase64: string | null = null;

/**
 * Updates the global settings object with new values and saves it to storage.
 * @param {Partial<FolderIconSettings>} newSettings - An object containing the settings to update.
 */
export function updateSettings(newSettings: Partial<FolderIconSettings>): void {
  settings = { ...settings, ...newSettings };
  saveSettingsToStorage(settings);
}

/**
 * Resets the global settings object to the default values.
 */
export function resetSettingsToDefaults(): void {
  // Clear the existing settings object
  for (const key in settings) {
    if (Object.prototype.hasOwnProperty.call(settings, key)) {
      delete settings[key];
    }
  }
  // Assign the default settings to the existing object
  Object.assign(settings, defaultSettings);
  saveSettingsToStorage(settings);
}

/**
 * Sets the currently loaded image and its base64 representation in the state.
 * @param {HTMLImageElement} image - The loaded image element.
 * @param {string} base64Data - The base64-encoded string of the image.
 */
export function setLoadedImage(image: HTMLImageElement, base64Data: string): void {
  loadedImage = image;
  loadedImageBase64 = base64Data;
}

/**
 * Resets the loaded image and its base64 data from the state.
 */
export function resetLoadedImage(): void {
  loadedImage = null;
  loadedImageBase64 = null;
}

/**
 * Returns the current settings object.
 * @returns {FolderIconSettings} The current settings.
 */
export function getSettings(): FolderIconSettings {
  return settings;
}

/**
 * API Key for Gemini features (configure as needed).
 * @type {string}
 */
export const API_KEY = ''; // IMPORTANT: Add your Gemini API Key here if you want to use the AI features.
