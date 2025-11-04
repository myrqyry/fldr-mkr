// Main entry point for the application
import './js/utils.ts';
import './js/dom-elements.ts';
import './js/state.ts';
import './js/drawing.ts';
import './js/presets.ts';
import './js/gradients.ts';
import './js/shadow.ts';
import { initializeApp } from './js/listeners.ts';
import { initTheme } from './js/theme.ts';
import { initTextOverlay } from './js/text-overlay.ts';
import { initBadge } from './js/badge.ts';
import { populateEffectGrids } from './js/dom.ts';

// Import harmony and gemini modules if they exist
import './js/harmony.ts';
import './js/gemini-api.ts';
// Initialize theme system
initTheme();

// Initialize text overlay system
initTextOverlay();

// Initialize badge system
initBadge();

// Populate creative effect grids
populateEffectGrids();

import { initShadowToggle, debugShadowControls } from './js/shadow.ts';

// Initialize the application once the DOM is fully loaded
document.addEventListener('DOMContentLoaded', () => {
    initShadowToggle();
    initializeApp();
    debugShadowControls();
});
