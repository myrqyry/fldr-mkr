import { describe, it, expect, beforeEach, vi } from 'vitest';
import { StateManager, defaultSettings } from './state-manager';

describe('StateManager', () => {
  let stateManager: StateManager;

  beforeEach(() => {
    localStorage.clear();
    stateManager = new StateManager();
  });

  it('should initialize with default settings if localStorage is empty', () => {
    const state = stateManager.getState();
    expect(state.settings).toEqual(defaultSettings);
    expect(state.loadedImage).toBeNull();
    expect(state.loadedImageBase64).toBeNull();
  });

  it('should load settings from localStorage if available', () => {
    const storedSettings = { ...defaultSettings, borderWidth: 10 };
    localStorage.setItem('fldr-mkr-settings', JSON.stringify(storedSettings));
    const newStateManager = new StateManager();
    const state = newStateManager.getState();
    expect(state.settings.borderWidth).toBe(10);
  });

  it('should update settings', () => {
    stateManager.updateSettings({ cornerRadius: 20 });
    const state = stateManager.getState();
    expect(state.settings.cornerRadius).toBe(20);
  });

  it('should save settings to localStorage on update', () => {
    stateManager.updateSettings({ taperAmount: 5 });
    const stored = localStorage.getItem('fldr-mkr-settings');
    expect(stored).not.toBeNull();
    const parsed = JSON.parse(stored!);
    expect(parsed.taperAmount).toBe(5);
  });

  it('should handle image loading', () => {
    const mockImage = new Image();
    const mockBase64 = 'somesortofbase64string';
    stateManager.setLoadedImage(mockImage, mockBase64);
    const state = stateManager.getState();
    expect(state.loadedImage).toBe(mockImage);
    expect(state.loadedImageBase64).toBe(mockBase64);
  });

  it('should reset the loaded image', () => {
    const mockImage = new Image();
    stateManager.setLoadedImage(mockImage, 'base64');
    stateManager.resetLoadedImage();
    const state = stateManager.getState();
    expect(state.loadedImage).toBeNull();
    expect(state.loadedImageBase64).toBeNull();
  });

  it('should reset settings to defaults', () => {
    stateManager.updateSettings({ borderWidth: 99 });
    stateManager.resetSettingsToDefaults();
    const state = stateManager.getState();
    expect(state.settings.borderWidth).toBe(defaultSettings.borderWidth);
  });

  it('should notify subscribers on state change', () => {
    const subscriber = vi.fn();
    stateManager.subscribe(subscriber);

    stateManager.updateSettings({ borderWidth: 15 });

    expect(subscriber).toHaveBeenCalledTimes(1);
    const newState = subscriber.mock.calls[0][0];
    expect(newState.settings.borderWidth).toBe(15);
  });

  it('should allow unsubscribing', () => {
    const subscriber = vi.fn();
    const unsubscribe = stateManager.subscribe(subscriber);

    unsubscribe();

    stateManager.updateSettings({ borderWidth: 25 });

    expect(subscriber).not.toHaveBeenCalled();
  });

  it('returns immutable snapshots in O(1) without cloning', () => {
    const first = stateManager.getState();
    const second = stateManager.getState();

    expect(second.settings).toBe(first.settings);
    expect(stateManager.getSettingsSnapshot()).toBe(first.settings);

    const previous = stateManager.getState().settings;
    stateManager.updateSettings({ cornerRadius: 31 });
    const next = stateManager.getState().settings;

    expect(next).not.toBe(previous);
    expect(previous.cornerRadius).not.toBe(31);
    expect(next.cornerRadius).toBe(31);
  });

  it('coalesces transaction updates into a single history entry', () => {
    const initialHistory = stateManager.getState().history.length;

    stateManager.beginTransaction();
    for (let i = 0; i < 20; i++) {
      stateManager.updateSettings({ taperAmount: i });
    }

    expect(stateManager.getState().history.length).toBe(initialHistory);
    expect(stateManager.getState().settings.taperAmount).toBe(19);

    stateManager.commitTransaction();

    expect(stateManager.getState().history.length).toBe(initialHistory + 1);
    expect(stateManager.canUndo()).toBe(true);

    expect(stateManager.undo()).toBe(true);
    expect(stateManager.getState().settings.taperAmount).toBe(defaultSettings.taperAmount);
    expect(stateManager.canRedo()).toBe(true);

    expect(stateManager.redo()).toBe(true);
    expect(stateManager.getState().settings.taperAmount).toBe(19);
  });

  it('drops redo entries when a new update happens after undo', () => {
    stateManager.updateSettings({ borderWidth: 10 });
    stateManager.updateSettings({ borderWidth: 20 });
    expect(stateManager.undo()).toBe(true);
    expect(stateManager.getState().settings.borderWidth).toBe(10);

    stateManager.updateSettings({ borderWidth: 30 });

    expect(stateManager.canRedo()).toBe(false);
    expect(stateManager.getState().settings.borderWidth).toBe(30);
    expect(stateManager.getState().currentHistoryIndex).toBe(2);
  });

  it('sanitizes untrusted values before merging', () => {
    const malicious = JSON.parse(
      '{"borderWidth": "wide", "shapeSettings": {"__proto__": {"polluted": true}}}'
    );
    malicious.cornerRadius = Number.NaN;
    stateManager.updateSettings(malicious);

    const settings = stateManager.getState().settings;
    expect(settings.borderWidth).toBe(defaultSettings.borderWidth);
    expect(Number.isFinite(settings.cornerRadius)).toBe(true);
    expect(({} as Record<string, unknown>).polluted).toBeUndefined();
  });

  it('rejects unsafe SVG badge payloads during hydration', () => {
    const stored = {
      ...defaultSettings,
      badgeSvgPath: `data:image/svg+xml,${encodeURIComponent('<svg onload="alert(1)"></svg>')}`,
    };
    localStorage.setItem('folderIconGeneratorSettings_v11', JSON.stringify(stored));
    const loaded = new StateManager().getState().settings;
    expect(loaded.badgeSvgPath).toBe('');
  });
});
