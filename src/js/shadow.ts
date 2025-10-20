/**
 * @file Manages the user interface for the drop shadow controls.
 * @module shadow
 * @description This module handles the initialization of the shadow toggle,
 * dynamically renders the detailed shadow control sliders and presets, and updates
 * the shadow preview in real-time based on user input.
 */

import { settings } from './state.ts';
import { drawFolderIcon } from './drawing.ts';
import { shadowPreview, shadowToggle, shadowControls } from './dom-elements.ts';
import { saveSettings, debounce, hexToRgba } from './utils.ts';

/**
 * Initializes the main toggle switch for enabling or disabling the drop shadow.
 * It sets the toggle's initial state based on the current settings and attaches
 * an event listener to handle changes. It also triggers the initial rendering
 * of the detailed shadow controls.
 * @returns {void}
 */
export function initShadowToggle(): void {
  console.log('🔧 Initializing shadow toggle functionality...');
  if (!shadowToggle) {
    console.error('❌ Shadow toggle element not found!');
    return;
  }

  shadowToggle.checked = settings.dropShadowEnabled;
  shadowToggle.addEventListener('change', () => {
    settings.dropShadowEnabled = shadowToggle.checked;
    console.log(`🔔 Shadow ${shadowToggle.checked ? 'enabled' : 'disabled'}`);
    saveSettings();
    renderShadowControls();
    drawFolderIcon();
  });

  console.log('✅ Shadow toggle initialized successfully');
  renderShadowControls();
}

/**
 * Updates the CSS `box-shadow` property of the dedicated preview element.
 * This function is called whenever a shadow setting is changed to provide immediate
 * visual feedback to the user without re-rendering the entire canvas.
 * @private
 * @returns {void}
 */
function updateShadowPreview(): void {
  if (!shadowPreview) return;

  if (settings.dropShadowEnabled) {
    shadowPreview.classList.remove('hidden');
    const spread = settings.shadowSpread || 0;
    shadowPreview.style.boxShadow = `${settings.shadowOffsetX}px ${settings.shadowOffsetY}px ${settings.shadowBlur}px ${spread}px ${hexToRgba(settings.shadowColor, settings.shadowOpacity)}`;
  } else {
    shadowPreview.classList.add('hidden');
    shadowPreview.style.boxShadow = 'none';
  }
}

/**
 * Dynamically builds and renders the complete set of shadow controls inside the designated container.
 * This includes sliders for blur, offset, opacity, and spread, a color picker, and a set of
 * preset buttons. The function clears any existing controls and rebuilds them to ensure they
 * are perfectly synchronized with the global `settings` state, including their enabled/disabled status.
 * @returns {void}
 */
export function renderShadowControls(): void {
  if (!shadowControls) {
    console.error('shadowControls container not found!');
    return;
  }
  shadowControls.innerHTML = ''; // Clear previous controls
  shadowControls.classList.remove('hidden');
  shadowControls.classList.toggle('shadow-controls-disabled', !settings.dropShadowEnabled);

  if (shadowPreview) {
    shadowPreview.classList.toggle('hidden', !settings.dropShadowEnabled);
  }

  const grid = document.createElement('div');
  grid.className = 'shadow-grid control-grid gap-3';

  // --- Helper to create a slider ---
  const createSlider = (
    id: string,
    label: string,
    min: string,
    max: string,
    step: string,
    value: number,
    unit: string,
    accentColor: string,
    onInput: (val: number) => void
  ) => {
    const div = document.createElement('div');
    const lbl = document.createElement('label');
    lbl.htmlFor = id;
    lbl.className = 'text-[var(--subtext0)] text-xs mb-1 block';
    lbl.innerHTML = `${label}: <span id="${id}Value" class="font-semibold text-[var(--text)]">${value}</span>${unit}`;
    const input = document.createElement('input');
    input.type = 'range';
    input.id = id;
    input.min = min;
    input.max = max;
    input.step = step;
    input.value = String(value);
    input.className = `w-full accent-[var(--${accentColor})] h-2 bg-[var(--surface0)] rounded-lg appearance-none cursor-pointer`;
    input.oninput = () => {
      const newValue = parseFloat(input.value);
      onInput(newValue);
      const display = document.getElementById(`${id}Value`);
      if (display) display.textContent = String(newValue);
      updateShadowPreview();
      saveSettings();
      drawFolderIcon();
    };
    div.appendChild(lbl);
    div.appendChild(input);
    return div;
  };

  // --- Shadow Color Picker ---
  const colorDiv = document.createElement('div');
  colorDiv.className = 'shadow-color-picker';
  const colorLabel = document.createElement('label');
  colorLabel.htmlFor = 'shadowColorPickerInput';
  colorLabel.className = 'text-[var(--subtext0)] text-xs mb-1 block';
  colorLabel.textContent = 'Shadow Color:';
  const colorInput = document.createElement('input');
  colorInput.type = 'color';
  colorInput.id = 'shadowColorPickerInput';
  colorInput.value = settings.shadowColor;
  colorInput.className = 'w-full h-10 p-1 border border-[var(--surface1)] rounded-md bg-[var(--surface0)]';
  colorInput.addEventListener(
    'input',
    debounce(() => {
      settings.shadowColor = colorInput.value;
      updateShadowPreview();
      saveSettings();
      drawFolderIcon();
    }, 150)
  );
  colorDiv.appendChild(colorLabel);
  colorDiv.appendChild(colorInput);
  grid.appendChild(colorDiv);

  // --- Sliders ---
  grid.appendChild(createSlider('shadowBlurRange', 'Blur', '0', '50', '1', settings.shadowBlur, 'px', 'blue', (val) => (settings.shadowBlur = val)));
  grid.appendChild(createSlider('shadowOffsetXRange', 'Offset X', '-25', '25', '1', settings.shadowOffsetX, 'px', 'green', (val) => (settings.shadowOffsetX = val)));
  grid.appendChild(createSlider('shadowOffsetYRange', 'Offset Y', '-25', '25', '1', settings.shadowOffsetY, 'px', 'yellow', (val) => (settings.shadowOffsetY = val)));
  grid.appendChild(createSlider('shadowOpacityRange', 'Opacity', '0', '1', '0.01', settings.shadowOpacity, '', 'mauve', (val) => (settings.shadowOpacity = val)));
  grid.appendChild(createSlider('shadowSpreadRange', 'Spread', '0', '25', '1', settings.shadowSpread || 0, 'px', 'pink', (val) => (settings.shadowSpread = val)));

  shadowControls.appendChild(grid);

  // --- Shadow Presets ---
  const presetsContainer = document.createElement('div');
  presetsContainer.className = 'mt-4 pt-3 border-t border-[var(--surface0)]';
  const presetsTitle = document.createElement('h4');
  presetsTitle.className = 'text-sm font-semibold text-[var(--subtext1)] mb-2';
  presetsTitle.textContent = 'Quick Shadow Presets:';
  presetsContainer.appendChild(presetsTitle);

  const presetsGrid = document.createElement('div');
  presetsGrid.className = 'grid grid-cols-2 sm:grid-cols-3 gap-2';

  const shadowPresets = {
    soft: { name: 'Soft', color: '#000000', blur: 15, offsetX: 2, offsetY: 5, opacity: 0.2, spread: 0 },
    hard: { name: 'Hard', color: '#000000', blur: 0, offsetX: 3, offsetY: 3, opacity: 0.3, spread: 0 },
    glow: { name: 'Glow', color: settings.frontGradientStops?.[0] || '#89b4fa', blur: 20, offsetX: 0, offsetY: 0, opacity: 0.5, spread: 3 },
    long: { name: 'Long', color: '#000000', blur: 10, offsetX: 10, offsetY: 10, opacity: 0.15, spread: 0 },
    inner: { name: 'Inner', color: '#000000', blur: 5, offsetX: 0, offsetY: -2, opacity: 0.2, spread: 0 },
    none: { name: 'None' },
  };

  Object.entries(shadowPresets).forEach(([key, preset]) => {
    const button = document.createElement('button');
    button.className = 'gemini-button text-xs !py-1.5 !px-2 shadow-quick-preset';
    button.textContent = preset.name;
    button.onclick = () => {
      if (key === 'none') {
        settings.dropShadowEnabled = false;
      } else {
        settings.dropShadowEnabled = true;
        Object.assign(settings, preset);
      }
      if (shadowToggle) shadowToggle.checked = settings.dropShadowEnabled;
      renderShadowControls();
      updateShadowPreview();
      saveSettings();
      drawFolderIcon();
    };
    presetsGrid.appendChild(button);
  });

  presetsContainer.appendChild(presetsGrid);
  shadowControls.appendChild(presetsContainer);

  updateShadowPreview();
}
