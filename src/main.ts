/**
 * @file This is the main entry point for the application.
 * @module main
 * @description It imports and initializes all the necessary modules to run the folder icon generator.
 * This file orchestrates the setup of UI themes, event listeners, and various feature modules
 * like text overlays, badges, and AI integrations.
 */

// Import core modules for side effects (e.g., setting up global state and event listeners)
import './js/utils.ts';
import './js/dom-elements.ts';
import './js/state.ts';
import './js/drawing.ts';
import './js/presets.ts';
import './js/gradients.ts';
import './js/shadow.ts';
import './js/events.ts'; // This is a major module that attaches most event listeners

// Import specific initialization functions
import { initTheme } from './js/theme.ts';
import { initTextOverlay } from './js/text-overlay.ts';
import { initBadge } from './js/badge.ts';

// Import optional feature modules for side effects
import './js/harmony.ts';
import './js/gemini-api.ts';

/**
 * Initializes the application's UI theme.
 * This sets up the theme selector and applies the last used or default theme.
 */
initTheme();

/**
 * Initializes the controls and logic for the text overlay feature.
 */
initTextOverlay();

/**
 * Initializes the controls and logic for the badge overlay feature.
 */
initBadge();
