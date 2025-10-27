import { settings, loadedImageBase64, defaultSettings } from '../state';
import { updateControlsFromState, setMessage, colorPromptInput, suggestColorsFromPromptButton } from '../dom';
import { drawIcon } from '../drawing';
import { renderGradientStopsUI } from '../gradients';
import { saveToHistory } from '../history';
import { isGeminiApiKeyConfigured, suggestColorsFromImage, suggestColorsFromPrompt } from '../gemini-api';
import { copyToClipboard } from '../utils';
import { renderShadowControls } from '../shadow';

/**
 * Randomizes the gradient colors for the front, back, and border of the icon.
 */
export function randomizeColors() {
  saveToHistory();
  const generateRandomColor = () =>
    '#' +
    Math.floor(Math.random() * 16777215)
      .toString(16)
      .padStart(6, '0');
  settings.frontGradientStops = [generateRandomColor(), generateRandomColor()];
  settings.backGradientStops = [generateRandomColor(), generateRandomColor()];
  settings.borderGradientStops = [generateRandomColor(), generateRandomColor()];
  updateControlsFromState();
  ['front', 'back', 'border'].forEach(renderGradientStopsUI);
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
      // Use first 2 colors for front gradient
      settings.frontGradientStops = [suggestedColors[0], suggestedColors[1]];

      // Use next 2 colors for back gradient
      settings.backGradientStops = [suggestedColors[2], suggestedColors[3]];

      // Use the most vibrant color for border (or first color if only 4 total)
      settings.borderGradientStops = [suggestedColors[4] || suggestedColors[0]];

      // Update UI and redraw
      updateControlsFromState();
      ['front', 'back', 'border'].forEach(renderGradientStopsUI);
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
    Object.assign(settings, defaultSettings);
    updateControlsFromState();
    ['front', 'back', 'border'].forEach(renderGradientStopsUI);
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
    const settingsJSON = JSON.stringify(settings, null, 2);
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
    Object.assign(settings, newSettings);
    updateControlsFromState();
    ['front', 'back', 'border'].forEach(renderGradientStopsUI);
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
            settings.frontGradientStops = [suggestedColors[0], suggestedColors[1]];
            settings.backGradientStops = [suggestedColors[2], suggestedColors[3]];
            settings.borderGradientStops = [suggestedColors[4] || suggestedColors[0]];

            updateControlsFromState();
            ['front', 'back', 'border'].forEach(renderGradientStopsUI);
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
