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
    updateSettings({ borderWidth: 100 });
    expect(getSettings().borderWidth).toBe(100);

    resetSettingsToDefaults();

    expect(getSettings().borderWidth).toBe(defaultSettings.borderWidth);
  });

});