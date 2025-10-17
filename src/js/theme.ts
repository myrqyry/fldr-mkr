// Theme Management System
const THEME_STORAGE_KEY = 'folder-icon-generator-theme';

/**
 * Initializes the theme system.
 * It loads the saved theme from local storage, applies it, and sets up the theme selector dropdown.
 */
export function initTheme(): void {
  const savedTheme = localStorage.getItem(THEME_STORAGE_KEY) || 'catppuccin-mocha';
  applyTheme(savedTheme);

  // Set up theme selector
  const themeSelector = document.getElementById('themeSelector') as HTMLSelectElement;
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
function applyTheme(theme: string): void {
  document.body.setAttribute('data-theme', theme);
  
  // Add smooth transition for theme change
  document.body.style.transition = 'background-color 0.3s ease, color 0.3s ease';
  
  // Show success message
  const themeNames: Record<string, string> = {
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
  
  // Optional: show a message when theme changes (can be commented out if not using message system)
  try {
    const { setMessage } = require('./utils.js');
    setMessage(`🎨 Theme changed to ${themeNames[theme] || theme}`, 'success');
  } catch (e) {
    // Message system not available, silently continue
    console.log(`Theme changed to ${themeNames[theme] || theme}`);
  }
}

/**
 * Gets the currently applied theme from the document body's 'data-theme' attribute.
 * @returns {string} The name of the current theme.
 */
export function getCurrentTheme(): string {
  return document.body.getAttribute('data-theme') || 'catppuccin-mocha';
}
