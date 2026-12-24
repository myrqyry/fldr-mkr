import { stateManager } from '../../core/state/state-manager';
import { drawIcon } from '../../core/canvas/drawing';
import { updateControlsFromState } from '../../ui/dom/dom-utils';
import { renderGradientStopsUI } from '../gradients/gradient-manager';
import { renderShadowControls } from '../shadows/shadow';
import { setMessage } from '../../shared/utils';

/**
 * Thin UI adapter over StateManager's unified history stack.
 * StateManager owns snapshots and indices; this class only refreshes controls
 * and the Undo/Redo buttons.
 */
class HistoryManager {
  private unsubscribe: (() => void) | null = null;
  private initialized = false;

  initialize(): void {
    if (this.initialized) return;
    this.initialized = true;
    this.unsubscribe = stateManager.subscribe(() => this.updateUIState());
    this.updateUIState();
  }

  dispose(): void {
    if (this.unsubscribe) {
      this.unsubscribe();
      this.unsubscribe = null;
    }
    this.initialized = false;
  }

  undo(): void {
    if (!this.canUndo()) {
      setMessage('❌ Nothing to undo', 'warning');
      this.updateUIState();
      return;
    }

    if (stateManager.undo()) {
      this.refreshUI();
      setMessage('↶ Undid last change', 'info');
    }
    this.updateUIState();
  }

  redo(): void {
    if (!this.canRedo()) {
      setMessage('❌ Nothing to redo', 'warning');
      this.updateUIState();
      return;
    }

    if (stateManager.redo()) {
      this.refreshUI();
      setMessage('↷ Redid last change', 'info');
    }
    this.updateUIState();
  }

  private refreshUI(): void {
    updateControlsFromState();
    ['front', 'back', 'border'].forEach((type) => renderGradientStopsUI(type));
    renderShadowControls();
    drawIcon();
  }

  canUndo(): boolean {
    return stateManager.canUndo();
  }

  canRedo(): boolean {
    return stateManager.canRedo();
  }

  clear(): void {
    this.updateUIState();
  }

  private updateUIState(): void {
    const undoBtn = (document.getElementById('undoButton') ??
      document.getElementById('undoBtn')) as HTMLButtonElement | null;
    const redoBtn = (document.getElementById('redoButton') ??
      document.getElementById('redoBtn')) as HTMLButtonElement | null;

    const canUndo = this.canUndo();
    const canRedo = this.canRedo();

    if (undoBtn) {
      undoBtn.disabled = !canUndo;
      undoBtn.setAttribute('aria-disabled', String(!canUndo));
      undoBtn.classList.toggle('opacity-50', !canUndo);
      undoBtn.classList.toggle('cursor-not-allowed', !canUndo);
      undoBtn.title = canUndo ? 'Undo (Ctrl+Z)' : 'Nothing to undo';
    }

    if (redoBtn) {
      redoBtn.disabled = !canRedo;
      redoBtn.setAttribute('aria-disabled', String(!canRedo));
      redoBtn.classList.toggle('opacity-50', !canRedo);
      redoBtn.classList.toggle('cursor-not-allowed', !canRedo);
      redoBtn.title = canRedo ? 'Redo (Ctrl+Y / Ctrl+Shift+Z)' : 'Nothing to redo';
    }
  }
}

export const historyManager = new HistoryManager();
