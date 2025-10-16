import { describe, it, expect, beforeEach, vi, afterEach } from 'vitest';
import {
  settings,
  defaultSettings,
  updateSettings,
  resetSettingsToDefaults,
  getSettings,
} from './state';

describe('state management', () => {
  beforeEach(() => {
    // We need to manually reset the state to default before each test
    // to ensure a clean slate.
    updateSettings({ ...defaultSettings });
    localStorage.clear();
    vi.spyOn(window, 'confirm').mockImplementation(() => true);
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('should not leave stale references after reset', () => {
    const settingsRef = getSettings();
    updateSettings({ borderWidth: 100 });
    expect(settingsRef.borderWidth).toBe(100);

    resetSettingsToDefaults();

    expect(settingsRef.borderWidth).toBe(defaultSettings.borderWidth);
  });


});