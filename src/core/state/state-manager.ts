/**
 * @file Centralized state management for the folder icon generator app.
 * @module state
 */

import { sanitizeSettingsPatch } from './settings-schema';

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
  textOverlayGoogleFont: string;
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
  effectSettings?: Record<string, Record<string, unknown>>;
  activePreEffect?: string;
  activePostEffect?: string;
  spineWidth?: number;
  flapHeight?: number;
  showNotch?: boolean;
  [key: string]: any;
}

export const SETTINGS_KEY = 'folderIconGeneratorSettings_v11';
export const CUSTOM_PRESETS_KEY = 'folderIconGeneratorCustomPresets_v1';
export const TAB_HEIGHT = 45;
export const BACK_PANEL_INSET = 5;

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
  textOverlayGoogleFont: '',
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

const isDev = (() => {
  try {
    return Boolean((import.meta as unknown as { env?: { DEV?: boolean } }).env?.DEV);
  } catch {
    return false;
  }
})();

function deepFreeze<T>(value: T): T {
  if (value && typeof value === 'object' && !Object.isFrozen(value)) {
    Object.freeze(value);
    for (const key of Object.keys(value as Record<string, unknown>)) {
      deepFreeze((value as Record<string, unknown>)[key]);
    }
  }
  return value;
}

function isPlainObject(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function clonePlainRecord<T>(record: T): T {
  if (!isPlainObject(record)) return record;
  const copy: Record<string, unknown> = {};
  for (const [key, value] of Object.entries(record)) {
    copy[key] = isPlainObject(value)
      ? clonePlainRecord(value)
      : Array.isArray(value)
        ? [...value]
        : value;
  }
  return copy as T;
}

const NESTED_ARRAY_KEYS = new Set(['frontGradientStops', 'backGradientStops', 'borderGradientStops']);
const NESTED_RECORD_KEYS = new Set(['shapeSettings', 'effectSettings']);

function buildNextSettings(
  current: FolderIconSettings,
  patch: Partial<FolderIconSettings>
): FolderIconSettings {
  const prepared: Record<string, unknown> = {};
  for (const key of Object.keys(patch)) {
    const value = (patch as Record<string, unknown>)[key];
    if (NESTED_ARRAY_KEYS.has(key) && Array.isArray(value)) {
      prepared[key] = [...value];
    } else if (NESTED_RECORD_KEYS.has(key) && isPlainObject(value)) {
      prepared[key] = clonePlainRecord(value);
    } else {
      prepared[key] = value;
    }
  }
  return { ...current, ...prepared } as FolderIconSettings;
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
  private pendingUpdate: Partial<FolderIconSettings> | null = null;
  private updateTimeout: number | null = null;
  private transactionActive = false;
  private transactionDirty = false;
  private transactionStart: FolderIconSettings | null = null;

  constructor() {
    this.settings = this.finalize(this.loadSettings());
    this.pushHistorySnapshot();
  }

  private finalize(settings: FolderIconSettings): FolderIconSettings {
    return isDev ? deepFreeze(settings) : settings;
  }

  /**
   * Returns the current state using immutable references in O(1).
   * Settings and history snapshots are treated as frozen values; callers that
   * need to mutate must construct a new object and call updateSettings().
   */
  public getState(): AppState {
    return {
      settings: this.settings,
      loadedImage: this.loadedImage,
      loadedImageBase64: this.loadedImageBase64,
      history: this.history,
      currentHistoryIndex: this.currentHistoryIndex,
    };
  }

  /** O(1) read of the current immutable settings snapshot. */
  public getSettingsSnapshot(): FolderIconSettings {
    return this.settings;
  }

  /**
   * Returns a shallow copy of settings for backwards compatibility
   * @deprecated Use getState().settings instead
   */
  public getSettings(): FolderIconSettings {
    return { ...this.settings };
  }

  public updateSettings(newSettings: Partial<FolderIconSettings>): void {
    if (!isPlainObject(newSettings)) return;

    const { settings: sanitized } = sanitizeSettingsPatch(newSettings);
    const keys = Object.keys(sanitized);
    if (keys.length === 0) return;

    const hasChange = keys.some(
      (key) => !Object.is((this.settings as Record<string, unknown>)[key], (sanitized as Record<string, unknown>)[key])
    );
    if (!hasChange) return;

    this.settings = this.finalize(buildNextSettings(this.settings, sanitized));

    if (this.transactionActive) {
      this.transactionDirty = true;
      this.notifySubscribers();
      return;
    }

    this.pushHistorySnapshot();
    this.saveSettingsToStorage(this.settings);
    this.notifySubscribers();
  }

  /**
   * Update multiple settings at once without triggering intermediate redraws
   */
  public batchUpdateSettings(updates: Partial<FolderIconSettings>): void {
    this.updateSettings(updates);
  }

  /**
   * Queue an update that will be batched with others
   */
  public queueSettingsUpdate(updates: Partial<FolderIconSettings>): void {
    this.pendingUpdate = {
      ...this.pendingUpdate,
      ...updates
    };

    if (this.updateTimeout) {
      window.clearTimeout(this.updateTimeout);
    }

    this.updateTimeout = window.setTimeout(() => {
      if (this.pendingUpdate) {
        this.batchUpdateSettings(this.pendingUpdate);
        this.pendingUpdate = null;
      }
    }, 50);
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
    this.transactionActive = false;
    this.transactionDirty = false;
    this.transactionStart = null;
    this.settings = this.finalize(cloneSettings(defaultSettings));
    this.pushHistorySnapshot();
    this.saveSettingsToStorage(this.settings);
    this.notifySubscribers();
  }

  public subscribe(callback: (state: AppState) => void): () => void {
    this.subscribers.add(callback);
    return () => this.subscribers.delete(callback);
  }

  /**
   * Starts a coalesced update transaction. Updates inside the transaction
   * redraw live but record a single history snapshot and storage write on
   * commit.
   */
  public beginTransaction(): void {
    if (this.transactionActive) return;
    this.transactionActive = true;
    this.transactionDirty = false;
    this.transactionStart = this.settings;
  }

  public commitTransaction(): void {
    if (!this.transactionActive) return;
    this.transactionActive = false;
    const dirty = this.transactionDirty;
    this.transactionDirty = false;
    this.transactionStart = null;
    if (!dirty) return;

    this.pushHistorySnapshot();
    this.saveSettingsToStorage(this.settings);
    this.notifySubscribers();
  }

  public cancelTransaction(): void {
    if (!this.transactionActive) return;
    const start = this.transactionStart;
    this.transactionActive = false;
    this.transactionDirty = false;
    this.transactionStart = null;
    if (start && start !== this.settings) {
      this.settings = start;
      this.notifySubscribers();
    }
  }

  public isTransactionActive(): boolean {
    return this.transactionActive;
  }

  public canUndo(): boolean {
    return this.currentHistoryIndex > 0;
  }

  public canRedo(): boolean {
    return this.currentHistoryIndex < this.history.length - 1;
  }

  public undo(): boolean {
    if (this.transactionActive) this.commitTransaction();
    if (!this.canUndo()) return false;
    this.currentHistoryIndex--;
    this.settings = this.history[this.currentHistoryIndex];
    this.saveSettingsToStorage(this.settings);
    this.notifySubscribers();
    return true;
  }

  public redo(): boolean {
    if (this.transactionActive) this.commitTransaction();
    if (!this.canRedo()) return false;
    this.currentHistoryIndex++;
    this.settings = this.history[this.currentHistoryIndex];
    this.saveSettingsToStorage(this.settings);
    this.notifySubscribers();
    return true;
  }

  private pushHistorySnapshot(): void {
    const base =
      this.history.length > 0 ? this.history.slice(0, this.currentHistoryIndex + 1) : [];
    const nextHistory = [...base, this.finalize(this.settings)];
    if (nextHistory.length > INTERNAL_HISTORY_LIMIT) {
      nextHistory.shift();
    }
    this.history = nextHistory;
    this.currentHistoryIndex = this.history.length - 1;
  }

  private notifySubscribers(): void {
    const snapshot = this.getState();
    this.subscribers.forEach((callback) => {
      try {
        callback(snapshot);
      } catch (error) {
        console.error('Error in state subscriber:', error);
      }
    });
  }

  private loadSettings(): FolderIconSettings {
    const defaults = cloneSettings(defaultSettings);
    try {
      const stored = localStorage.getItem(SETTINGS_KEY) ?? localStorage.getItem(LEGACY_SETTINGS_KEY);
      if (stored) {
        const parsed: unknown = JSON.parse(stored);
        const { settings: patch } = sanitizeSettingsPatch(parsed);
        return { ...defaults, ...patch };
      }
    } catch (error) {
      console.error('Error loading settings:', error);
    }
    return defaults;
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
// Expose stateManager to window for testing/debugging
(window as any).stateManager = stateManager;

// Create a Proxy for settings to ensure legacy code sees the latest values
// Kept for backward compatibility with existing code that imports 'settings'
export const settings: FolderIconSettings = new Proxy({} as FolderIconSettings, {
    get: (_target, prop) => {
        const currentSettings = stateManager.getSettingsSnapshot() as any;
        return currentSettings[prop];
    },
    set: (_target, prop, value) => {
        console.warn(`Deprecated: Direct mutation of settings.${String(prop)} is discouraged. Use updateSettings instead.`);
        stateManager.updateSettings({ [prop as string]: value });
        return true;
    }
});

// Deprecated exports - prefer using stateManager methods directly
export let loadedImage: HTMLImageElement | null = stateManager.getState().loadedImage;
export let loadedImageBase64: string | null = stateManager.getState().loadedImageBase64;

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
