/**
 * @file Manages the integration with the Google Gemini API.
 * @module gemini-api
 * @description This module handles the setup, storage, and validation of the Gemini API key.
 * It provides the core function `suggestColorsFromImage` which uses the generative AI model
 * to suggest a color palette based on a user-provided image. It leverages the official
 * `@google/genai` SDK for all API interactions.
 */

import { GoogleGenAI, Type } from '@google/genai';
import { setMessage } from './utils.ts';

/**
 * The key used to store the Gemini API key in localStorage.
 * @type {string}
 */
const GEMINI_API_KEY_STORAGE = 'gemini_api_key';

const apiKeyInput = document.getElementById('geminiApiKey') as HTMLInputElement | null;
const toggleVisibilityBtn = document.getElementById('toggleApiKeyVisibility') as HTMLButtonElement | null;
const eyeIcon = document.getElementById('eyeIcon') as HTMLElement | null;
const saveApiKeyBtn = document.getElementById('saveApiKey') as HTMLButtonElement | null;
const testApiKeyBtn = document.getElementById('testApiKey') as HTMLButtonElement | null;
const clearApiKeyBtn = document.getElementById('clearApiKey') as HTMLButtonElement | null;
const apiKeyStatus = document.getElementById('apiKeyStatus') as HTMLElement | null;

/**
 * Loads the saved Gemini API key from local storage and populates the input field.
 * Also updates the status message to inform the user.
 * @returns {void}
 */
export function loadGeminiApiKey(): void {
  try {
    const savedKey = localStorage.getItem(GEMINI_API_KEY_STORAGE);
    if (savedKey && apiKeyInput) {
      apiKeyInput.value = savedKey;
      updateApiKeyStatus('🔑 API key loaded', 'success');
    }
  } catch (error) {
    console.error('Error loading Gemini API key:', error);
  }
}

/**
 * Saves the provided Gemini API key to local storage and dispatches an event.
 * @private
 * @returns {void}
 */
function saveGeminiApiKey(): void {
  const apiKey = apiKeyInput?.value?.trim();
  if (!apiKey) {
    updateApiKeyStatus('❌ Please enter an API key', 'error');
    return;
  }
  try {
    localStorage.setItem(GEMINI_API_KEY_STORAGE, apiKey);
    updateApiKeyStatus('✅ API key saved', 'success');
    setMessage('🔑 Gemini API key saved!', 'success');
    window.dispatchEvent(new CustomEvent('geminiApiKeyChanged'));
  } catch (error) {
    console.error('Error saving API key:', error);
    updateApiKeyStatus('❌ Failed to save API key', 'error');
  }
}

/**
 * Performs a test request to the Gemini API to validate the current API key.
 * Updates the UI with the connection status.
 * @private
 * @returns {Promise<void>}
 */
async function testGeminiApiKey(): Promise<void> {
  const apiKey = apiKeyInput?.value?.trim();
  if (!apiKey) {
    updateApiKeyStatus('❌ Enter an API key to test', 'error');
    return;
  }

  updateApiKeyStatus('🔄 Testing...', 'info');
  try {
    const ai = new GoogleGenAI({ apiKey });
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: 'Hello! Respond with "OK".',
      config: { maxOutputTokens: 10 },
    });
    if (response.text) {
      updateApiKeyStatus('✅ Connection successful!', 'success');
      setMessage('🤖 Gemini API connection successful!', 'success');
    } else {
      updateApiKeyStatus('⚠️ Unexpected response', 'warning');
    }
  } catch (error: any) {
    console.error('API test error:', error);
    let errorMessage = '❌ Connection failed';
    if (error.message?.includes('API key')) errorMessage = '❌ Invalid API key';
    else if (error.message?.includes('quota')) errorMessage = '❌ API quota exceeded';
    updateApiKeyStatus(errorMessage, 'error');
  }
}

/**
 * Clears the Gemini API key from the input field and local storage.
 * @private
 * @returns {void}
 */
function clearGeminiApiKey(): void {
  if (apiKeyInput) apiKeyInput.value = '';
  try {
    localStorage.removeItem(GEMINI_API_KEY_STORAGE);
    updateApiKeyStatus('🗑️ API key cleared', 'info');
    setMessage('🔑 Gemini API key cleared', 'info');
    window.dispatchEvent(new CustomEvent('geminiApiKeyChanged'));
  } catch (error) {
    console.error('Error clearing API key:', error);
  }
}

/**
 * Toggles the visibility of the API key in its input field (text vs. password).
 * @private
 * @returns {void}
 */
function toggleApiKeyVisibility(): void {
  if (!apiKeyInput || !eyeIcon) return;
  const isPassword = apiKeyInput.type === 'password';
  apiKeyInput.type = isPassword ? 'text' : 'password';
  eyeIcon.textContent = isPassword ? '🙈' : '👁️';
}

/**
 * Updates the status message below the API key input field with appropriate styling.
 * @private
 * @param {string} message - The message to display.
 * @param {'success' | 'error' | 'warning' | 'info'} [type='info'] - The style of the message.
 * @returns {void}
 */
function updateApiKeyStatus(message: string, type: 'success' | 'error' | 'warning' | 'info' = 'info'): void {
  if (!apiKeyStatus) return;
  apiKeyStatus.textContent = message;
  apiKeyStatus.className = `text-xs ${getStatusClass(type)}`;
  apiKeyStatus.classList.remove('hidden');
  if (type === 'success' || type === 'info') {
    setTimeout(() => apiKeyStatus.classList.add('hidden'), 3000);
  }
}

/**
 * Returns the CSS classes for a given status message type.
 * @private
 * @param {'success' | 'error' | 'warning' | 'info'} type - The message type.
 * @returns {string} The corresponding CSS class string.
 */
function getStatusClass(type: 'success' | 'error' | 'warning' | 'info'): string {
  const classes = {
    success: 'text-[var(--green)] bg-[var(--green)]/10 border-[var(--green)]/20',
    error: 'text-[var(--red)] bg-[var(--red)]/10 border-[var(--red)]/20',
    warning: 'text-[var(--yellow)] bg-[var(--yellow)]/10 border-[var(--yellow)]/20',
    info: 'text-[var(--blue)] bg-[var(--blue)]/10 border-[var(--blue)]/20',
  };
  return `${classes[type]} px-2 py-1 rounded border`;
}

/**
 * Retrieves the currently stored Gemini API key from local storage.
 * @returns {string | null} The API key, or `null` if it is not set.
 */
export function getGeminiApiKey(): string | null {
  return localStorage.getItem(GEMINI_API_KEY_STORAGE);
}

/**
 * Checks if a Gemini API key is currently stored and appears to be valid (non-empty).
 * @returns {boolean} `true` if an API key is configured, otherwise `false`.
 */
export function isGeminiApiKeyConfigured(): boolean {
  return !!getGeminiApiKey()?.trim();
}

/**
 * Sends an image to the Gemini API and requests a palette of suggested colors.
 * It uses a structured output schema to ensure a reliable JSON response.
 * @param {string} imageBase64 - The base64-encoded image data string.
 * @returns {Promise<string[]>} A promise that resolves to an array of suggested hex color strings.
 * @throws {Error} If the API key is missing, the API call fails, or the response is invalid.
 */
export async function suggestColorsFromImage(imageBase64: string): Promise<string[]> {
  const apiKey = getGeminiApiKey();
  if (!apiKey) {
    throw new Error('API key not configured. Please add it in the Advanced section.');
  }

  try {
    const ai = new GoogleGenAI({ apiKey });
    const cleanBase64 = imageBase64.replace(/^data:image\/[a-z]+;base64,/, '');
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: [
        { inlineData: { data: cleanBase64, mimeType: 'image/jpeg' } },
        'Analyze this image and suggest 5-6 beautiful, harmonious hex colors for a folder icon. The colors should be modern, visually appealing, and have good contrast. Extract colors from the dominant elements, mood, and overall aesthetic.',
      ],
      config: {
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            colors: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: 'Array of 5-6 hex color codes (e.g., "#RRGGBB")',
            },
            reasoning: {
              type: Type.STRING,
              description: 'Brief explanation for the color choices',
            },
          },
          required: ['colors'],
        },
        maxOutputTokens: 200,
        temperature: 0.4,
      },
    });

    if (!response.text) throw new Error('No response text from AI.');
    const result = JSON.parse(response.text);
    if (!result.colors?.length) throw new Error('No colors returned from AI.');

    const validColors = result.colors.filter((color: string) => /^#[0-9A-Fa-f]{6}$/.test(color));
    if (validColors.length === 0) throw new Error('No valid hex colors returned from AI.');

    console.log('AI Color Suggestions:', { colors: validColors, reasoning: result.reasoning || 'N/A' });
    return validColors;
  } catch (error: any) {
    console.error('Error suggesting colors:', error);
    if (error.message?.includes('API key')) throw new Error('Invalid API key.');
    if (error.message?.includes('quota')) throw new Error('API quota exceeded.');
    throw new Error(error.message || 'Failed to get AI color suggestions.');
  }
}

/**
 * Sets up all necessary event listeners for the Gemini API key management UI.
 * This includes save, test, clear, and visibility toggle buttons.
 * @returns {void}
 */
export function setupGeminiApiControls(): void {
  console.log('🔧 Setting up Gemini API controls...');
  saveApiKeyBtn?.addEventListener('click', saveGeminiApiKey);
  testApiKeyBtn?.addEventListener('click', testGeminiApiKey);
  clearApiKeyBtn?.addEventListener('click', clearGeminiApiKey);
  toggleVisibilityBtn?.addEventListener('click', toggleApiKeyVisibility);
  loadGeminiApiKey();
  console.log('✅ Gemini API controls setup complete');
}
