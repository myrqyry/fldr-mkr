import { createRipple } from './animations';

/**
 * Sets up the Material Design-style ripple effect for all designated buttons.
 */
export function setupMaterialRipple() {
  // All interactive buttons
  const selectors = [
    '.action-button',
    '.preset-button',
    '.accent-button',
    '.collapsible',
    'button:not([disabled]):not(.no-ripple)',
  ];
  const buttons = document.querySelectorAll(selectors.join(','));
  buttons.forEach((btn) => {
    // Prevent duplicate listeners
    const element = btn as HTMLElement & { _rippleBound?: boolean };
    if (!element._rippleBound) {
      btn.addEventListener('pointerdown', createRipple as EventListener);
      element._rippleBound = true;
    }
  });
}
