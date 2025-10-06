// Gemini API Integration using Official @google/genai SDK
// Updated to use modern SDK patterns as per https://github.com/googleapis/js-genai
import { GoogleGenAI, Type } from '@google/genai';
import { setMessage } from './utils.js';

const GEMINI_API_KEY_STORAGE = 'gemini_api_key';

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

// Load saved API key on page load
export function loadGeminiApiKey() {
  try {
    const savedKey = localStorage.getItem(GEMINI_API_KEY_STORAGE);
    if (savedKey && apiKeyInput) {
      apiKeyInput.value = savedKey;
      updateApiKeyStatus('🔑 API key loaded from storage', 'success');
    }
  } catch (error) {
    console.error('Error loading Gemini API key:', error);
  }
}

// Save API key to localStorage
function saveGeminiApiKey() {
  const apiKey = apiKeyInput?.value?.trim();

  if (!apiKey) {
    updateApiKeyStatus('❌ Please enter an API key', 'error');
    return;
  }

  if (!apiKey.startsWith('AIza')) {
    updateApiKeyStatus('⚠️ API key should start with "AIza"', 'warning');
    return;
  }

  try {
    localStorage.setItem(GEMINI_API_KEY_STORAGE, apiKey);
    updateApiKeyStatus('✅ API key saved successfully', 'success');
    setMessage('🔑 Gemini API key saved!', 'success');

    // Dispatch custom event to notify other modules
    window.dispatchEvent(new CustomEvent('geminiApiKeyChanged'));
  } catch (error) {
    console.error('Error saving API key:', error);
    updateApiKeyStatus('❌ Failed to save API key', 'error');
  }
}

// Test API key connection using official SDK
async function testGeminiApiKey() {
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
      model: 'gemini-2.5-flash',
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

// Clear API key
function clearGeminiApiKey() {
  if (apiKeyInput) {
    apiKeyInput.value = '';
  }

  try {
    localStorage.removeItem(GEMINI_API_KEY_STORAGE);
    updateApiKeyStatus('🗑️ API key cleared', 'info');
    setMessage('🔑 Gemini API key cleared', 'info');

    // Dispatch custom event to notify other modules
    window.dispatchEvent(new CustomEvent('geminiApiKeyChanged'));
  } catch (error) {
    console.error('Error clearing API key:', error);
  }
}

// Toggle password visibility
function toggleApiKeyVisibility() {
  if (!apiKeyInput || !eyeIcon) return;

  if (apiKeyInput.type === 'password') {
    apiKeyInput.type = 'text';
    eyeIcon.textContent = '🙈';
  } else {
    apiKeyInput.type = 'password';
    eyeIcon.textContent = '👁️';
  }
}

// Update status message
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

// Get CSS class for status type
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

// Get current API key
export function getGeminiApiKey(): string | null {
  return localStorage.getItem(GEMINI_API_KEY_STORAGE);
}

// Check if API key is configured
export function isGeminiApiKeyConfigured(): boolean {
  const key = getGeminiApiKey();
  return key !== null && key.trim().length > 0;
}

// Suggest colors from image using official Gemini SDK with structured output
export async function suggestColorsFromImage(imageBase64: string): Promise<string[]> {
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
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            colors: {
              type: Type.ARRAY,
              items: {
                type: Type.STRING,
              },
              description: 'Array of 5-6 hex color codes (including # symbol)',
            },
            reasoning: {
              type: Type.STRING,
              description: 'Brief explanation of why these colors work well together',
            },
          },
          required: ['colors'],
        },
        maxOutputTokens: 200,
        temperature: 0.4,
      },
    });

    // Parse the JSON response (guaranteed to be valid JSON with responseSchema)
    if (!response.text) {
      throw new Error('No response text from AI');
    }

    const result = JSON.parse(response.text);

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

// Setup event listeners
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

  console.log('✅ Gemini API controls setup complete');
}
