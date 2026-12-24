import { stateManager } from '../state/state-manager';
import { canvasManager } from './canvas-manager';
import { renderIcon } from './drawing-core';
import { showCanvas } from './drawing-utils';

class DrawingOptimizer {
  private pendingDraw: number | null = null;
  private lastDrawTime = 0;
  private minDrawInterval = 16; // ~60fps

  /**
   * Request a draw with automatic batching
   */
  public requestDraw(_region?: string): void {
    if (this.pendingDraw !== null) {
      return; // Draw already scheduled
    }

    const now = performance.now();
    const timeSinceLastDraw = now - this.lastDrawTime;

    if (timeSinceLastDraw >= this.minDrawInterval) {
      void this.executeDraw();
    } else {
      const delay = this.minDrawInterval - timeSinceLastDraw;
      this.pendingDraw = window.setTimeout(() => {
        void this.executeDraw();
      }, delay);
    }
  }

  private async executeDraw(): Promise<void> {
    this.pendingDraw = null;
    this.lastDrawTime = performance.now();

    await canvasManager.initialize();

    let canvas: HTMLCanvasElement;
    let ctx: CanvasRenderingContext2D;

    try {
      canvas = canvasManager.getCanvas();
      ctx = canvasManager.getContext();
    } catch {
      console.error('Canvas not initialized, skipping draw');
      return;
    }

    const state = stateManager.getState();
    renderIcon(ctx, canvas.width, canvas.height, state, { clear: true, dpr: 1 });

    showCanvas();
    hideDownloadSpinner();
  }

  /**
   * Cancel pending draw
   */
  public cancelPendingDraw(): void {
    if (this.pendingDraw !== null) {
      clearTimeout(this.pendingDraw);
      this.pendingDraw = null;
    }
  }
}

export const drawingOptimizer = new DrawingOptimizer();

function hideDownloadSpinner() {
  const downloadButton = document.getElementById('downloadButton') as HTMLButtonElement | null;
  const downloadButtonText = document.getElementById('downloadButtonText') as HTMLElement | null;
  const downloadSpinner = document.getElementById('downloadSpinner') as HTMLElement | null;
  if (downloadButton) downloadButton.disabled = false;
  if (downloadButtonText) downloadButtonText.style.opacity = '1';
  if (downloadSpinner) downloadSpinner.classList.remove('active');
}
