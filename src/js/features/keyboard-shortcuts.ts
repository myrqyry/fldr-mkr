import { saveCurrentAsPreset, loadPreset } from '../presets';
import { downloadButton } from '../dom-elements';
import { undo, redo } from '../history';

/**
 * Sets up keyboard shortcuts for common actions like save, download, randomize, reset, copy/paste.
 * Also supports number keys for quick preset loading.
 */
export function setupKeyboardShortcuts() {
  document.addEventListener('keydown', (e) => {
    // Only trigger if not typing in an input
    const target = e.target as HTMLElement;
    if (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA') return;

    if (e.ctrlKey || e.metaKey) {
      switch (e.key) {
        case 's':
          e.preventDefault();
          saveCurrentAsPreset();
          break;
        case 'd':
          e.preventDefault();
          // Enhanced export would need to be implemented
          if (downloadButton && !downloadButton.disabled) {
            downloadButton.click();
          }
          break;
        case 'r':
          e.preventDefault();
          // Trigger randomize colors
          const randomizeBtn = document.getElementById('randomizeColorsBtn');
          if (randomizeBtn) randomizeBtn.click();
          break;
        case 'z':
          if (e.shiftKey) {
            e.preventDefault();
            redo();
          } else {
            e.preventDefault();
            undo();
          }
          break;
        case 'y':
          e.preventDefault();
          redo();
          break;
        case 'c':
          e.preventDefault();
          // Trigger copy settings
          const copyBtn = document.getElementById('copySettingsBtn');
          if (copyBtn) copyBtn.click();
          break;
        case 'v':
          e.preventDefault();
          // Trigger paste settings
          const pasteBtn = document.getElementById('pasteSettingsBtn');
          if (pasteBtn) pasteBtn.click();
          break;
      }
    }

    // Number keys for quick presets
    if (e.key >= '1' && e.key <= '9') {
      const presetIndex = parseInt(e.key) - 1;
      const presetSelect = document.getElementById('presetSelect') as HTMLSelectElement;
      if (presetSelect && presetSelect.options[presetIndex + 1]) {
        // +1 to skip the first "Select preset" option
        presetSelect.selectedIndex = presetIndex + 1;
        loadPreset(presetSelect.value);
      }
    }
  });
}
