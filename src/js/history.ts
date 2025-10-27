import { settings } from './state';
import { updateControlsFromState } from './dom';
import { setMessage } from './utils.ts';
import { drawIcon } from './drawing';
import { renderGradientStopsUI } from './gradients';
import { renderShadowControls } from './shadow';
import { logger } from './logger';
import { MAX_HISTORY_SIZE } from './constants';

let settingsHistory: string[] = [];
let currentHistoryIndex = -1;

/**
 * Saves the current application state to the history stack for undo/redo functionality.
 */
export function saveToHistory() {
  const currentState = JSON.stringify(settings);
  // Remove any history after current index (for when we undo then make new changes)
  settingsHistory = settingsHistory.slice(0, currentHistoryIndex + 1);
  // Add new state
  settingsHistory.push(currentState);
  currentHistoryIndex++;
  // Limit history size
  if (settingsHistory.length > MAX_HISTORY_SIZE) {
    settingsHistory.shift();
    currentHistoryIndex--;
  }
  logger.log(`📝 Saved state to history (index: ${currentHistoryIndex})`);
}

/**
 * Reverts the application state to the previous state in the history stack.
 */
export function undo() {
  if (currentHistoryIndex > 0) {
    currentHistoryIndex--;
    const previousState = JSON.parse(settingsHistory[currentHistoryIndex]);
    Object.assign(settings, previousState);
    updateControlsFromState();
    ['front', 'back', 'border'].forEach(renderGradientStopsUI);
    renderShadowControls();
    drawIcon();
    setMessage('↶ Undid last change', 'info');
    logger.log(`↶ Undid to history index: ${currentHistoryIndex}`);
  } else {
    setMessage('❌ Nothing to undo', 'warning');
  }
}

/**
 * Advances the application state to the next state in the history stack (re-applies an undone change).
 */
export function redo() {
  if (currentHistoryIndex < settingsHistory.length - 1) {
    currentHistoryIndex++;
    const nextState = JSON.parse(settingsHistory[currentHistoryIndex]);
    Object.assign(settings, nextState);
    updateControlsFromState();
    ['front', 'back', 'border'].forEach(renderGradientStopsUI);
    renderShadowControls();
    drawIcon();
    setMessage('↷ Redid last change', 'info');
    logger.log(`↷ Redid to history index: ${currentHistoryIndex}`);
  } else {
    setMessage('❌ Nothing to redo', 'warning');
  }
}

// Initialize history with the default state
saveToHistory();
