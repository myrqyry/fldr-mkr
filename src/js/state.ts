/**
 * @file Centralized state management for the folder icon generator app.
 * @module state
 */

export interface FolderIconSettings {
  borderWidth: number;
  cornerRadius: number;
  frontPartOffsetY: number;
  dynamicTabWidth: number;
  dynamicTabOffset: number;
  taperAmount: number;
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
  frontPartOffsetY: 40,
  dynamicTabWidth: 160,
  dynamicTabOffset: 30,
  taperAmount: 10,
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
  currentShapeId: 'folder',
  shapeSettings: {},
};

const LEGACY_SETTINGS_KEY = 'fldr-mkr-settings';
const INTERNAL_HISTORY_LIMIT = 50;

const cloneSettings = <T>(source: T): T => JSON.parse(JSON.stringify(source)) as T;

// Type for deep readonly
type DeepReadonly<T> = {
  readonly [P in keyof T]: T[P] extends object ? DeepReadonly<T[P]> : T[P];
};

// Deep freeze implementation
function deepFreeze<T extends object>(obj: T): DeepReadonly<T> {
  Object.freeze(obj);
  Object.getOwnPropertyNames(obj).forEach(prop => {
    const value = (obj as any)[prop];
    if (value !== null && typeof value === 'object' && !Object.isFrozen(value)) {
      deepFreeze(value);
    }
  });
  return obj as DeepReadonly<T>;
}

export interface AppState {
  settings: FolderIconSettings;
  loadedImage: HTMLImageElement | null;
  loadedImageBase64: string | null;
  history: FolderIconSettings[];
  currentHistoryIndex: number;
}

export class StateManager {
  private settings: FolderIconSettings;
  private loadedImage: HTMLImageElement | null = null;
  private loadedImageBase64: string | null = null;
  private subscribers: Set<(state: AppState) => void> = new Set();
  private history: FolderIconSettings[] = [];
  private currentHistoryIndex = -1;

  constructor() {
    this.settings = this.loadSettings();
    this.pushHistorySnapshot();
  }

  /**
   * Returns a deep-frozen copy of the current state
   * External code cannot mutate the returned object
   */
  public getState(): DeepReadonly<AppState> {
    return deepFreeze({
      settings: cloneSettings(this.settings),
      loadedImage: this.loadedImage,
      loadedImageBase64: this.loadedImageBase64,
      history: this.history.map(h => cloneSettings(h)),
      currentHistoryIndex: this.currentHistoryIndex,
    });
  }

  /**
   * Returns a shallow copy of settings for backwards compatibility
   * @deprecated Use getState().settings instead
   */
  public getSettings(): Readonly<FolderIconSettings> {
    return Object.freeze({ ...this.settings });
  }

  public updateSettings(newSettings: Partial<FolderIconSettings>): void {
    // Create new settings object to ensure immutability
    const updatedSettings = { ...this.settings, ...newSettings };

    // Validate settings before applying
    if (this.validateSettings(updatedSettings)) {
      this.settings = updatedSettings;
      this.pushHistorySnapshot();
      this.saveSettingsToStorage(this.settings);
      this.notifySubscribers();
    } else {
      console.error('Invalid settings provided');
    }
  }

  public setLoadedImage(image: HTMLImageElement | null, base64: string | null): void {
    this.loadedImage = image;
    this.loadedImageBase64 = base64;
    this.notifySubscribers();
  }

  public resetLoadedImage(): void {
    this.loadedImage = null;
    this.loadedImageBase64 = null;
    this.notifySubscribers();
  }

  public resetSettingsToDefaults(): void {
    const defaults = cloneSettings(defaultSettings);
    this.replaceSettings(defaults);
    this.pushHistorySnapshot();
    this.saveSettingsToStorage(this.settings);
    this.notifySubscribers();
  }

  public subscribe(callback: (state: AppState) => void): () => void {
    this.subscribers.add(callback);
    return () => this.subscribers.delete(callback);
  }

  // Implement undo/redo properly
  public undo(): boolean {
    if (this.currentHistoryIndex > 0) {
      this.currentHistoryIndex--;
      this.settings = cloneSettings(this.history[this.currentHistoryIndex]);
      this.saveSettingsToStorage(this.settings);
      this.notifySubscribers();
      return true;
    }
    return false;
  }

  public redo(): boolean {
    if (this.currentHistoryIndex < this.history.length - 1) {
      this.currentHistoryIndex++;
      this.settings = cloneSettings(this.history[this.currentHistoryIndex]);
      this.saveSettingsToStorage(this.settings);
      this.notifySubscribers();
      return true;
    }
    return false;
  }

  private validateSettings(settings: FolderIconSettings): boolean {
    return (
      typeof settings.borderWidth === 'number' &&
      settings.borderWidth >= 0 &&
      typeof settings.cornerRadius === 'number' &&
      settings.cornerRadius >= 0
    );
  }

  private replaceSettings(nextSettings: FolderIconSettings): void {
    this.settings = nextSettings;
  }

  private pushHistorySnapshot(): void {
    // Remove any redo history when making a new change
    if (this.history.length > 0) {
       this.history = this.history.slice(0, this.currentHistoryIndex + 1);
    }

    const snapshot = cloneSettings(this.settings);
    this.history.push(snapshot);

    // Keep history within limit
    if (this.history.length > INTERNAL_HISTORY_LIMIT) {
      this.history.shift();
    } else {
      this.currentHistoryIndex = this.history.length - 1;
    }
  }

  private notifySubscribers(): void {
    const snapshot = this.getState() as unknown as AppState;
    this.subscribers.forEach((callback) => callback(snapshot));
  }

  private loadSettings(): FolderIconSettings {
    try {
      const stored =
        localStorage.getItem(SETTINGS_KEY) ?? localStorage.getItem(LEGACY_SETTINGS_KEY);
      if (stored) {
        const parsed = JSON.parse(stored);
        const defaults = cloneSettings(defaultSettings);
        return { ...defaults, ...parsed };
      }
    } catch (error) {
      console.error('Error loading settings:', error);
    }
    return cloneSettings(defaultSettings);
  }

  private saveSettingsToStorage(nextSettings: FolderIconSettings): void {
    try {
      const serialized = JSON.stringify(nextSettings);
      localStorage.setItem(SETTINGS_KEY, serialized);
      localStorage.setItem(LEGACY_SETTINGS_KEY, serialized);
    } catch (error) {
      console.error('Error saving settings:', error);
    }
  }
}

export const stateManager = new StateManager();

// Create a Proxy for settings to ensure legacy code sees the latest values
export const settings: FolderIconSettings = new Proxy({} as FolderIconSettings, {
    get: (target, prop) => {
        const currentSettings = stateManager.getState().settings as any;
        return currentSettings[prop];
    },
    // We do NOT allow setting properties directly on the proxy in this improved version,
    // encouraging use of updateSettings. However, for legacy compatibility, we could map it to updateSettings.
    set: (target, prop, value) => {
        console.warn(`Deprecated: Direct mutation of settings.${String(prop)} is discouraged. Use updateSettings instead.`);
        stateManager.updateSettings({ [prop as string]: value });
        return true;
    }
});

// For loadedImage, we can't easily proxy a variable that can be null or object.
// But we can export a variable that we keep updated via subscription.
export let loadedImage: HTMLImageElement | null = stateManager.getState().loadedImage;
export let loadedImageBase64: string | null = stateManager.getState().loadedImageBase64;

// Keep local variables in sync
stateManager.subscribe((state) => {
    loadedImage = state.loadedImage;
    loadedImageBase64 = state.loadedImageBase64;
});


export const getState = () => stateManager.getState();
export const updateSettings = (newSettings: Partial<FolderIconSettings>) => stateManager.updateSettings(newSettings);
export const subscribe = (callback: (state: AppState) => void) => stateManager.subscribe(callback);
export const setLoadedImage = (image: HTMLImageElement | null, base64: string | null) => stateManager.setLoadedImage(image, base64);
export const resetLoadedImage = () => stateManager.resetLoadedImage();
export const resetSettingsToDefaults = () => stateManager.resetSettingsToDefaults();

/**
 * API Key for Gemini features (configure as needed).
 * @type {string}
 */
export const API_KEY = ''; // IMPORTANT: Add your Gemini API Key here if you want to use the AI features.
