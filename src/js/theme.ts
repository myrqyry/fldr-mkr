/**
 * @file Manages the theme (stylesheet) for the application.
 * @module theme
 * @description This module handles initializing, applying, and retrieving the UI theme.
 * It persists the selected theme in localStorage.
 */

import { themeSelector } from './dom-elements.ts';
import { setMessage } from './utils.ts';

/**
 * The key used to store the selected theme in the browser's localStorage.
 * @type {string}
 */
const THEME_STORAGE_KEY = 'folder-icon-generator-theme';

/**
 * Initializes the theme system.
 * This function should be called once when the application starts. It performs the following actions:
 * 1. Reads the saved theme from localStorage, defaulting to 'catppuccin-mocha'.
 * 2. Applies the loaded theme to the document.
 * 3. Populates the theme selector dropdown with the current theme.
 * 4. Adds an event listener to the theme selector to apply and save the theme when it changes.
 * @returns {void}
 */
export function initTheme(): void {
  const savedTheme = localStorage.getItem(THEME_STORAGE_KEY) || 'catppuccin-mocha';
  applyTheme(savedTheme);

  if (themeSelector) {
    themeSelector.value = savedTheme;
    themeSelector.addEventListener('change', (e) => {
      const newTheme = (e.target as HTMLSelectElement).value;
      applyTheme(newTheme);
      localStorage.setItem(THEME_STORAGE_KEY, newTheme);
    });
  }
}

/**
 * Applies a specified theme to the entire document.
 * It sets the `data-theme` attribute on the `<body>` element, which is used by the CSS
 * to apply the correct theme styles. It also provides a smooth transition effect.
 *
 * @private
 * @param {string} theme - The name of the theme to apply (e.g., 'catppuccin-mocha').
 * @returns {void}
 */
function applyTheme(theme: string): void {
  document.body.setAttribute('data-theme', theme);
  document.body.style.transition = 'background-color 0.3s ease, color 0.3s ease';

  const themeNames: Record<string, string> = {
    'catppuccin-mocha': 'Catppuccin Mocha',
    'catppuccin-latte': 'Catppuccin Latte',
    'catppuccin-frappe': 'Catppuccin Frappé',
    'catppuccin-macchiato': 'Catppuccin Macchiato',
    nord: 'Nord',
    dracula: 'Dracula',
    'gruvbox-dark': 'Gruvbox Dark',
    'gruvbox-light': 'Gruvbox Light',
    'tokyo-night': 'Tokyo Night',
    'one-dark': 'One Dark',
    'solarized-dark': 'Solarized Dark',
    'solarized-light': 'Solarized Light',
    'ayu-dark': 'Ayu Dark',
    'ayu-mirage': 'Ayu Mirage',
    'rose-pine': 'Rosé Pine',
    everforest: 'Everforest',
  };

  setMessage(`🎨 Theme changed to ${themeNames[theme] || theme}`, 'success');
}

/**
 * Retrieves the name of the currently active theme.
 * It reads the `data-theme` attribute from the `<body>` element.
 *
 * @returns {string} The name of the current theme, or 'catppuccin-mocha' as a default.
 */
export function getCurrentTheme(): string {
  return document.body.getAttribute('data-theme') || 'catppuccin-mocha';
}
