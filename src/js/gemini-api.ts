// Gemini API Integration using Official @google/genai SDK
// Updated to use modern SDK patterns as per https://github.com/googleapis/js-genai
import { GoogleGenAI } from '@google/genai';
import { setMessage } from './utils.ts';

const GEMINI_API_KEY_STORAGE = 'gemini_api_key_session';

// Get DOM elements with proper typing
const apiKeyInput = document.getElementById('geminiApiKey') as HTMLInputElement | null;
const toggleVisibilityBtn = document.getElementById(
  'toggleApiKeyVisibility'
) as HTMLButtonElement | null;
const eyeIcon = document.getElementById('eyeIcon') as HTMLElement | null;
const saveApiKeyBtn = document.getElementById('saveApiKey') as HTMLButtonElement | null;
const testApiKeyBtn = document.getElementById('testApiKey') as HTMLButtonElement | null;
const clearApiKeyBtn = document.getElementById('clearApiKey') as HTMLButtonElement | null;
const apiKeyStatus = document.getElementById('apiKeyStatus') as HTMLElement | null;

function getProxyBase(): string | null {
  const override = (window as any).__GEMINI_PROXY_URL;
  if (override && typeof override === 'string') return override.replace(/\/$/, '');
  // Only use the localhost dev proxy automatically when on http (local dev)
  if (location.protocol === 'http:') return `http://${location.hostname}:5174`;
  // On https, default to same-origin serverless /api
  if (location.protocol === 'https:') return window.location.origin;
  return null;
}

const buildProxyUrl = (path: string): string | null => {
  const base = getProxyBase();
  if (!base) return null;
  return `${base}${path.startsWith('/') ? path : `/${path}`}`;
};

let serverHasApiKey = false;

const colorPaletteJsonSchema = {
  type: 'object',
  properties: {
    colors: {
      type: 'array',
      items: { type: 'string' },
      description: 'Array of 5-6 hex color codes (including # symbol)',
    },
    reasoning: {
      type: 'string',
      description: 'Brief explanation of why these colors work well together',
    },
  },
  required: ['colors'],
  additionalProperties: false,
} as const;

function applyServerKeyState() {
  if (!apiKeyInput) return;

  apiKeyInput.disabled = serverHasApiKey;
  if (serverHasApiKey) {
    apiKeyInput.value = '';
    apiKeyInput.placeholder = 'Using server-configured API key';
    if (saveApiKeyBtn) saveApiKeyBtn.disabled = true;
    if (testApiKeyBtn) testApiKeyBtn.disabled = false;
    if (clearApiKeyBtn) clearApiKeyBtn.disabled = false;
    if (toggleVisibilityBtn) toggleVisibilityBtn.disabled = true;
    if (eyeIcon) eyeIcon.textContent = '👁️';
    if (apiKeyStatus) {
      apiKeyStatus.textContent = '🔒 Server API key detected via environment variables';
      apiKeyStatus.className =
        'text-xs text-[var(--green)] bg-[var(--green)]/10 px-2 py-1 rounded border border-[var(--green)]/20';
      apiKeyStatus.classList.remove('hidden');
    }
  } else {
    apiKeyInput.placeholder = 'Enter your Gemini API key...';
    if (saveApiKeyBtn) saveApiKeyBtn.disabled = false;
    if (testApiKeyBtn) testApiKeyBtn.disabled = false;
    if (clearApiKeyBtn) clearApiKeyBtn.disabled = false;
    if (toggleVisibilityBtn) toggleVisibilityBtn.disabled = false;
    if (apiKeyStatus) {
      apiKeyStatus.classList.add('hidden');
    }
  }
}

const serverConfigPromise = (async () => {
  try {
    const url = buildProxyUrl('/api/gemini/config');
    if (!url) return; // No proxy available/safe in this environment
    const response = await fetch(url);
    if (response.ok) {
      const data = await response.json();
      serverHasApiKey = Boolean(data?.hasApiKey);
    }
  } catch (error) {
    console.warn('Unable to fetch Gemini proxy configuration', error);
  } finally {
    applyServerKeyState();
    window.dispatchEvent(new CustomEvent('geminiApiKeyChanged'));
  }
})();

/**
 * Loads the Gemini API key from local storage and populates the input field.
 */
export function loadGeminiApiKey() {
  if (serverHasApiKey) {
    return;
  }
  try {
    const savedKey = sessionStorage.getItem(GEMINI_API_KEY_STORAGE);
    if (savedKey && apiKeyInput) {
      // Don't display the full key in the input field
      apiKeyInput.value = '***' + savedKey.slice(-4);
      apiKeyInput.setAttribute('data-has-key', 'true');
      updateApiKeyStatus('🔑 API key loaded from storage', 'success');
    }
  } catch (error) {
    console.error('Error loading Gemini API key:', error);
  }
}

/**
 * Saves the Gemini API key from the input field to local storage after validation.
 */
function saveGeminiApiKey() {
  if (serverHasApiKey) {
    updateApiKeyStatus('ℹ️ Server-provided API key in use. No need to save a local key.', 'info');
    return;
  }
  const apiKey = apiKeyInput?.value?.trim();

  if (!apiKey || apiKey.startsWith('***')) {
    updateApiKeyStatus('❌ Please enter a valid API key', 'error');
    return;
  }

  // Validate API key format
  if (!/^AIza[0-9A-Za-z-_]{35}$/.test(apiKey)) {
    updateApiKeyStatus('❌ Invalid API key format', 'error');
    return;
  }

  try {
    sessionStorage.setItem(GEMINI_API_KEY_STORAGE, apiKey);
    // Mask the key in the UI
    apiKeyInput.value = '***' + apiKey.slice(-4);
    apiKeyInput.setAttribute('data-has-key', 'true');
    updateApiKeyStatus('✅ API key saved successfully', 'success');
  } catch (error) {
    console.error('Error saving API key:', error);
    updateApiKeyStatus('❌ Failed to save API key', 'error');
  }
}

/**
 * Tests the provided Gemini API key by making a simple request to the API.
 * Updates the status message with the result of the test.
 */
async function testGeminiApiKey() {
  if (serverHasApiKey) {
    updateApiKeyStatus('✅ Server API key is active via proxy.', 'success');
    setMessage('🤖 Gemini proxy is using the server API key.', 'success');
    return;
  }
  const apiKey = apiKeyInput?.value?.trim();

  if (!apiKey) {
    updateApiKeyStatus('❌ Please enter an API key to test', 'error');
    return;
  }

  updateApiKeyStatus('🔄 Testing connection...', 'info');

  try {
    // Initialize AI with the provided key
    const ai = new GoogleGenAI({ apiKey });

    // Test with a simple request
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash-image',
      contents: 'Hello! Please respond with just "OK" to confirm the connection.',
      config: {
        maxOutputTokens: 10,
      },
    });

    if (response.text) {
      updateApiKeyStatus('✅ API key is valid and working!', 'success');
      setMessage('🤖 Gemini API connection successful!', 'success');
    } else {
      updateApiKeyStatus('⚠️ Unexpected response format', 'warning');
    }
  } catch (error: any) {
    console.error('API test error:', error);

    let errorMessage = '❌ Connection test failed';
    if (error.message?.includes('API key')) {
      errorMessage = '❌ Invalid API key';
    } else if (error.message?.includes('quota') || error.message?.includes('limit')) {
      errorMessage = '❌ API quota exceeded';
    } else if (error.status === 403) {
      errorMessage = '❌ API key lacks permissions';
    }

    updateApiKeyStatus(errorMessage, 'error');
  }
}

/**
 * Clears the API key from the input field and local storage.
 */
function clearGeminiApiKey() {
  if (apiKeyInput) {
    apiKeyInput.value = '';
    apiKeyInput.removeAttribute('data-has-key');
  }

  try {
    sessionStorage.removeItem(GEMINI_API_KEY_STORAGE);
    updateApiKeyStatus(
      serverHasApiKey
        ? 'ℹ️ Local API key cleared. Server key is still active via proxy.'
        : '🗑️ API key cleared',
      'info'
    );
    setMessage('🔑 Gemini API key cleared', 'info');

    // Dispatch custom event to notify other modules
    window.dispatchEvent(new CustomEvent('geminiApiKeyChanged'));
  } catch (error) {
    console.error('Error clearing API key:', error);
  }

  applyServerKeyState();
}

/**
 * Toggles the visibility of the API key input field between 'text' and 'password'.
 */
function toggleApiKeyVisibility() {
  if (serverHasApiKey) return;
  if (!apiKeyInput || !eyeIcon) return;

  if (apiKeyInput.type === 'password') {
    apiKeyInput.type = 'text';
    eyeIcon.textContent = '🙈';
  } else {
    apiKeyInput.type = 'password';
    eyeIcon.textContent = '👁️';
  }
}

/**
 * Updates the status message displayed below the API key input field.
 * @param {string} message - The message to display.
 * @param {'success' | 'error' | 'warning' | 'info'} [type='info'] - The type of message, which determines its styling.
 */
function updateApiKeyStatus(
  message: string,
  type: 'success' | 'error' | 'warning' | 'info' = 'info'
) {
  if (!apiKeyStatus) return;

  apiKeyStatus.textContent = message;
  apiKeyStatus.className = `text-xs ${getStatusClass(type)}`;
  apiKeyStatus.classList.remove('hidden');

  // Auto-hide success/info messages after 3 seconds
  if (type === 'success' || type === 'info') {
    setTimeout(() => {
      if (apiKeyStatus) {
        apiKeyStatus.classList.add('hidden');
      }
    }, 3000);
  }
}

/**
 * Returns the appropriate CSS class string based on the message type.
 * @param {'success' | 'error' | 'warning' | 'info'} type - The type of message.
 * @returns {string} The corresponding CSS classes.
 */
function getStatusClass(type: 'success' | 'error' | 'warning' | 'info') {
  switch (type) {
    case 'success':
      return 'text-[var(--green)] bg-[var(--green)]/10 px-2 py-1 rounded border border-[var(--green)]/20';
    case 'error':
      return 'text-[var(--red)] bg-[var(--red)]/10 px-2 py-1 rounded border border-[var(--red)]/20';
    case 'warning':
      return 'text-[var(--yellow)] bg-[var(--yellow)]/10 px-2 py-1 rounded border border-[var(--yellow)]/20';
    case 'info':
    default:
      return 'text-[var(--blue)] bg-[var(--blue)]/10 px-2 py-1 rounded border border-[var(--blue)]/20';
  }
}

/**
 * Retrieves the currently stored Gemini API key.
 * @returns {string | null} The API key, or null if not set.
 */
export function getGeminiApiKey(): string | null {
  return sessionStorage.getItem(GEMINI_API_KEY_STORAGE);
}

/**
 * Checks if a Gemini API key is currently stored and valid.
 * @returns {boolean} True if an API key is configured, false otherwise.
 */
export function isGeminiApiKeyConfigured(): boolean {
  const key = getGeminiApiKey();
  return serverHasApiKey || (key !== null && key.trim().length > 0);
}

async function callGeminiProxy<T>(path: string, payload: Record<string, unknown>): Promise<T> {
  const url = buildProxyUrl(path);
  if (!url) throw new Error('Gemini proxy is not available over HTTPS. Use a client API key.');
  const response = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });

  const text = await response.text();
  if (!response.ok) {
    throw new Error(text || 'Gemini proxy request failed');
  }

  try {
    return JSON.parse(text) as T;
  } catch (error) {
    throw new Error(text || 'Failed to parse Gemini proxy response');
  }
}

function sanitizePromptForSchema(prompt: string) {
  return prompt.trim().slice(0, 2000);
}

async function extractStructuredJson(response: any) {
  const attemptParse = (value: unknown) => {
    if (!value) return null;
    if (typeof value === 'string') {
      try {
        return JSON.parse(value);
      } catch {
        return null;
      }
    }
    if (typeof value === 'object') {
      return value;
    }
    return null;
  };

  if (typeof response?.text === 'string') {
    const parsed = attemptParse(response.text);
    if (parsed) return parsed;
  } else if (typeof response?.text === 'function') {
    try {
      const textValue = await response.text();
      const parsed = attemptParse(textValue);
      if (parsed) return parsed;
    } catch (err) {
      console.warn('Gemini response text() failed', err);
    }
  }

  const candidateSources: any[] = [];
  if (Array.isArray(response?.candidates)) {
    candidateSources.push(...response.candidates);
  }
  if (Array.isArray(response?.response?.candidates)) {
    candidateSources.push(...response.response.candidates);
  }

  for (const candidate of candidateSources) {
    const parts = candidate?.content?.parts ?? [];
    for (const part of parts) {
      const partValue =
        part?.functionCall?.args ??
        part?.json ??
        (typeof part?.text === 'string' ? part.text : null);
      const parsed = attemptParse(partValue);
      if (parsed) return parsed;
    }
  }

  if (response?.response && response.response !== response) {
    return extractStructuredJson(response.response);
  }

  return null;
}

/**
 * Uses the Gemini API to suggest a color palette based on a provided image.
 * @param {string} imageBase64 - The base64-encoded string of the image.
 * @returns {Promise<string[]>} A promise that resolves to an array of suggested hex color strings.
 * @throws {Error} If the API key is not configured, or if the API call fails.
 */
export async function suggestColorsFromImage(imageBase64: string): Promise<string[]> {
  await serverConfigPromise;

  if (serverHasApiKey) {
    const result = await callGeminiProxy<{ colors: string[] }>(
      '/api/gemini/colors/from-image',
      { imageBase64 }
    );

    if (!result?.colors?.length) {
      throw new Error('Gemini proxy returned no colors');
    }

    return result.colors;
  }

  const apiKey = getGeminiApiKey();

  if (!apiKey) {
    throw new Error(
      'No API key configured. Please add your Gemini API key in the Advanced section.'
    );
  }

  try {
    // Initialize AI with stored key
    const ai = new GoogleGenAI({ apiKey });

    // Clean the base64 string
    const cleanBase64 = imageBase64.replace(/^data:image\/[a-z]+;base64,/, '');

    // Use structured output with responseSchema for reliable JSON parsing
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: [
        {
          inlineData: {
            data: cleanBase64,
            mimeType: 'image/jpeg',
          },
        },
        'Analyze this image and suggest 5-6 beautiful, harmonious hex colors that would work well for a folder icon design. The colors should be modern, visually appealing, and create good contrast. Extract colors from the dominant elements, mood, and overall aesthetic of the image.',
      ],
      config: {
        responseMimeType: 'application/json',
        responseJsonSchema: colorPaletteJsonSchema,
        maxOutputTokens: 200,
        temperature: 0.4,
      },
    });

    const result = await extractStructuredJson(response);

    if (!result || typeof result !== 'object') {
      throw new Error('Failed to parse AI response');
    }

    if (!result.colors || !Array.isArray(result.colors) || result.colors.length === 0) {
      throw new Error('No colors returned from AI');
    }

    // Validate hex colors
    const validColors = result.colors.filter((color: string) => /^#[0-9A-Fa-f]{6}$/.test(color));

    if (validColors.length === 0) {
      throw new Error('No valid hex colors returned from AI');
    }

    console.log('AI Color Suggestions:', {
      colors: validColors,
      reasoning: result.reasoning || 'N/A',
    });

    return validColors;
  } catch (error: any) {
    console.error('Error suggesting colors from image:', error);

    // Provide more specific error messages
    if (error.message?.includes('API key')) {
      throw new Error('Invalid API key. Please check your configuration.');
    } else if (error.message?.includes('quota') || error.message?.includes('limit')) {
      throw new Error('API quota exceeded. Please try again later or check your usage limits.');
    } else if (error.message?.includes('model')) {
      throw new Error('Model not available. Please ensure you have access to Gemini 2.5 Flash.');
    } else {
      throw new Error(error.message || 'Failed to get AI color suggestions');
    }
  }
}

/**
 * Uses the Gemini API to suggest a color palette based on a provided text prompt.
 * @param {string} prompt - The text prompt for the color palette.
 * @returns {Promise<string[]>} A promise that resolves to an array of suggested hex color strings.
 * @throws {Error} If the API key is not configured, or if the API call fails.
 */
export async function suggestColorsFromPrompt(prompt: string): Promise<string[]> {
  await serverConfigPromise;

  if (serverHasApiKey) {
    const result = await callGeminiProxy<{ colors: string[] }>(
      '/api/gemini/colors/from-prompt',
      { prompt }
    );

    if (!result?.colors?.length) {
      throw new Error('Gemini proxy returned no colors');
    }

    return result.colors;
  }

  const apiKey = getGeminiApiKey();

  if (!apiKey) {
    throw new Error(
      'No API key configured. Please add your Gemini API key in the Advanced section.'
    );
  }

  try {
    const ai = new GoogleGenAI({ apiKey });

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash-image',
      contents: `Suggest 5-6 beautiful, harmonious hex colors for a folder icon based on the following prompt: "${sanitizePromptForSchema(prompt)}". The colors should be modern, visually appealing, and create good contrast.`,
      config: {
        responseMimeType: 'application/json',
        responseJsonSchema: colorPaletteJsonSchema,
        maxOutputTokens: 200,
        temperature: 0.4,
      },
    });

    const result = await extractStructuredJson(response);

    if (!result || typeof result !== 'object') {
      throw new Error('Failed to parse AI response');
    }

    if (!result.colors || !Array.isArray(result.colors) || result.colors.length === 0) {
      throw new Error('No colors returned from AI');
    }

    const validColors = result.colors.filter((color: string) => /^#[0-9A-Fa-f]{6}$/.test(color));

    if (validColors.length === 0) {
      throw new Error('No valid hex colors returned from AI');
    }

    console.log('AI Color Suggestions:', {
      colors: validColors,
      reasoning: result.reasoning || 'N/A',
    });

    return validColors;
  } catch (error: any) {
    console.error('Error suggesting colors from prompt:', error);

    if (error.message?.includes('API key')) {
      throw new Error('Invalid API key. Please check your configuration.');
    } else if (error.message?.includes('quota') || error.message?.includes('limit')) {
      throw new Error('API quota exceeded. Please try again later or check your usage limits.');
    } else if (error.message?.includes('model')) {
      throw new Error('Model not available. Please ensure you have access to Gemini 2.5 Flash.');
    } else {
      throw new Error(error.message || 'Failed to get AI color suggestions');
    }
  }
}

export async function generateImage(
  prompt: string | string[],
  images: string[] = [],
  opts: { config?: any; model?: string } = {}
): Promise<{ texts: string[]; images: string[] }> {
  await serverConfigPromise;

  if (serverHasApiKey) {
    const result = await callGeminiProxy<{ texts: string[]; images: string[] }>(
      '/api/gemini/generate',
      { prompt, images, opts }
    );

    if (!result?.images?.length && !result?.texts?.length) {
      throw new Error('Gemini proxy returned no images or text');
    }

    return result;
  }

  const apiKey = getGeminiApiKey();

  if (!apiKey) {
    throw new Error(
      'No API key configured. Please add your Gemini API key in the Advanced section.'
    );
  }

  try {
    const ai = new GoogleGenAI({ apiKey });

    const requestParts: any[] = [];
    for (const b64 of images) {
      const match = /^data:(.+);base64,(.+)$/.exec(b64);
      const mimeType = match ? match[1] : 'image/png';
      const data = match ? match[2] : b64;
      requestParts.push({ inlineData: { mimeType, data } });
    }
    if (typeof prompt === 'string') requestParts.push({ text: prompt });
    else for (const p of prompt) requestParts.push({ text: String(p) });

    const generationConfig: any = { ...(opts.config || {}) };
    if (!generationConfig.responseMimeType) {
      generationConfig.responseMimeType = 'image/png';
    }

    const response = await ai.models.generateContent({
      model: opts.model || 'gemini-2.5-flash-image',
      contents: [{ parts: requestParts }],
      generationConfig,
    });

    const responseParts = response.candidates?.[0]?.content?.parts || [];
    const imagesOut: string[] = [];
    const texts: string[] = [];
    for (const part of responseParts) {
      if (part.text) texts.push(part.text);
      else if (part.inlineData && part.inlineData.data) {
        const data = part.inlineData.data;
        let b64: string | null = null;
        if (typeof data === 'string') b64 = data;
        else try { b64 = Buffer.from(data as any).toString('base64'); } catch { b64 = String(data); }
        if (b64) imagesOut.push(b64);
      }
    }

    return { texts, images: imagesOut };
  } catch (error: any) {
    console.error('Error generating image:', error);
    if (error.message?.includes('API key')) {
      throw new Error('Invalid API key. Please check your configuration.');
    } else if (error.message?.includes('quota') || error.message?.includes('limit')) {
      throw new Error('API quota exceeded. Please try again later or check your usage limits.');
    } else if (error.message?.includes('model')) {
      throw new Error('Model not available. Please ensure you have access to Gemini 2.5 Flash Image.');
    } else {
      throw new Error(error.message || 'Failed to generate image');
    }
  }
}

/**
 * Sets up all event listeners for the Gemini API key management controls.
 */
export function setupGeminiApiControls() {
  console.log('🔧 Setting up Gemini API controls...');

  if (saveApiKeyBtn) {
    saveApiKeyBtn.addEventListener('click', saveGeminiApiKey);
  }

  if (testApiKeyBtn) {
    testApiKeyBtn.addEventListener('click', testGeminiApiKey);
  }

  if (clearApiKeyBtn) {
    clearApiKeyBtn.addEventListener('click', clearGeminiApiKey);
  }

  if (toggleVisibilityBtn) {
    toggleVisibilityBtn.addEventListener('click', toggleApiKeyVisibility);
  }

  // Load saved key
  loadGeminiApiKey();

  void serverConfigPromise.then(() => {
    applyServerKeyState();
  });

  console.log('✅ Gemini API controls setup complete');
}
