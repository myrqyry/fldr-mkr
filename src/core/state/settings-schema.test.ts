import { describe, expect, it } from 'vitest';
import { sanitizeSettingsPatch } from './settings-schema';

describe('sanitizeSettingsPatch', () => {
  it('accepts a valid legacy preset patch', () => {
    const { settings, warnings } = sanitizeSettingsPatch({
      borderWidth: 4,
      frontGradientStops: ['#f5c2e7', '#cba6f7'],
      currentBlendMode: 'soft-light',
      dropShadowEnabled: true,
      textOverlayGoogleFont: 'Open Sans',
    });

    expect(warnings).toEqual([]);
    expect(settings).toMatchObject({
      borderWidth: 4,
      frontGradientStops: ['#f5c2e7', '#cba6f7'],
      currentBlendMode: 'soft-light',
      dropShadowEnabled: true,
      textOverlayGoogleFont: 'Open Sans',
    });
  });

  it('rejects non-finite numbers and clamps out-of-range values', () => {
    const { settings, warnings } = sanitizeSettingsPatch({
      borderWidth: Number.NaN,
      cornerRadius: Infinity,
      shadowOpacity: 5,
      currentImageOpacity: -2,
    });

    expect(settings.borderWidth).toBeUndefined();
    expect(settings.cornerRadius).toBeUndefined();
    expect(settings.shadowOpacity).toBe(1);
    expect(settings.currentImageOpacity).toBe(0);
    expect(warnings.length).toBeGreaterThan(0);
  });

  it('rejects non-array gradient stops and invalid colors', () => {
    const { settings } = sanitizeSettingsPatch({
      frontGradientStops: 'red',
      backGradientStops: ['#111111', 'not-a-color', '#ffffff'],
      borderGradientStops: ['<script>'],
    });

    expect(settings.frontGradientStops).toBeUndefined();
    expect(settings.backGradientStops).toEqual(['#111111', '#ffffff']);
    expect(settings.borderGradientStops).toBeUndefined();
  });

  it('rejects prototype-pollution keys at the root and in nested records', () => {
    const payload = JSON.parse(
      '{"__proto__": {"polluted": true}, "constructor": {"x": 1}, "borderWidth": 6, "shapeSettings": {"__proto__": {"x": 1}, "phone": {"showNotch": true}}}'
    );

    const { settings, warnings } = sanitizeSettingsPatch(payload);

    expect(({} as Record<string, unknown>).polluted).toBeUndefined();
    expect(settings.borderWidth).toBe(6);
    expect(settings.shapeSettings).toEqual({ phone: { showNotch: true } });
    expect(warnings.some((warning) => warning.includes('__proto__'))).toBe(true);
  });

  it('ignores unknown keys', () => {
    const { settings, warnings } = sanitizeSettingsPatch({ borderWidth: 6, totallyUnknown: 1 });

    expect(settings).toEqual({ borderWidth: 6 });
    expect(warnings.some((warning) => warning.includes('totallyUnknown'))).toBe(true);
  });

  it('preserves safe SVG data URLs and rejects active payloads', () => {
    const safe = `data:image/svg+xml,${encodeURIComponent('<svg viewBox="0 0 10 10"><circle cx="5" cy="5" r="4"/></svg>')}`;
    const scripted = `data:image/svg+xml,${encodeURIComponent('<svg><script>alert(1)</script></svg>')}`;
    const handler = `data:image/svg+xml,${encodeURIComponent('<svg onload="alert(1)"></svg>')}`;
    const external = `data:image/svg+xml,${encodeURIComponent('<svg><use href="https://evil.example/x.svg"/></svg>')}`;

    expect(sanitizeSettingsPatch({ badgeSvgPath: safe }).settings.badgeSvgPath).toBe(safe);
    expect(sanitizeSettingsPatch({ badgeSvgPath: scripted }).settings.badgeSvgPath).toBeUndefined();
    expect(sanitizeSettingsPatch({ badgeSvgPath: handler }).settings.badgeSvgPath).toBeUndefined();
    expect(sanitizeSettingsPatch({ badgeSvgPath: external }).settings.badgeSvgPath).toBeUndefined();
  });

  it('rejects non-object payloads', () => {
    expect(sanitizeSettingsPatch(null).settings).toEqual({});
    expect(sanitizeSettingsPatch([]).settings).toEqual({});
    expect(sanitizeSettingsPatch('nope').settings).toEqual({});
  });
});
