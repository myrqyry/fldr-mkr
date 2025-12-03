// --- Utility functions ---
import { messageArea } from '../ui/dom/dom-elements';
import { SETTINGS_KEY, settings } from '../core/state/state-manager';

export type MessageType = 'default' | 'success' | 'error' | 'warning' | 'info';

/**
 * Displays a message in the message area with a specific style and timeout.
 * @param {string} msg - The message to display.
 * @param {MessageType} [type='default'] - The type of message, which determines its styling.
 */
export function setMessage(msg: string, type: MessageType = 'default'): void {
  if (!messageArea) return; // messageArea is in dom.js
  messageArea.textContent = msg;
  messageArea.className = `text-sm h-4 mt-3 message-${type}`;
  // Clear message after a few seconds
  setTimeout(() => {
    if (messageArea.textContent === msg) {
      messageArea.textContent = '';
      messageArea.className = 'text-sm h-4 mt-3 message-default';
    }
  }, 5000);
}

/**
 * Saves the current settings object to local storage.
 */
export function saveSettings(): void {
  try {
    localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings)); // SETTINGS_KEY and settings are in dom.js
  } catch (e) {
    console.error('Error saving settings:', e);
    setMessage('⚠️ Error saving settings. Check console.', 'error');
  }
}

/**
 * Loads settings from local storage and merges them with the default settings.
 */
export function loadSettings(): void {
  try {
    const saved = localStorage.getItem(SETTINGS_KEY); // SETTINGS_KEY is in dom.js
    if (saved) {
      const loadedSettings = JSON.parse(saved);
      // Deep merge to handle new settings added in updates
      Object.keys(loadedSettings).forEach((key) => {
        if (
          settings.hasOwnProperty(key) &&
          typeof settings[key] === 'object' &&
          settings[key] !== null &&
          !Array.isArray(settings[key])
        ) {
          Object.assign(settings[key], loadedSettings[key]);
        } else {
          (settings as any)[key] = loadedSettings[key];
        }
      });
    } else {
      // If no saved settings, ensure defaults are applied (they are already in `settings` in dom.js)
    }
  } catch (e) {
    console.error('Error loading settings:', e);
    setMessage('⚠️ Error loading settings. Check console.', 'error');
    // Fallback to default settings if loading fails
  }
}

/**
 * Converts a hex color string to an RGBA color string.
 * @param {string} hex - The hex color string (e.g., '#RRGGBB').
 * @param {number} [alpha=1] - The alpha (opacity) value, from 0 to 1.
 * @returns {string} The RGBA color string.
 */
export function hexToRgba(hex: string, alpha: number = 1): string {
  if (!hex || typeof hex !== 'string') return `rgba(0,0,0,${alpha})`;
  const normalized = hex.replace('#', '');
  let r: number, g: number, b: number;
  if (normalized.length === 3) {
    r = parseInt(normalized[0] + normalized[0], 16);
    g = parseInt(normalized[1] + normalized[1], 16);
    b = parseInt(normalized[2] + normalized[2], 16);
  } else if (normalized.length === 6) {
    r = parseInt(normalized.slice(0, 2), 16);
    g = parseInt(normalized.slice(2, 4), 16);
    b = parseInt(normalized.slice(4, 6), 16);
  } else {
    return `rgba(0,0,0,${alpha})`;
  }
  if (Number.isNaN(r) || Number.isNaN(g) || Number.isNaN(b)) return `rgba(0,0,0,${alpha})`;
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

/**
 * Converts a color string (hex or rgba) to a fully opaque RGB color string.
 * @param {string} color - The color string to convert.
 * @returns {string} The opaque RGB color string.
 */
export function toOpaqueColor(color: string): string {
  if (!color) return 'rgb(0,0,0)';
  if (color.startsWith('rgba')) {
    const parts = color.substring(5, color.length - 1).split(',');
    return `rgb(${parts[0]}, ${parts[1]}, ${parts[2]})`;
  }
  if (color.startsWith('#')) {
    const rgba = hexToRgba(color, 1);
    const parts = rgba.substring(5, rgba.length - 1).split(',');
    return `rgb(${parts[0]}, ${parts[1]}, ${parts[2]})`;
  }
  return color;
}

/**
 * Generates a random hex color string.
 * @returns {string} A random hex color.
 */
export function getRandomHexColor(): string {
  return (
    '#' +
    Math.floor(Math.random() * 16777215)
      .toString(16)
      .padStart(6, '0')
  );
}

/**
 * Creates a debounced function that delays invoking `func` until after `delay` milliseconds have elapsed
 * since the last time the debounced function was invoked.
 * @param {T} func - The function to debounce.
 * @param {number} delay - The number of milliseconds to delay.
 * @returns {(...args: Parameters<T>) => void} A new debounced function.
 * @template T
 */
export function debounce<T extends (...args: any[]) => any>(
  func: T,
  delay: number
): (...args: Parameters<T>) => void {
  let timeoutId: number | null = null;
  return (...args: Parameters<T>) => {
    if (timeoutId !== null) window.clearTimeout(timeoutId);
    timeoutId = window.setTimeout(() => func(...args), delay) as unknown as number;
  };
}

/**
 * Copies a string of text to the user's clipboard.
 * @param {string} text - The text to copy.
 * @returns {Promise<void>} A promise that resolves when the text is copied.
 */
export async function copyToClipboard(text: string): Promise<void> {
  try {
    await navigator.clipboard.writeText(text);
    setMessage('📋 Settings copied to clipboard!', 'success');
  } catch (err) {
    setMessage('❌ Failed to copy settings.', 'error');
    console.error('Failed to copy: ', err);
  }
}

/**
 * Toggles the loading state of a button, showing/hiding a spinner and disabling/enabling the button.
 * @param {HTMLElement | null} button - The button element.
 * @param {HTMLElement | null} buttonTextElement - The element containing the button's text.
 * @param {HTMLElement | null} spinnerElement - The spinner element to show/hide.
 * @param {boolean} isLoading - Whether to show the loading state or not.
 * @param {string} [originalText=''] - The original text to restore when loading is finished.
 */
export function showButtonLoading(
  button: HTMLElement | null,
  buttonTextElement: HTMLElement | null,
  spinnerElement: HTMLElement | null,
  isLoading: boolean,
  originalText: string = ''
): void {
  if (!button || !buttonTextElement || !spinnerElement) return;
  if (isLoading) {
    buttonTextElement.classList.add('opacity-0');
    spinnerElement.classList.remove('hidden');
    (button as HTMLButtonElement).disabled = true;
  } else {
    buttonTextElement.classList.remove('opacity-0');
    spinnerElement.classList.add('hidden');
    (button as HTMLButtonElement).disabled = false;
    if (originalText) buttonTextElement.textContent = originalText; // Restore original text if provided
  }
}

/**
 * Updates the text content of a value display element to match the value of a slider.
 * @param {HTMLInputElement | null} sliderElement - The slider input element.
 * @param {HTMLElement | null} valueElement - The element to display the value in.
 * @param {string} [unit=''] - An optional unit to append to the value (e.g., 'px', '%').
 */
export function updateSliderValue(
  sliderElement: HTMLInputElement | null,
  valueElement: HTMLElement | null,
  unit: string = ''
): void {
  if (sliderElement && valueElement) {
    valueElement.textContent = sliderElement.value + unit;
  }
}
