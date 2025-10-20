// --- Utility functions ---
import { messageArea } from './dom-elements.ts';
import { SETTINGS_KEY, settings } from './state.ts';

/**
 * A type representing the different kinds of messages that can be displayed.
 */
export type MessageType = 'default' | 'success' | 'error' | 'warning' | 'info';

/**
 * Displays a message in the message area for a short duration.
 * The message will be automatically cleared after 5 seconds.
 *
 * @param msg - The text content of the message to display.
 * @param [type='default'] - The type of the message, which determines its visual style (e.g., 'error' for red text).
 */
export function setMessage(msg: string, type: MessageType = 'default'): void {
  if (!messageArea) return;
  messageArea.textContent = msg;
  messageArea.className = `text-sm h-4 mt-3 message-${type}`;
  setTimeout(() => {
    if (messageArea.textContent === msg) {
      messageArea.textContent = '';
      messageArea.className = 'text-sm h-4 mt-3 message-default';
    }
  }, 5000);
}

/**
 * Serializes the current application settings and saves them to the browser's localStorage.
 * This allows settings to persist across sessions. If saving fails, an error is logged
 * and a message is shown to the user.
 */
export function saveSettings(): void {
  try {
    localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
  } catch (e) {
    console.error('Error saving settings:', e);
    setMessage('⚠️ Error saving settings. Check console.', 'error');
  }
}

/**
 * Loads the application settings from localStorage and merges them into the current settings object.
 * This function performs a deep merge to ensure that new default settings are not overwritten
 * by outdated saved settings. If loading fails, an error is logged and the application
 * proceeds with the default settings.
 */
export function loadSettings(): void {
  try {
    const saved = localStorage.getItem(SETTINGS_KEY);
    if (saved) {
      const loadedSettings = JSON.parse(saved);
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
    }
  } catch (e) {
    console.error('Error loading settings:', e);
    setMessage('⚠️ Error loading settings. Check console.', 'error');
  }
}

/**
 * Converts a hexadecimal color string into an RGBA color string.
 * It handles both 3-digit (e.g., '#F0C') and 6-digit (e.g., '#FF00CC') hex formats.
 *
 * @param hex - The hexadecimal color string (e.g., '#RRGGBB' or '#RGB').
 * @param [alpha=1] - The alpha transparency value, from 0 (fully transparent) to 1 (fully opaque).
 * @returns The resulting RGBA color string (e.g., 'rgba(255, 0, 204, 1)'). Returns black with the given alpha if the hex is invalid.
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
 * Generates a random 6-digit hexadecimal color code.
 *
 * @returns A random color string in the format '#RRGGBB'.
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
 * Creates a debounced version of a function that delays its execution until a certain time
 * has passed without it being called. This is useful for performance-intensive events like
 * resizing or scrolling.
 *
 * @template T - A generic type that extends a function with any number of arguments.
 * @param func - The function to be debounced.
 * @param delay - The debounce delay in milliseconds.
 * @returns A new function that will execute the original function only after the delay.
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
 * Asynchronously copies the provided text to the user's clipboard using the
 * modern Clipboard API. It also displays a success or failure message to the user.
 *
 * @param text - The string of text to be copied.
 * @returns A promise that resolves if the copy is successful and rejects if it fails.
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
 * Manages the loading state of a button element. It shows a spinner, hides the button text,
 * and disables the button when loading, and reverts these changes when not loading.
 *
 * @param button - The button element to manage.
 * @param buttonTextElement - The element within the button that contains the text.
 * @param spinnerElement - The spinner element to show or hide.
 * @param isLoading - A boolean indicating whether the button should be in a loading state.
 * @param [originalText=''] - The original text to restore to the buttonTextElement when loading is complete.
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
    if (originalText) buttonTextElement.textContent = originalText;
  }
}

/**
 * Binds a slider's value to a text element, so that the text element always
 * displays the current value of the slider, optionally with a unit.
 *
 * @param sliderElement - The slider input element.
 * @param valueElement - The text element that will display the slider's value.
 * @param [unit=''] - An optional unit string (e.g., 'px', '%') to append to the displayed value.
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
