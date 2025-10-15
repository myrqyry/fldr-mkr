import { describe, it, expect, beforeEach } from 'vitest';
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
    // to ensure a clean slate, but we can't use the buggy function to do it.
    // So we'll use updateSettings to restore defaults.
    updateSettings(defaultSettings);
    localStorage.clear();
  });

  it('should not leave stale references after reset', () => {
    // 1. Mimic a component grabbing the settings object on initialization.
    const settingsRef = getSettings();

    // 2. Modify a setting.
    updateSettings({ borderWidth: 100 });
    expect(settingsRef.borderWidth).toBe(100); // This should pass, as updateSettings mutates the object.

    // 3. Reset to defaults using the buggy function.
    resetSettingsToDefaults();

    // 4. Verify that our original reference now points to the default value.
    // This assertion will fail. resetSettingsToDefaults creates a new object,
    // leaving our `settingsRef` pointing to the old, modified object.
    expect(settingsRef.borderWidth).toBe(defaultSettings.borderWidth);
  });
});