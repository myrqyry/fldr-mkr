import { stateManager } from '../../core/state/state-manager';
import { sanitizeSettingsPatch } from '../../core/state/settings-schema';
import { updateControlsFromState, setMessage } from '../../ui/dom/dom-utils';
import { drawIcon, debouncedDrawIcon } from '../../core/canvas/drawing';
import { renderGradientStopsUI } from '../../features/gradients/gradient-manager';
import { copyToClipboard } from '../../shared/utils';
import { renderShadowControls } from '../shadows/shadow';

/**
 * Randomizes the gradient colors for the front, back, and border of the icon.
 */
export function randomizeColors() {
  // saveToHistory handled by stateManager/historyManager automatically on setting change
  const generateRandomColor = () =>
    '#' +
    Math.floor(Math.random() * 16777215)
      .toString(16)
      .padStart(6, '0');

  stateManager.batchUpdateSettings({
    frontGradientStops: [generateRandomColor(), generateRandomColor()],
    backGradientStops: [generateRandomColor(), generateRandomColor()],
    borderGradientStops: [generateRandomColor(), generateRandomColor()]
  });

  updateControlsFromState();
  renderGradientStopsUI('front');
  renderGradientStopsUI('back');
  renderGradientStopsUI('border');
  drawIcon();
  setMessage('🎨 Colors randomized!', 'success');
}

/**
 * Resets all settings to their default values after a confirmation prompt.
 */
export function resetToDefault() {
  if (confirm('Reset all settings to default? This will clear your current configuration.')) {
    // Reset to defaults
    stateManager.resetSettingsToDefaults();

    updateControlsFromState();
    renderGradientStopsUI('front');
    renderGradientStopsUI('back');
    renderGradientStopsUI('border');
    renderShadowControls();
    drawIcon();
    setMessage('🔄 Reset to defaults!', 'success');
  }
}

/**
 * Copies the current settings object to the clipboard as a JSON string.
 */
export function copySettings() {
  try {
    const settingsJSON = JSON.stringify(stateManager.getState().settings, null, 2);
    copyToClipboard(settingsJSON);
  } catch (error) {
    setMessage('❌ Failed to copy settings.', 'error');
  }
}

/**
 * Pastes settings from the clipboard, parsing them as JSON and applying them to the application.
 */
export async function pasteSettings() {
  try {
    const text = await navigator.clipboard.readText();
    const parsed: unknown = JSON.parse(text);
    const { settings: sanitized, warnings } = sanitizeSettingsPatch(parsed);

    if (Object.keys(sanitized).length === 0) {
      setMessage('❌ Invalid settings data in clipboard.', 'error');
      return;
    }

    stateManager.batchUpdateSettings(sanitized);

    updateControlsFromState();
    renderGradientStopsUI('front');
    renderGradientStopsUI('back');
    renderGradientStopsUI('border');
    renderShadowControls();
    drawIcon();
    setMessage(
      warnings.length
        ? `📋 Settings pasted (${warnings.length} invalid field(s) skipped).`
        : '📋 Settings pasted!',
      warnings.length ? 'warning' : 'success'
    );
  } catch (error) {
    setMessage('❌ Invalid settings data in clipboard.', 'error');
  }
}
