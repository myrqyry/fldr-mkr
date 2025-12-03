import { stateManager, loadedImageBase64, defaultSettings } from '../../core/state/state-manager';
import { updateControlsFromState, setMessage, colorPromptInput, suggestColorsFromPromptButton } from '../../ui/dom/dom-utils';
import { drawIcon, debouncedDrawIcon } from '../../core/canvas/drawing';
import { renderGradientStopsUI } from '../../features/gradients/gradient-manager';
import { historyManager } from '../history/history';
import { isGeminiApiKeyConfigured, suggestColorsFromImage, suggestColorsFromPrompt } from '../ai/gemini-api';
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
 * An async function that triggers the Gemini API to suggest colors based on the loaded image.
 */
export async function suggestColorsFromImageButton() {
  try {
    // Check if API key is configured
    if (!isGeminiApiKeyConfigured()) {
      setMessage('❌ Please configure your Gemini API key in the Advanced section first.', 'error');
      return;
    }

    // Check if image is loaded
    if (!loadedImageBase64) {
      setMessage('❌ Please load an image first to get AI color suggestions.', 'error');
      return;
    }

    // Show loading state
    const button = document.getElementById('suggestColorsFromImageButton');
    const canvasShimmer = document.getElementById('canvasShimmer');
    if (button) {
      (button as HTMLButtonElement).disabled = true;
      button.innerHTML = '<span class="relative z-10">🔄 Analyzing...</span>';
    }
    if (canvasShimmer) {
      canvasShimmer.style.display = 'block';
    }

    setMessage('🤖 AI is analyzing your image for color suggestions...', 'info');

    // Get color suggestions from Gemini API
    const imageData = `data:image/jpeg;base64,${loadedImageBase64}`;
    const suggestedColors = await suggestColorsFromImage(imageData);

    if (suggestedColors && suggestedColors.length >= 4) {
      // Apply the suggested colors to gradients
      stateManager.batchUpdateSettings({
        frontGradientStops: [suggestedColors[0], suggestedColors[1]],
        backGradientStops: [suggestedColors[2], suggestedColors[3]],
        borderGradientStops: [suggestedColors[4] || suggestedColors[0]]
      });

      // Update UI and redraw
      updateControlsFromState();
      renderGradientStopsUI('front');
      renderGradientStopsUI('back');
      renderGradientStopsUI('border');
      drawIcon();

      setMessage(
        `✨ Applied ${suggestedColors.length} AI-suggested colors to your folder icon!`,
        'success'
      );
    } else {
      setMessage('⚠️ AI returned fewer colors than expected. Please try again.', 'warning');
    }
  } catch (error) {
    console.error('Error getting AI color suggestions:', error);
    let errorMessage = '❌ Failed to get AI color suggestions: ';

    const err = error as Error;
    if (err.message?.includes('API key')) {
      errorMessage += 'Please check your API key configuration.';
    } else if (err.message?.includes('quota') || err.message?.includes('limit')) {
      errorMessage += 'API quota exceeded. Please try again later.';
    } else if (err.message?.includes('Invalid response')) {
      errorMessage += 'AI returned unexpected format. Please try again.';
    } else {
      errorMessage += err.message || 'Unknown error occurred.';
    }

    setMessage(errorMessage, 'error');
  } finally {
    // Restore button state
    const button = document.getElementById('suggestColorsFromImageButton');
    const canvasShimmer = document.getElementById('canvasShimmer');
    if (button) {
      (button as HTMLButtonElement).disabled = false;
      button.innerHTML = '<span class="relative z-10">✨ AI Colors</span>';
    }
    if (canvasShimmer) {
      canvasShimmer.style.display = 'none';
    }
  }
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
    const newSettings = JSON.parse(text);

    stateManager.batchUpdateSettings(newSettings);

    updateControlsFromState();
    renderGradientStopsUI('front');
    renderGradientStopsUI('back');
    renderGradientStopsUI('border');
    renderShadowControls();
    drawIcon();
    setMessage('📋 Settings pasted!', 'success');
  } catch (error) {
    setMessage('❌ Invalid settings data in clipboard.', 'error');
  }
}

/**
 * An async function that triggers the Gemini API to suggest colors based on a text prompt.
 */
export async function suggestColorsFromPromptHandler() {
    try {
        if (!isGeminiApiKeyConfigured()) {
            setMessage('❌ Please configure your Gemini API key in the Advanced section first.', 'error');
            return;
        }

        const prompt = colorPromptInput?.value.trim();

        if (!prompt) {
            setMessage('❌ Please enter a prompt to generate colors.', 'error');
            return;
        }

        if (suggestColorsFromPromptButton) {
          suggestColorsFromPromptButton.disabled = true;
          suggestColorsFromPromptButton.innerHTML = '<span class="relative z-10">🔄 Generating...</span>';
        }

        setMessage('🤖 AI is generating your color palette...', 'info');

        const suggestedColors = await suggestColorsFromPrompt(prompt);

        if (suggestedColors && suggestedColors.length >= 4) {
            stateManager.batchUpdateSettings({
                frontGradientStops: [suggestedColors[0], suggestedColors[1]],
                backGradientStops: [suggestedColors[2], suggestedColors[3]],
                borderGradientStops: [suggestedColors[4] || suggestedColors[0]]
            });

            updateControlsFromState();
            renderGradientStopsUI('front');
            renderGradientStopsUI('back');
            renderGradientStopsUI('border');
            drawIcon();

            setMessage(
                `✨ Applied ${suggestedColors.length} AI-suggested colors to your folder icon!`,
                'success'
            );
        } else {
            setMessage('⚠️ AI returned fewer colors than expected. Please try again.', 'warning');
        }
    } catch (error) {
        console.error('Error getting AI color suggestions:', error);
        let errorMessage = '❌ Failed to get AI color suggestions: ';

        const err = error as Error;
        if (err.message?.includes('API key')) {
            errorMessage += 'Please check your API key configuration.';
        } else if (err.message?.includes('quota') || err.message?.includes('limit')) {
            errorMessage += 'API quota exceeded. Please try again later.';
        } else if (err.message?.includes('Invalid response')) {
            errorMessage += 'AI returned unexpected format. Please try again.';
        } else {
            errorMessage += err.message || 'Unknown error occurred.';
        }

        setMessage(errorMessage, 'error');
    } finally {
        const button = document.getElementById('suggestColorsFromPromptButton');
        if (button) {
            (button as HTMLButtonElement).disabled = false;
            button.innerHTML = '<span class="relative z-10">🎨 Generate</span>';
        }
    }
}

      // For backwards compatibility export the handler under a friendly name if needed
      export { suggestColorsFromPromptHandler as suggestColorsFromPromptButton };
