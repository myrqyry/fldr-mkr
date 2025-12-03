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
});
