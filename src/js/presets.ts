/**
 * @file Manages the preset system for the folder icon generator.
 * @module presets
 * @description This module handles the loading of built-in presets, as well as loading,
 * saving, and deleting custom user-created presets. It provides the core logic for
 * applying preset settings and updating the UI accordingly.
 */

import { settings, CUSTOM_PRESETS_KEY, type FolderIconSettings } from './state.ts';
import { updateControlsFromState } from './dom.ts';
import { drawFolderIcon } from './drawing.ts';
import { customPresetsContainer, customPresetsList } from './dom-elements.ts';
import { setMessage } from './utils.ts';
import { renderGradientStopsUI } from './gradients.ts';
import { renderShadowControls } from './shadow.ts';

/**
 * Defines the structure for a subset of settings that can be stored in a preset.
 * @typedef {Partial<FolderIconSettings>} PresetSettings
 */
type PresetSettings = Partial<FolderIconSettings>;

/**
 * Defines the structure for a single preset, including its name and settings.
 * @interface PresetDefinition
 */
interface PresetDefinition {
  name: string;
  settings: PresetSettings;
}

/**
 * A map of built-in presets, where the key is a unique identifier.
 * @typedef {Record<string, PresetDefinition>} PresetCollection
 */
type PresetCollection = Record<string, PresetDefinition>;

/**
 * A map of custom user-created presets, stored in localStorage.
 * @typedef {Record<string, PresetDefinition>} CustomPresetMap
 */
type CustomPresetMap = Record<string, PresetDefinition>;

/**
 * Extends the global Window interface to include functions for loading and deleting
 * custom presets, allowing them to be called from inline HTML `onclick` attributes.
 */
declare global {
  interface Window {
    loadCustomPreset?: (key: string) => void;
    deleteCustomPreset?: (key: string) => void;
  }
}

/**
 * A collection of pre-defined, built-in presets for the folder icon.
 * @type {PresetCollection}
 */
const presets: PresetCollection = {
  // ... (preset definitions remain the same)
};

/**
 * Retrieves and parses the custom presets stored in the browser's localStorage.
 * @private
 * @returns {CustomPresetMap} A map of custom presets, or an empty object if none are found or an error occurs.
 */
function loadCustomPresets(): CustomPresetMap {
  try {
    const saved = localStorage.getItem(CUSTOM_PRESETS_KEY);
    return saved ? (JSON.parse(saved) as CustomPresetMap) : {};
  } catch (error) {
    console.error('Error loading custom presets:', error);
    setMessage('⚠️ Error loading custom presets', 'error');
    return {};
  }
}

/**
 * Serializes and saves the provided map of custom presets to localStorage.
 * @private
 * @param {CustomPresetMap} customPresets - The custom preset map to save.
 * @returns {void}
 */
function saveCustomPresets(customPresets: CustomPresetMap): void {
  try {
    localStorage.setItem(CUSTOM_PRESETS_KEY, JSON.stringify(customPresets));
  } catch (error) {
    console.error('Error saving custom presets:', error);
    setMessage('⚠️ Error saving custom presets', 'error');
  }
}

/**
 * Renders the list of custom presets into the designated UI container.
 * It dynamically creates list items with buttons to load or delete each preset.
 * The entire section is hidden if no custom presets exist.
 * @returns {void}
 */
export function updateCustomPresetsUI(): void {
  const customPresets = loadCustomPresets();
  const hasCustomPresets = Object.keys(customPresets).length > 0;

  if (!customPresetsContainer || !customPresetsList) return;

  customPresetsContainer.classList.toggle('hidden', !hasCustomPresets);
  customPresetsList.innerHTML = '';

  Object.entries(customPresets).forEach(([key, preset]) => {
    if (!preset) return;
    const presetItem = document.createElement('div');
    presetItem.className = 'flex items-center gap-2 text-xs';
    presetItem.innerHTML = `
      <button class="flex-1 text-left py-1 px-2 bg-[var(--surface1)] hover:bg-[var(--surface2)] rounded transition duration-200 text-[var(--text)]" onclick="window.loadCustomPreset('${key}')">
          ${preset.name}
      </button>
      <button class="text-[var(--red)] hover:text-[var(--maroon)] transition duration-200" onclick="window.deleteCustomPreset('${key}')" title="Delete preset">
          🗑️
      </button>
    `;
    customPresetsList.appendChild(presetItem);
  });
}

/**
 * Loads a specific custom preset by its key, applies its settings to the application's
 * global state, and updates the entire UI to reflect the changes.
 * @private
 * @param {string} key - The unique key of the custom preset to load.
 * @returns {void}
 */
function loadCustomPreset(key: string): void {
  const customPresets = loadCustomPresets();
  if (customPresets[key]) {
    Object.assign(settings, customPresets[key].settings);
    updateControlsFromState();
    drawFolderIcon();
    setMessage(`✨ Loaded preset: ${customPresets[key].name}`, 'success');
    renderGradientStopsUI('front');
    renderGradientStopsUI('back');
    renderGradientStopsUI('border');
    renderShadowControls();
  }
}

/**
 * Deletes a custom preset from localStorage after receiving user confirmation.
 * It then updates the UI to remove the preset from the list.
 * @private
 * @param {string} key - The unique key of the custom preset to delete.
 * @returns {void}
 */
function deleteCustomPreset(key: string): void {
  if (confirm('Are you sure you want to delete this preset?')) {
    const customPresets = loadCustomPresets();
    delete customPresets[key];
    saveCustomPresets(customPresets);
    updateCustomPresetsUI();
    setMessage('🗑️ Preset deleted', 'default');
  }
}

/**
 * Loads a built-in preset by its key, applies its settings to the global state,
 * and updates the UI.
 * @param {keyof typeof presets} presetKey - The key of the built-in preset to load.
 * @returns {void}
 */
export function loadPreset(presetKey: keyof typeof presets): void {
  if (presets[presetKey]) {
    Object.assign(settings, presets[presetKey].settings);
    updateControlsFromState();
    drawFolderIcon();
    setMessage(`✨ Loaded preset: ${presets[presetKey].name}`, 'success');
    renderGradientStopsUI('front');
    renderGradientStopsUI('back');
    renderGradientStopsUI('border');
    renderShadowControls();
  }
}

/**
 * Saves the current application settings as a new custom preset.
 * It prompts the user for a name, sanitizes it to create a key, and saves the
 * preset to localStorage. It handles overwriting existing presets with a confirmation.
 * @returns {void}
 */
export function saveCurrentAsPreset(): void {
  const name = prompt('Enter a name for this preset:');
  if (name?.trim()) {
    const customPresets = loadCustomPresets();
    const key = name.toLowerCase().replace(/[^a-z0-9\s-]/g, '').replace(/\s+/g, '-');
    if (customPresets[key] && !confirm('A preset with this name already exists. Overwrite?')) {
      return;
    }
    customPresets[key] = {
      name: name.trim(),
      settings: JSON.parse(JSON.stringify(settings)), // Deep copy
    };
    saveCustomPresets(customPresets);
    updateCustomPresetsUI();
    setMessage(`💾 Saved preset: ${name}`, 'success');
  }
}

// Attach functions to the window object to make them accessible from inline HTML event handlers.
window.loadCustomPreset = loadCustomPreset;
window.deleteCustomPreset = deleteCustomPreset;
