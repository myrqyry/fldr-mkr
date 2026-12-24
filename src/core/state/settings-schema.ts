/**
 * @file Declarative settings schema validator for untrusted state ingestion.
 *
 * Every path that merges JSON into `FolderIconSettings` (localStorage
 * hydration, clipboard paste, preset import, badge SVG input) goes through
 * this module so unknown keys, prototype-pollution keys, non-finite numbers,
 * unsupported arrays, and active SVG payloads cannot reach the renderer.
 */

import type { FolderIconSettings } from './state-manager';

export interface SettingsValidationResult {
  settings: Partial<FolderIconSettings>;
  warnings: string[];
}

type NumberSpec = { kind: 'number'; min: number; max: number };
type BooleanSpec = { kind: 'boolean' };
type EnumSpec = { kind: 'enum'; values: readonly string[] };
type ColorSpec = { kind: 'color' };
type ColorListSpec = { kind: 'colorList'; maxItems: number };
type StringSpec = { kind: 'string'; maxLength: number; pattern?: RegExp };
type SvgDataUrlSpec = { kind: 'svgDataUrl'; maxLength: number };
type RecordSpec = { kind: 'record' };

type FieldSpec =
  | NumberSpec
  | BooleanSpec
  | EnumSpec
  | ColorSpec
  | ColorListSpec
  | StringSpec
  | SvgDataUrlSpec
  | RecordSpec;

const FORBIDDEN_KEYS = new Set(['__proto__', 'constructor', 'prototype']);
const RECORD_KEY_PATTERN = /^[A-Za-z0-9_][A-Za-z0-9_-]{0,63}$/;
const HEX_COLOR = /^#(?:[0-9a-f]{3}|[0-9a-f]{4}|[0-9a-f]{6}|[0-9a-f]{8})$/i;
const FUNCTIONAL_COLOR = /^(?:rgb|rgba|hsl|hsla)\([0-9.,%\s/-]+\)$/i;
const NAMED_COLOR = /^[a-z]{3,20}$/i;
const BLEND_MODES = [
  'source-over',
  'source-in',
  'source-out',
  'source-atop',
  'destination-over',
  'destination-in',
  'destination-out',
  'destination-atop',
  'lighter',
  'copy',
  'xor',
  'multiply',
  'screen',
  'overlay',
  'darken',
  'lighten',
  'color-dodge',
  'color-burn',
  'hard-light',
  'soft-light',
  'difference',
  'exclusion',
  'hue',
  'saturation',
  'color',
  'luminosity',
  'plus-lighter',
] as const;

const FIELDS: Record<string, FieldSpec> = {
  borderWidth: { kind: 'number', min: 0, max: 100 },
  cornerRadius: { kind: 'number', min: 0, max: 200 },
  frontPartOffsetY: { kind: 'number', min: 0, max: 400 },
  dynamicTabWidth: { kind: 'number', min: 0, max: 1000 },
  dynamicTabOffset: { kind: 'number', min: -100, max: 1000 },
  taperAmount: { kind: 'number', min: 0, max: 100 },

  frontGradientStops: { kind: 'colorList', maxItems: 16 },
  frontGradientAngle: { kind: 'number', min: -3600, max: 3600 },
  frontGradientSpread: { kind: 'number', min: 0, max: 500 },
  frontGradientOffsetY: { kind: 'number', min: -500, max: 500 },
  backGradientStops: { kind: 'colorList', maxItems: 16 },
  backGradientAngle: { kind: 'number', min: -3600, max: 3600 },
  backGradientSpread: { kind: 'number', min: 0, max: 500 },
  backGradientOffsetY: { kind: 'number', min: -500, max: 500 },
  borderGradientStops: { kind: 'colorList', maxItems: 16 },
  borderGradientAngle: { kind: 'number', min: -3600, max: 3600 },
  borderGradientSpread: { kind: 'number', min: 0, max: 500 },
  borderGradientOffsetY: { kind: 'number', min: -500, max: 500 },

  highlightStrength: { kind: 'number', min: 0, max: 1 },
  currentImageOpacity: { kind: 'number', min: 0, max: 1 },
  imageFit: { kind: 'enum', values: ['cover', 'contain', 'stretch'] },
  currentBlendMode: { kind: 'enum', values: BLEND_MODES },
  imageBlur: { kind: 'number', min: 0, max: 100 },
  imageBrightness: { kind: 'number', min: 0, max: 500 },
  imageContrast: { kind: 'number', min: 0, max: 500 },
  imageSaturation: { kind: 'number', min: 0, max: 500 },
  imageScaleX: { kind: 'number', min: 1, max: 1000 },
  imageScaleY: { kind: 'number', min: 1, max: 1000 },
  imageOffsetX: { kind: 'number', min: -5000, max: 5000 },
  imageOffsetY: { kind: 'number', min: -5000, max: 5000 },
  imageSkewX: { kind: 'number', min: -100, max: 100 },
  imageSkewY: { kind: 'number', min: -100, max: 100 },
  imageSkewZ: { kind: 'number', min: -100, max: 100 },
  imageRotation: { kind: 'number', min: -3600, max: 3600 },
  imageWarpMode: { kind: 'enum', values: ['simple', 'shape-fit', 'quad-warp'] },
  imageFolderAlignment: { kind: 'boolean' },

  dropShadowEnabled: { kind: 'boolean' },
  shadowColor: { kind: 'color' },
  shadowBlur: { kind: 'number', min: 0, max: 200 },
  shadowOffsetX: { kind: 'number', min: -500, max: 500 },
  shadowOffsetY: { kind: 'number', min: -500, max: 500 },
  shadowOpacity: { kind: 'number', min: 0, max: 1 },
  shadowSpread: { kind: 'number', min: 0, max: 200 },

  textOverlayEnabled: { kind: 'boolean' },
  textOverlayContent: { kind: 'string', maxLength: 500 },
  textOverlayFont: { kind: 'string', maxLength: 300, pattern: /^[\w\s,'"().-]*$/ },
  textOverlayGoogleFont: {
    kind: 'string',
    maxLength: 100,
    pattern: /^(?:[A-Za-z0-9][A-Za-z0-9 &'()+.,!_-]{0,99})?$/,
  },
  textOverlaySize: { kind: 'number', min: 1, max: 1000 },
  textOverlayColor: { kind: 'color' },
  textOverlayX: { kind: 'number', min: -500, max: 500 },
  textOverlayY: { kind: 'number', min: -500, max: 500 },
  textOverlayAlign: { kind: 'enum', values: ['left', 'center', 'right', 'start', 'end'] },
  textOverlayBaseline: {
    kind: 'enum',
    values: ['top', 'hanging', 'middle', 'alphabetic', 'ideographic', 'bottom'],
  },
  textOverlayBold: { kind: 'boolean' },
  textOverlayItalic: { kind: 'boolean' },
  textOverlayOpacity: { kind: 'number', min: 0, max: 1 },
  textOverlayShadowEnabled: { kind: 'boolean' },
  textOverlayShadowColor: { kind: 'color' },
  textOverlayShadowBlur: { kind: 'number', min: 0, max: 200 },
  textOverlayShadowOffsetX: { kind: 'number', min: -500, max: 500 },
  textOverlayShadowOffsetY: { kind: 'number', min: -500, max: 500 },
  textOverlayStrokeEnabled: { kind: 'boolean' },
  textOverlayStrokeColor: { kind: 'color' },
  textOverlayStrokeWidth: { kind: 'number', min: 0, max: 100 },
  textOverlayRotation: { kind: 'number', min: -3600, max: 3600 },

  badgeEnabled: { kind: 'boolean' },
  badgeType: { kind: 'enum', values: ['emoji', 'svg'] },
  badgeEmoji: { kind: 'string', maxLength: 32 },
  badgeSvgPath: { kind: 'svgDataUrl', maxLength: 200_000 },
  badgeSize: { kind: 'number', min: 1, max: 2000 },
  badgeX: { kind: 'number', min: -500, max: 500 },
  badgeY: { kind: 'number', min: -500, max: 500 },
  badgeOpacity: { kind: 'number', min: 0, max: 1 },
  badgeRotation: { kind: 'number', min: -3600, max: 3600 },
  badgeShadowEnabled: { kind: 'boolean' },
  badgeShadowColor: { kind: 'color' },
  badgeShadowBlur: { kind: 'number', min: 0, max: 200 },

  currentShapeId: { kind: 'string', maxLength: 40, pattern: /^[a-z0-9][a-z0-9_-]{0,39}$/i },
  shapeSettings: { kind: 'record' },
  effectSettings: { kind: 'record' },
  activePreEffect: { kind: 'string', maxLength: 64, pattern: /^(?:[a-z0-9][a-z0-9_-]{0,63})?$/i },
  activePostEffect: { kind: 'string', maxLength: 64, pattern: /^(?:[a-z0-9][a-z0-9_-]{0,63})?$/i },

  spineWidth: { kind: 'number', min: 0, max: 500 },
  flapHeight: { kind: 'number', min: 0, max: 500 },
  showNotch: { kind: 'boolean' },
};

function isPlainObject(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function isColor(value: unknown): value is string {
  if (typeof value !== 'string') return false;
  const trimmed = value.trim();
  if (trimmed.length === 0 || trimmed.length > 64) return false;
  return (
    HEX_COLOR.test(trimmed) || FUNCTIONAL_COLOR.test(trimmed) || NAMED_COLOR.test(trimmed)
  );
}

function sanitizeSvgDataUrl(value: unknown, maxLength: number): string | null {
  if (typeof value !== 'string') return null;
  if (value === '') return '';
  if (value.length > maxLength) return null;
  if (!/^data:image\/svg\+xml[;,]/i.test(value)) return null;
  const commaIndex = value.indexOf(',');
  if (commaIndex < 0) return null;

  const meta = value.slice(0, commaIndex).toLowerCase();
  const payload = value.slice(commaIndex + 1);
  let decoded = '';
  try {
    if (meta.includes(';base64')) {
      const normalized = payload.replace(/\s+/g, '');
      if (!/^[A-Za-z0-9+/]*={0,2}$/.test(normalized)) return null;
      decoded = atob(normalized);
    } else {
      decoded = decodeURIComponent(payload);
    }
  } catch {
    return null;
  }

  const activePatterns = [
    /<script\b/i,
    /<foreignObject\b/i,
    /\son[a-z]+\s*=/i,
    /javascript\s*:/i,
    /<!ENTITY\b/i,
    /<\?xml-stylesheet\b/i,
  ];
  if (activePatterns.some((pattern) => pattern.test(decoded))) return null;
  if (/href\s*=\s*["']\s*(?:https?:|\/\/|javascript:)/i.test(decoded)) return null;

  return value;
}

function sanitizeRecord(
  value: unknown,
  depth: number,
  path: string,
  warnings: string[]
): Record<string, unknown> | null {
  if (!isPlainObject(value) || depth > 2) return null;
  const result: Record<string, unknown> = {};

  for (const key of Object.keys(value)) {
    if (FORBIDDEN_KEYS.has(key) || !RECORD_KEY_PATTERN.test(key)) {
      warnings.push(`Ignored invalid ${path} key "${key}"`);
      continue;
    }

    const item = value[key];
    if (isPlainObject(item)) {
      if (depth >= 2) {
        warnings.push(`Ignored overly nested value for ${path}.${key}`);
        continue;
      }
      const nested = sanitizeRecord(item, depth + 1, `${path}.${key}`, warnings);
      if (nested) result[key] = nested;
    } else if (typeof item === 'number') {
      if (Number.isFinite(item)) {
        result[key] = Math.min(1_000_000, Math.max(-1_000_000, item));
      } else {
        warnings.push(`Ignored non-finite value for ${path}.${key}`);
      }
    } else if (typeof item === 'boolean') {
      result[key] = item;
    } else if (typeof item === 'string') {
      if (item.length <= 200 && !/[<>]/.test(item)) {
        result[key] = item;
      } else {
        warnings.push(`Ignored unsafe string for ${path}.${key}`);
      }
    } else {
      warnings.push(`Ignored unsupported value for ${path}.${key}`);
    }
  }

  return result;
}

function sanitizeField(
  key: string,
  spec: FieldSpec,
  value: unknown,
  warnings: string[]
): { ok: true; value: unknown } | { ok: false } {
  switch (spec.kind) {
    case 'number': {
      if (typeof value !== 'number' || !Number.isFinite(value)) {
        warnings.push(`Ignored non-finite or non-numeric value for "${key}"`);
        return { ok: false };
      }
      const clamped = Math.min(spec.max, Math.max(spec.min, value));
      if (clamped !== value) warnings.push(`Clamped "${key}" to [${spec.min}, ${spec.max}]`);
      return { ok: true, value: clamped };
    }
    case 'boolean': {
      if (typeof value !== 'boolean') {
        warnings.push(`Ignored non-boolean value for "${key}"`);
        return { ok: false };
      }
      return { ok: true, value };
    }
    case 'enum': {
      if (typeof value !== 'string' || !spec.values.includes(value)) {
        warnings.push(`Ignored unsupported enum value for "${key}"`);
        return { ok: false };
      }
      return { ok: true, value };
    }
    case 'color': {
      if (!isColor(value)) {
        warnings.push(`Ignored invalid color for "${key}"`);
        return { ok: false };
      }
      return { ok: true, value: value.trim() };
    }
    case 'colorList': {
      if (!Array.isArray(value)) {
        warnings.push(`Ignored non-array value for "${key}"`);
        return { ok: false };
      }
      const colors: string[] = [];
      for (const entry of value) {
        if (isColor(entry)) colors.push(entry.trim());
        else warnings.push(`Dropped invalid color entry from "${key}"`);
        if (colors.length >= spec.maxItems) break;
      }
      if (colors.length === 0) return { ok: false };
      return { ok: true, value: colors };
    }
    case 'string': {
      if (typeof value !== 'string') {
        warnings.push(`Ignored non-string value for "${key}"`);
        return { ok: false };
      }
      if (value.length > spec.maxLength || (spec.pattern && !spec.pattern.test(value))) {
        warnings.push(`Ignored unsafe or oversized string for "${key}"`);
        return { ok: false };
      }
      return { ok: true, value };
    }
    case 'svgDataUrl': {
      const sanitized = sanitizeSvgDataUrl(value, spec.maxLength);
      if (sanitized === null) {
        warnings.push(`Ignored unsafe SVG payload for "${key}"`);
        return { ok: false };
      }
      return { ok: true, value: sanitized };
    }
    case 'record': {
      const sanitized = sanitizeRecord(value, 1, key, warnings);
      if (!sanitized) {
        warnings.push(`Ignored invalid record for "${key}"`);
        return { ok: false };
      }
      return { ok: true, value: sanitized };
    }
  }
}

/**
 * Validates and sanitizes an arbitrary settings patch. Unknown keys and
 * unsafe values are skipped and reported as warnings; valid values are
 * returned in a fresh object so callers never merge raw JSON directly.
 */
export function sanitizeSettingsPatch(raw: unknown): SettingsValidationResult {
  const warnings: string[] = [];
  const result: Partial<FolderIconSettings> = {};

  if (!isPlainObject(raw)) {
    if (raw !== undefined && raw !== null) {
      warnings.push('Settings payload must be an object');
    }
    return { settings: result, warnings };
  }

  for (const key of Object.keys(raw)) {
    if (FORBIDDEN_KEYS.has(key)) {
      warnings.push(`Ignored forbidden key "${key}"`);
      continue;
    }
    const spec = FIELDS[key];
    if (!spec) {
      warnings.push(`Ignored unknown setting "${key}"`);
      continue;
    }
    const sanitized = sanitizeField(key, spec, raw[key], warnings);
    if (sanitized.ok) {
      (result as Record<string, unknown>)[key] = sanitized.value;
    }
  }

  return { settings: result, warnings };
}

export const SETTINGS_SCHEMA_KEYS: readonly string[] = Object.freeze(Object.keys(FIELDS));
