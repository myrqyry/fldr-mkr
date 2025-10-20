/**
 * @file Manages the UI and state for the folder icon's gradients.
 * @module gradients
 * @description This module is responsible for dynamically rendering the gradient controls
 * (color pickers, sliders for angle, spread, etc.), updating the gradient preview,
 * and handling user interactions to modify the gradient settings in the global state.
 */

import { settings } from './state.ts';
import { drawFolderIcon } from './drawing.ts';
import { saveSettings, debounce } from './utils.ts';

/**
 * Updates the CSS background of a gradient preview element to visually represent
 * the current gradient settings (colors and angle).
 *
 * @param {('front' | 'back' | 'border')} type - The type of gradient to update.
 * This determines which settings to use and which preview element to target.
 * @returns {void}
 */
export function updateGradientPreview(type: 'front' | 'back' | 'border'): void {
  const stopsKey = `${type}GradientStops` as keyof typeof settings;
  const angleKey = `${type}GradientAngle` as keyof typeof settings;
  const previewEl = document.getElementById(`${type}GradientPreview`);
  const stops = settings[stopsKey] as string[] | undefined;

  if (!previewEl || !stops || stops.length === 0) {
    return;
  }

  if (stops.length === 1) {
    previewEl.style.background = stops[0];
  } else {
    const angle = (settings[angleKey] as number) || 90;
    const colorStopsArray = stops.map((color, index) => {
      const percentage = (index / (stops.length - 1)) * 100;
      return `${color} ${percentage}%`;
    });
    previewEl.style.background = `linear-gradient(${angle}deg, ${colorStopsArray.join(', ')})`;
  }

  // Apply consistent styling to the preview element.
  previewEl.style.height = '40px';
  previewEl.style.borderRadius = '0.375rem';
  previewEl.style.boxShadow = '0 2px 6px rgba(0, 0, 0, 0.1)';
  previewEl.style.border = '1px solid var(--surface1)';
  previewEl.style.transition = 'all 0.3s ease';
}

/**
 * Dynamically generates and manages the UI controls for a specific gradient.
 * This includes creating color input pickers for each color stop, providing buttons
 * to add or remove stops, and binding sliders for angle, spread, and offset.
 * It ensures the UI is always in sync with the global `settings` object.
 *
 * @param {('front' | 'back' | 'border')} type - The type of gradient for which to render the UI.
 * @returns {void}
 */
export function renderGradientStopsUI(type: 'front' | 'back' | 'border'): void {
  const stopsKey = `${type}GradientStops` as keyof typeof settings;
  const angleKey = `${type}GradientAngle` as keyof typeof settings;
  const spreadKey = `${type}GradientSpread` as keyof typeof settings;
  const offsetKey = `${type}GradientOffsetY` as keyof typeof settings;

  const defaultColors: Record<string, string> = {
    front: '#ff6b6b',
    back: '#a8e6cf',
    border: '#ff8a80',
  };

  const sectionContainer = document.getElementById(`${type}ColorSection`);
  if (!sectionContainer) {
    console.error(`Gradient section container not found: ${type}ColorSection`);
    return;
  }

  const angleSlider = document.getElementById(`${type}GradientAngle`) as HTMLInputElement | null;
  const spreadSlider = document.getElementById(`${type}GradientSpread`) as HTMLInputElement | null;
  const offsetYSlider = document.getElementById(`${type}GradientOffsetY`) as HTMLInputElement | null;

  // Update slider values and attach event listeners
  if (angleSlider) {
    const angleDisplay = document.getElementById(`${type}GradientAngleValue`);
    const currentAngle = (settings[angleKey] as number) ?? 90;
    angleSlider.value = String(currentAngle);
    if (angleDisplay) angleDisplay.textContent = `${currentAngle}°`;
    angleSlider.oninput = () => {
      const newAngle = parseInt(angleSlider.value, 10);
      if (angleDisplay) angleDisplay.textContent = `${newAngle}°`;
      (settings[angleKey] as number) = newAngle;
      updateGradientPreview(type);
      saveSettings();
      drawFolderIcon();
    };
  }

  if (spreadSlider) {
    const spreadDisplay = document.getElementById(`${type}GradientSpreadValue`);
    const currentSpread = (settings[spreadKey] as number) ?? 100;
    spreadSlider.value = String(currentSpread);
    if (spreadDisplay) spreadDisplay.textContent = `${currentSpread}%`;
    spreadSlider.oninput = () => {
      const newSpread = parseInt(spreadSlider.value, 10);
      if (spreadDisplay) spreadDisplay.textContent = `${newSpread}%`;
      (settings[spreadKey] as number) = newSpread;
      saveSettings();
      drawFolderIcon();
    };
  }

  if (offsetYSlider) {
    const offsetDisplay = document.getElementById(`${type}GradientOffsetYValue`);
    const currentOffset = (settings[offsetKey] as number) ?? 0;
    offsetYSlider.value = String(currentOffset);
    if (offsetDisplay) offsetDisplay.textContent = `${currentOffset}px`;
    offsetYSlider.oninput = () => {
      const newOffset = parseInt(offsetYSlider.value, 10);
      if (offsetDisplay) offsetDisplay.textContent = `${newOffset}px`;
      (settings[offsetKey] as number) = newOffset;
      saveSettings();
      drawFolderIcon();
    };
  }

  // Clear and recreate dynamic color stop controls
  let dynamicControlsContainer = document.getElementById(`${type}GradientDynamicControls`);
  if (!dynamicControlsContainer) {
    dynamicControlsContainer = document.createElement('div');
    dynamicControlsContainer.id = `${type}GradientDynamicControls`;
    sectionContainer.appendChild(dynamicControlsContainer);
  }
  dynamicControlsContainer.innerHTML = '';

  const stops = settings[stopsKey] as string[] | undefined;
  if (!stops || stops.length === 0) {
    (settings[stopsKey] as string[]) = [defaultColors[type]];
  }

  updateGradientPreview(type);

  const stopsOuterContainer = document.createElement('div');
  stopsOuterContainer.className = 'flex items-center gap-2 mb-2 flex-wrap';

  const stopsContainer = document.createElement('div');
  stopsContainer.id = `${type}GradientStopsContainer`;
  stopsContainer.className = 'flex flex-wrap items-center gap-1';

  const gradientStops = settings[stopsKey] as string[];
  gradientStops.forEach((color, idx) => {
    const stopGroup = document.createElement('div');
    stopGroup.className = 'gradient-stop-group flex items-center';
    const input = document.createElement('input');
    input.type = 'color';
    input.value = color || defaultColors[type];
    input.className = 'dynamic-color-picker w-8 h-8 p-0 border border-[var(--overlay0)]';
    input.addEventListener(
      'input',
      debounce(() => {
        gradientStops[idx] = input.value;
        updateGradientPreview(type);
        saveSettings();
        drawFolderIcon();
      }, 150)
    );
    stopGroup.appendChild(input);

    if (gradientStops.length > 1) {
      const removeBtn = document.createElement('button');
      removeBtn.textContent = '✖';
      removeBtn.className = 'ml-1 text-xs text-[var(--red)] hover:text-[var(--flamingo)] gradient-action-button !bg-transparent !border-0 !p-0 transition-colors';
      removeBtn.title = 'Remove Color Stop';
      removeBtn.onclick = () => {
        gradientStops.splice(idx, 1);
        saveSettings();
        renderGradientStopsUI(type);
        drawFolderIcon();
      };
      stopGroup.appendChild(removeBtn);
    }
    stopsContainer.appendChild(stopGroup);
  });
  stopsOuterContainer.appendChild(stopsContainer);

  const addBtn = document.createElement('button');
  addBtn.id = `add${type.charAt(0).toUpperCase() + type.slice(1)}GradientStopButton`;
  addBtn.className = 'gradient-action-button text-sm p-1';
  addBtn.textContent = '➕';
  addBtn.title = 'Add Color Stop';
  addBtn.onclick = () => {
    const lastColor = gradientStops[gradientStops.length - 1] || defaultColors[type];
    gradientStops.push(lastColor);
    saveSettings();
    renderGradientStopsUI(type);
    drawFolderIcon();
  };
  stopsOuterContainer.appendChild(addBtn);
  dynamicControlsContainer.appendChild(stopsOuterContainer);
}
