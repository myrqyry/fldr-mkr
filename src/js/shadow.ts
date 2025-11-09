// src/js/shadow.ts
import { stateManager, subscribe } from './state.ts'; // Use your new state manager
import { drawIcon } from './drawing.ts';
import { shadowPreview, shadowToggle, shadowControls } from './dom-elements.ts';
import { debounce, hexToRgba } from './utils.ts';
import { FolderIconSettings } from './state.ts';

/**
 * Initializes the main shadow toggle switch with the new state manager
 */
export function initShadowToggle() {
  console.log('🔧 Initializing shadow toggle functionality...');
  console.log('initShadowToggle called');

  const toggle = shadowToggle;
  if (!toggle) {
    console.error('❌ Shadow toggle element not found!');
    return;
  }

  // Get current state from state manager
  const currentState = stateManager.getState();
  toggle.checked = currentState.settings.dropShadowEnabled;

  // Subscribe to state changes to keep UI in sync
  const unsubscribe = subscribe((state) => {
    if (toggle.checked !== state.settings.dropShadowEnabled) {
      toggle.checked = state.settings.dropShadowEnabled;
      renderShadowControls();
    }
  });

  // Add event listener that uses the new state manager
  const shadowToggleHandler = () => {
    stateManager.updateSettings({ dropShadowEnabled: toggle.checked });
    console.log(`🔔 Shadow ${toggle.checked ? 'enabled' : 'disabled'}`);
    renderShadowControls();
    drawIcon();
  };

  toggle.removeEventListener('change', shadowToggleHandler); // Remove any existing
  toggle.addEventListener('change', shadowToggleHandler);

  console.log('✅ Shadow toggle initialized successfully');

  // Initial render of shadow controls
  renderShadowControls();

  // Return cleanup function
  return unsubscribe;
}

/**
 * Updates shadow controls using the new state manager
 */
export function renderShadowControls() {
  const shadowControlsContainer = shadowControls;
  if (!shadowControlsContainer) {
    console.error('shadowControls container not found!');
    return;
  }

  // Get current state
  const currentState = stateManager.getState();
  const settings = currentState.settings;

  shadowControlsContainer.innerHTML = ''; // Clear previous controls

  // Always show the container
  shadowControlsContainer.classList.remove('hidden');

  // Toggle disabled class based on shadow enabled state
  if (settings.dropShadowEnabled) {
    shadowControlsContainer.classList.remove('shadow-controls-disabled');
  } else {
    shadowControlsContainer.classList.add('shadow-controls-disabled');
  }

  // Setup preview visibility
  updateShadowPreview();

  const grid = document.createElement('div');
  grid.className = 'shadow-grid control-grid gap-3';

  // Create shadow controls with new state manager integration
  createShadowColorControl(grid, settings);
  createShadowBlurControl(grid, settings);
  createShadowOffsetControls(grid, settings);
  createShadowOpacityControl(grid, settings);
  createShadowSpreadControl(grid, settings);

  shadowControlsContainer.appendChild(grid);

  // Add presets
  createShadowPresets(shadowControlsContainer, settings);

  updateShadowPreview();
}

// Helper functions to create individual controls
function createShadowColorControl(grid: HTMLElement, settings: FolderIconSettings) {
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

  colorInput.addEventListener('input', debounce(() => {
    stateManager.updateSettings({ shadowColor: colorInput.value });
    updateShadowPreview();
    drawIcon();
  }, 150));

  colorDiv.appendChild(colorLabel);
  colorDiv.appendChild(colorInput);
  grid.appendChild(colorDiv);
}

function createShadowBlurControl(grid: HTMLElement, settings: FolderIconSettings) {
    const blurDiv = document.createElement('div');
    const blurLabel = document.createElement('label');
    blurLabel.htmlFor = 'shadowBlurRange';
    blurLabel.className = 'text-[var(--subtext0)] text-xs mb-1 block';
    blurLabel.innerHTML = `Blur: <span id="shadowBlurValueDisplay" class="font-semibold text-[var(--text)]">${settings.shadowBlur}</span>px`;
    const blurInput = document.createElement('input');
    blurInput.type = 'range';
    blurInput.id = 'shadowBlurSlider';
    blurInput.min = '0';
    blurInput.max = '50';
    blurInput.value = settings.shadowBlur.toString();
    blurInput.className =
      'w-full accent-[var(--blue)] h-2 bg-[var(--surface0)] rounded-lg appearance-none cursor-pointer';
    blurInput.oninput = () => {
        stateManager.updateSettings({ shadowBlur: parseInt(blurInput.value) });
      const blurValueDisplay = document.getElementById('shadowBlurValueDisplay');
      if (blurValueDisplay) blurValueDisplay.textContent = blurInput.value;
      updateShadowPreview();
      drawIcon();
    };
    blurDiv.appendChild(blurLabel);
    blurDiv.appendChild(blurInput);
    grid.appendChild(blurDiv);
}

function createShadowOffsetControls(grid: HTMLElement, settings: FolderIconSettings) {
    const offsetXDiv = document.createElement('div');
    const offsetXLabel = document.createElement('label');
    offsetXLabel.htmlFor = 'shadowOffsetXRange';
    offsetXLabel.className = 'text-[var(--subtext0)] text-xs mb-1 block';
    offsetXLabel.innerHTML = `Offset X: <span id="shadowOffsetXValueDisplay" class="font-semibold text-[var(--text)]">${settings.shadowOffsetX}</span>px`;
    const offsetXInput = document.createElement('input');
    offsetXInput.type = 'range';
    offsetXInput.id = 'shadowOffsetXRange';
    offsetXInput.min = '-25';
    offsetXInput.max = '25';
    offsetXInput.value = settings.shadowOffsetX.toString();
    offsetXInput.className =
      'w-full accent-[var(--green)] h-2 bg-[var(--surface0)] rounded-lg appearance-none cursor-pointer';
    offsetXInput.oninput = () => {
        stateManager.updateSettings({ shadowOffsetX: parseInt(offsetXInput.value) });
      const offsetXDisplay = document.getElementById('shadowOffsetXValueDisplay');
      if (offsetXDisplay) offsetXDisplay.textContent = offsetXInput.value;
      updateShadowPreview();
      drawIcon();
    };
    offsetXDiv.appendChild(offsetXLabel);
    offsetXDiv.appendChild(offsetXInput);
    grid.appendChild(offsetXDiv);

    const offsetYDiv = document.createElement('div');
    const offsetYLabel = document.createElement('label');
    offsetYLabel.htmlFor = 'shadowOffsetYRange';
    offsetYLabel.className = 'text-[var(--subtext0)] text-xs mb-1 block';
    offsetYLabel.innerHTML = `Offset Y: <span id="shadowOffsetYValueDisplay" class="font-semibold text-[var(--text)]">${settings.shadowOffsetY}</span>px`;
    const offsetYInput = document.createElement('input');
    offsetYInput.type = 'range';
    offsetYInput.id = 'shadowOffsetYRange';
    offsetYInput.min = '-25';
    offsetYInput.max = '25';
    offsetYInput.value = settings.shadowOffsetY.toString();
    offsetYInput.className =
        'w-full accent-[var(--yellow)] h-2 bg-[var(--surface0)] rounded-lg appearance-none cursor-pointer';
    offsetYInput.oninput = () => {
        stateManager.updateSettings({ shadowOffsetY: parseInt(offsetYInput.value) });
        const offsetYDisplay = document.getElementById('shadowOffsetYValueDisplay');
        if (offsetYDisplay) offsetYDisplay.textContent = offsetYInput.value;
        updateShadowPreview();
        drawIcon();
    };
    offsetYDiv.appendChild(offsetYLabel);
    offsetYDiv.appendChild(offsetYInput);
    grid.appendChild(offsetYDiv);
}

function createShadowOpacityControl(grid: HTMLElement, settings: FolderIconSettings) {
    const opacityDiv = document.createElement('div');
    const opacityLabel = document.createElement('label');
    opacityLabel.htmlFor = 'shadowOpacityRange';
    opacityLabel.className = 'text-[var(--subtext0)] text-xs mb-1 block';
    opacityLabel.innerHTML = `Opacity: <span id="shadowOpacityValueDisplay" class="font-semibold text-[var(--text)]">${settings.shadowOpacity}</span>`;
    const opacityInput = document.createElement('input');
    opacityInput.type = 'range';
    opacityInput.id = 'shadowOpacityRange';
    opacityInput.min = '0';
    opacityInput.max = '1';
    opacityInput.step = '0.01';
    opacityInput.value = settings.shadowOpacity.toString();
    opacityInput.className =
      'w-full accent-[var(--mauve)] h-2 bg-[var(--surface0)] rounded-lg appearance-none cursor-pointer';
    opacityInput.oninput = () => {
        stateManager.updateSettings({ shadowOpacity: parseFloat(opacityInput.value) });
      const opacityDisplay = document.getElementById('shadowOpacityValueDisplay');
      if (opacityDisplay) opacityDisplay.textContent = opacityInput.value;
      updateShadowPreview();
      drawIcon();
    };
    opacityDiv.appendChild(opacityLabel);
    opacityDiv.appendChild(opacityInput);
    grid.appendChild(opacityDiv);
}

function createShadowSpreadControl(grid: HTMLElement, settings: FolderIconSettings) {
    const spreadDiv = document.createElement('div');
    const spreadLabel = document.createElement('label');
    spreadLabel.htmlFor = 'shadowSpreadRange';
    spreadLabel.className = 'text-[var(--subtext0)] text-xs mb-1 block';
    spreadLabel.innerHTML = `Spread: <span id="shadowSpreadValueDisplay" class="font-semibold text-[var(--text)]">${settings.shadowSpread || 0}</span>px`;
    const spreadInput = document.createElement('input');
    spreadInput.type = 'range';
    spreadInput.id = 'shadowSpreadRange';
    spreadInput.min = '0';
    spreadInput.max = '25';
    spreadInput.value = (settings.shadowSpread || 0).toString();
    if (settings.shadowSpread === undefined) stateManager.updateSettings({ shadowSpread: 0 }); // Initialize
    spreadInput.className =
      'w-full accent-[var(--pink)] h-2 bg-[var(--surface0)] rounded-lg appearance-none cursor-pointer';
    spreadInput.oninput = () => {
        stateManager.updateSettings({ shadowSpread: parseInt(spreadInput.value) });
      const spreadDisplay = document.getElementById('shadowSpreadValueDisplay');
      if (spreadDisplay) spreadDisplay.textContent = spreadInput.value;
      updateShadowPreview();
      drawIcon();
    };
    spreadDiv.appendChild(spreadLabel);
    spreadDiv.appendChild(spreadInput);
    grid.appendChild(spreadDiv);
}

function createShadowPresets(container: HTMLElement, settings: FolderIconSettings) {
    const presetsContainer = document.createElement('div');
    presetsContainer.className = 'mt-4 pt-3 border-t border-[var(--surface0)]';
    const presetsTitle = document.createElement('h4');
    presetsTitle.className = 'text-sm font-semibold text-[var(--subtext1)] mb-2';
    presetsTitle.textContent = 'Quick Shadow Presets:';
    presetsContainer.appendChild(presetsTitle);

    const presetsGrid = document.createElement('div');
    presetsGrid.className = 'grid grid-cols-2 sm:grid-cols-3 gap-2';

    const shadowPresets = {
      soft: {
        name: 'Soft',
        color: '#000000',
        blur: 15,
        offsetX: 2,
        offsetY: 5,
        opacity: 0.2,
        spread: 0,
      },
      hard: {
        name: 'Hard',
        color: '#000000',
        blur: 0,
        offsetX: 3,
        offsetY: 3,
        opacity: 0.3,
        spread: 0,
      },
      glow: {
        name: 'Glow',
        color:
          settings.frontGradientStops &&
          settings.frontGradientStops.length > 0 &&
          settings.frontGradientStops[0]
            ? settings.frontGradientStops[0]
            : '#89b4fa',
        blur: 20,
        offsetX: 0,
        offsetY: 0,
        opacity: 0.5,
        spread: 3,
      },
      long: {
        name: 'Long',
        color: '#000000',
        blur: 10,
        offsetX: 10,
        offsetY: 10,
        opacity: 0.15,
        spread: 0,
      },
      inner: {
        name: 'Inner (Effect)',
        color: '#000000',
        blur: 5,
        offsetX: 0,
        offsetY: -2,
        opacity: 0.2,
        spread: 0,
        inner: true,
      }, // 'inner' is conceptual here
      none: { name: 'None', enabled: false },
    };

    Object.entries(shadowPresets).forEach(([key, preset]) => {
      const button = document.createElement('button');
      button.className = 'gemini-button text-xs !py-1.5 !px-2 shadow-quick-preset'; // Using existing button style with shadow theme
      button.textContent = preset.name;
      button.onclick = () => {
        if (key === 'none') {
          stateManager.updateSettings({ dropShadowEnabled: false });
        } else {
          const presetConfig = preset as typeof shadowPresets.soft;
          stateManager.updateSettings({
            dropShadowEnabled: true,
            shadowColor: presetConfig.color,
            shadowBlur: presetConfig.blur,
            shadowOffsetX: presetConfig.offsetX,
            shadowOffsetY: presetConfig.offsetY,
            shadowOpacity: presetConfig.opacity,
            shadowSpread: presetConfig.spread,
          });
          // Note: True inner shadow requires different canvas drawing logic, not just settings.
          // This preset button for 'Inner' will apply settings that mimic an inner feel.
        }
        if (shadowToggle) shadowToggle.checked = stateManager.getState().settings.dropShadowEnabled;
        renderShadowControls(); // Re-render to show/hide and update values
        updateShadowPreview();
        drawIcon();
      };
      presetsGrid.appendChild(button);
    });

    presetsContainer.appendChild(presetsGrid);
    container.appendChild(presetsContainer);

    updateShadowPreview();
}

function updateShadowPreview() {
    const { settings } = stateManager.getState();
    if (shadowPreview && settings.dropShadowEnabled) {
      shadowPreview.classList.remove('hidden');
      const spread = settings.shadowSpread || 0;
      shadowPreview.style.boxShadow = `${settings.shadowOffsetX}px ${settings.shadowOffsetY}px ${settings.shadowBlur}px ${spread}px ${hexToRgba(settings.shadowColor, settings.shadowOpacity)}`;
    } else if (shadowPreview) {
      shadowPreview.classList.add('hidden');
      shadowPreview.style.boxShadow = 'none';
    }
}

export function debugShadowControls() {
    console.log('🔍 Debug: Shadow Controls');
    console.log('shadowToggle element:', shadowToggle);
    console.log('shadowControls element:', shadowControls);
    console.log('shadowPreview element:', shadowPreview);

    const currentState = stateManager.getState();
    console.log('Current shadow settings:', {
      dropShadowEnabled: currentState.settings.dropShadowEnabled,
      shadowColor: currentState.settings.shadowColor,
      shadowBlur: currentState.settings.shadowBlur
    });

    // Check if elements exist in DOM
    const toggleInDOM = document.getElementById('shadowToggle');
    const controlsInDOM = document.getElementById('shadowControls');
    console.log('Toggle in DOM:', toggleInDOM);
    console.log('Controls in DOM:', controlsInDOM);
  }
