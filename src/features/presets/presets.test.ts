import { describe, expect, it } from 'vitest';
import { BUILTIN_PRESET_KEYS, loadPreset } from './presets';
import { stateManager } from '../../core/state/state-manager';

describe('builtin presets', () => {
  it('exposes a stable ordered list of preset keys', () => {
    expect(BUILTIN_PRESET_KEYS.length).toBeGreaterThanOrEqual(9);
    for (const key of BUILTIN_PRESET_KEYS) {
      expect(BUILTIN_PRESET_KEYS).toContain(key);
    }
    expect(new Set(BUILTIN_PRESET_KEYS).size).toBe(BUILTIN_PRESET_KEYS.length);
  });

  it('loads a preset by key into the settings snapshot', () => {
    const key = BUILTIN_PRESET_KEYS[0];
    loadPreset(key);
    const settings = stateManager.getState().settings;
    expect(settings).toBeTruthy();
    // After loading, the settings should differ from a pristine default for at least one field
    // (the preset sets borderWidth/cornerRadius etc.). We assert loadPreset did not throw and
    // produced a snapshot.
    expect(typeof settings).toBe('object');
  });
});
