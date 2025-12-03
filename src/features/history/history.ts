
import { stateManager, FolderIconSettings } from '../../core/state/state-manager';
import { drawIcon } from '../../core/canvas/drawing';
import { updateControlsFromState } from '../../ui/dom/dom-utils';
import { renderGradientStopsUI } from '../gradients/gradient-manager';
import { renderShadowControls } from '../shadows/shadow';
import { setMessage } from '../../shared/utils';
import { logger } from '../../core/error-handling/logger';
import { MAX_HISTORY_SIZE } from '../../shared/constants';

interface HistoryEntry {
  settings: FolderIconSettings;
  timestamp: number;
  description?: string;
}

class HistoryManager {
  private past: HistoryEntry[] = [];
  private future: HistoryEntry[] = [];
  private maxHistorySize = MAX_HISTORY_SIZE || 50;
  private isUndoRedoing = false;
  private unsubscribe: (() => void) | null = null;

  initialize(): void {
    // Record initial state
    this.recordState(stateManager.getState().settings, 'Initial State');

    // Subscribe to state changes
    this.unsubscribe = stateManager.subscribe((state) => {
      if (!this.isUndoRedoing) {
        this.recordState(state.settings);
      }
    });

    this.updateUIState();
  }

  dispose(): void {
    if (this.unsubscribe) {
      this.unsubscribe();
      this.unsubscribe = null;
    }
  }

  private recordState(settings: FolderIconSettings, description?: string): void {
    // Don't record if identical to last entry
    if (this.past.length > 0) {
      const lastSettings = this.past[this.past.length - 1].settings;
      if (JSON.stringify(lastSettings) === JSON.stringify(settings)) {
        return;
      }
    }

    this.past.push({
      settings: JSON.parse(JSON.stringify(settings)), // Deep clone
      timestamp: Date.now(),
      description
    });

    // Limit history size
    if (this.past.length > this.maxHistorySize) {
      this.past.shift();
    }

    // Clear future when new action is taken
    this.future = [];

    this.updateUIState();
    logger.log(`📝 Recorded history state. Past: ${this.past.length}, Future: ${this.future.length}`);
  }

  undo(): void {
    if (!this.canUndo()) {
      setMessage('❌ Nothing to undo', 'warning');
      return;
    }

    this.isUndoRedoing = true;

    // Save current state to future
    const current = stateManager.getState().settings;
    this.future.push({
      settings: JSON.parse(JSON.stringify(current)),
      timestamp: Date.now()
    });

    // Restore previous state
    const previous = this.past.pop();
    if (previous) {
      // We popped the current state (or equivalent), so we need the one BEFORE it.
      // Wait, standard undo logic:
      // Past: [State A, State B, State C] (Current is C)
      // Undo -> Current becomes B. Future gets C.

      // My implementation of recordState pushes the NEW state.
      // So Past has [Initial, ... , Current].

      // If we are at Current, and we Undo:
      // We want to go to Previous.

      // Let's refine:
      // Past should contain previous states.
      // Current state is in StateManager.

      // When state changes from A to B:
      // push A to past.

      // My logic in `recordState` subscribes to changes.
      // So when it changes to B, it records B.
      // This means Past = [A, B].
      // Undo should take B out (it is current), put in Future.
      // Then take A, set as current.

      // So:
      // 1. Move current (B) to Future.
      // 2. Pop B from Past (it's the one we just recorded or matched).
      // 3. Pop A from Past (the target).
      // 4. Set A as current.
      // 5. Push A back to Past? No.

      // Standard simplified approach:
      // Past contains [State A, State B].
      // Current is State B (reflected in UI).
      // Undo:
      // 1. Pop State B from Past. Push to Future.
      // 2. Peek State A from Past. Apply it.

      // But if Past is empty?
      // We need at least one state in Past to remain.

      if (this.past.length === 0) {
         // Should not happen if we initialize correctly
         this.isUndoRedoing = false;
         return;
      }

      // The last element in `past` is essentially the current state (because we record on change).
      // So to undo, we remove it, put it in future.
      // Then we look at the new last element in `past` and apply it.

      const stateToMoveToFuture = previous; // This is the state we are leaving
      // Actually `previous` is the one we just popped.

      // If we only have 1 state (Initial), we can't undo further.
      if (this.past.length === 0) {
          // We popped the only state. Put it back.
          this.past.push(previous);
          this.future.pop(); // Remove the bad push
          this.isUndoRedoing = false;
          setMessage('❌ Nothing to undo', 'warning');
          return;
      }

      const stateToApply = this.past[this.past.length - 1];

      stateManager.updateSettings(stateToApply.settings);
      this.refreshUI();

      setMessage('↶ Undid last change', 'info');
    }

    this.updateUIState();
    this.isUndoRedoing = false;
  }

  redo(): void {
    if (!this.canRedo()) {
       setMessage('❌ Nothing to redo', 'warning');
       return;
    }

    this.isUndoRedoing = true;

    const next = this.future.pop();
    if (next) {
      // Apply next state
      stateManager.updateSettings(next.settings);

      // Add it back to past
      this.past.push(next);

      this.refreshUI();
      setMessage('↷ Redid last change', 'info');
    }

    this.updateUIState();
    this.isUndoRedoing = false;
  }

  private refreshUI(): void {
     updateControlsFromState();
     ['front', 'back', 'border'].forEach(renderGradientStopsUI);
     renderShadowControls();
     drawIcon();
  }

  canUndo(): boolean {
    // We need at least 2 states to undo (current and previous)
    return this.past.length > 1;
  }

  canRedo(): boolean {
    return this.future.length > 0;
  }

  clear(): void {
    this.past = [];
    this.future = [];
    this.recordState(stateManager.getState().settings, 'Reset');
  }

  private updateUIState(): void {
    const undoBtn = document.getElementById('undoBtn') as HTMLButtonElement;
    const redoBtn = document.getElementById('redoBtn') as HTMLButtonElement;

    if (undoBtn) {
      undoBtn.disabled = !this.canUndo();
      undoBtn.classList.toggle('opacity-50', !this.canUndo());
      undoBtn.classList.toggle('cursor-not-allowed', !this.canUndo());
      // Update title with shortcut
      undoBtn.title = this.canUndo() ? 'Undo (Ctrl+Z)' : 'Nothing to undo';
    }

    if (redoBtn) {
      redoBtn.disabled = !this.canRedo();
      redoBtn.classList.toggle('opacity-50', !this.canRedo());
      redoBtn.classList.toggle('cursor-not-allowed', !this.canRedo());
      redoBtn.title = this.canRedo() ? 'Redo (Ctrl+Y)' : 'Nothing to redo';
    }
  }
}

export const historyManager = new HistoryManager();
