// Theme Management System
import { themeSelector } from '../../ui/dom/dom-elements';
import { setMessage } from '../../shared/utils';

const THEME_STORAGE_KEY = 'folder-icon-generator-theme';

/**
 * Initializes the theme system.
 * It loads the saved theme from local storage, applies it, and sets up the theme selector dropdown.
 */
export function initTheme(): void {
  const storedTheme = localStorage.getItem(THEME_STORAGE_KEY);
  const savedTheme = !storedTheme || storedTheme === 'workbench' ? 'expressive' : storedTheme;
  if (storedTheme === 'workbench') localStorage.setItem(THEME_STORAGE_KEY, savedTheme);
  applyTheme(savedTheme, false);

  // Set up theme selector from central DOM elements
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
 * Applies a specified theme to the document by setting the 'data-theme' attribute on the body.
 * @param {string} theme - The name of the theme to apply.
 */
function applyTheme(theme: string, notify = true): void {
  document.body.setAttribute('data-theme', theme);
  document.dispatchEvent(new CustomEvent('app-theme-change', { detail: { theme } }));
  
  // Add smooth transition for theme change
  document.body.style.transition = 'background-color 0.3s ease, color 0.3s ease';
  
  if (!notify) return;

  // Show success message
  const themeNames: Record<string, string> = {
    'expressive': 'Expressive',
    'workbench': 'Workbench',
    'catppuccin-mocha': 'Catppuccin Mocha',
    'catppuccin-latte': 'Catppuccin Latte',
    'catppuccin-frappe': 'Catppuccin Frappé',
    'catppuccin-macchiato': 'Catppuccin Macchiato',
    'nord': 'Nord',
    'dracula': 'Dracula',
    'gruvbox-dark': 'Gruvbox Dark',
    'gruvbox-light': 'Gruvbox Light',
    'tokyo-night': 'Tokyo Night',
    'one-dark': 'One Dark',
    'solarized-dark': 'Solarized Dark',
    'solarized-light': 'Solarized Light',
    'ayu-dark': 'Ayu Dark',
    'ayu-mirage': 'Ayu Mirage',
    'rose-pine': 'Rosé Pine',
    'everforest': 'Everforest'
  };
  
  try {
    setMessage(`🎨 Theme changed to ${themeNames[theme] || theme}`, 'success');
  } catch (e) {
    console.log(`Theme changed to ${themeNames[theme] || theme}`);
  }
}

/**
 * Gets the currently applied theme from the document body's 'data-theme' attribute.
 * @returns {string} The name of the current theme.
 */
export function getCurrentTheme(): string {
  return document.body.getAttribute('data-theme') || 'expressive';
}
