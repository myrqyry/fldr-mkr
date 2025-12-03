
import { stateManager } from '../state/state-manager';
import { canvasManager } from './canvas-manager';
import {
  drawShadowLayer,
  drawBackPanel,
  drawFrontPanel,
  drawBorder,
  drawImageLayer,
  drawTextOverlay,
  drawBadge,
  drawBorderLayer
} from './drawing-core';
import { showCanvas } from './drawing-utils';

class DrawingOptimizer {
  private pendingDraw: number | null = null;
  private lastDrawTime: number = 0;
  private minDrawInterval: number = 16; // ~60fps
  private dirtyRegions: Set<string> = new Set();

  /**
   * Request a draw with automatic batching
   */
  public requestDraw(region?: string): void {
    if (region) {
      this.dirtyRegions.add(region);
    }

    if (this.pendingDraw !== null) {
      return; // Draw already scheduled
    }

    const now = performance.now();
    const timeSinceLastDraw = now - this.lastDrawTime;

    if (timeSinceLastDraw >= this.minDrawInterval) {
      // Draw immediately if enough time has passed
      this.executeDraw();
    } else {
      // Schedule draw for later
      const delay = this.minDrawInterval - timeSinceLastDraw;
      this.pendingDraw = window.setTimeout(() => {
        this.executeDraw();
      }, delay);
    }
  }

  private async executeDraw(): Promise<void> {
    this.pendingDraw = null;
    this.lastDrawTime = performance.now();

    const regions = Array.from(this.dirtyRegions);
    this.dirtyRegions.clear();

    // Ensure canvas is initialized
    await canvasManager.initialize();

    // Perform optimized draw
    performOptimizedDraw(regions);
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

/**
 * Optimized draw function with region tracking
 */
function performOptimizedDraw(dirtyRegions: string[]): void {
  let canvas: HTMLCanvasElement;
  let ctx: CanvasRenderingContext2D;

  try {
    canvas = canvasManager.getCanvas();
    ctx = canvasManager.getContext();
  } catch (e) {
    console.error('Canvas not initialized, skipping draw');
    return;
  }

  const state = stateManager.getState();

  // Use OffscreenCanvas for better performance if available
  // Note: For now, sticking to direct drawing for simplicity in migration,
  // but if needed we can re-enable offscreen buffering logic.
  // Actually, let's keep it but use getDrawingContext logic
  const drawCtx = getDrawingContext(canvas);

  // Only redraw affected regions if possible
  if (dirtyRegions.length > 0 && canUsePartialDraw(dirtyRegions)) {
    drawPartialIcon(drawCtx, state, dirtyRegions);
  } else {
    drawFullIcon(drawCtx, state);
  }

  // Copy offscreen canvas to visible canvas if used
  if (drawCtx !== ctx) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    // @ts-ignore
    ctx.drawImage(drawCtx.canvas, 0, 0);
  }

  showCanvas();

  // Update download link and manage loading state
  updateDownloadLink(canvas, state);

  hideDownloadSpinner();
}

function hideDownloadSpinner() {
  const downloadButton = document.getElementById('downloadButton') as HTMLButtonElement | null;
  const downloadButtonText = document.getElementById('downloadButtonText') as HTMLElement | null;
  const downloadSpinner = document.getElementById('downloadSpinner') as HTMLElement | null;
  if (downloadButton) downloadButton.disabled = false;
  if (downloadButtonText) downloadButtonText.style.opacity = '1';
  if (downloadSpinner) downloadSpinner.classList.remove('active');
}

function updateDownloadLink(canvas: HTMLCanvasElement, state: any) {
    const downloadLink = document.getElementById('downloadLink') as HTMLAnchorElement;
    if (downloadLink) {
        const dataURL = canvas.toDataURL('image/png');
        downloadLink.href = dataURL;
        downloadLink.download = `${state.settings.currentShapeId}-icon.png`;
    }
}

function getDrawingContext(canvas: HTMLCanvasElement): CanvasRenderingContext2D {
  // Use OffscreenCanvas for better performance when available
  if (typeof OffscreenCanvas !== 'undefined') {
    const offscreen = new OffscreenCanvas(canvas.width, canvas.height);
    return offscreen.getContext('2d') as CanvasRenderingContext2D;
  }
  return canvas.getContext('2d')!;
}

function canUsePartialDraw(regions: string[]): boolean {
  // Determine if partial drawing is beneficial
  return regions.length <= 3 && !regions.includes('full');
}

function drawPartialIcon(
  ctx: CanvasRenderingContext2D,
  state: any,
  regions: string[]
): void {
  // Save current state
  ctx.save();

  regions.forEach(region => {
    switch (region) {
      case 'shadow':
        drawShadowLayer(ctx, state);
        break;
      case 'border':
        drawBorderLayer(ctx, state);
        break;
      case 'image':
        drawImageLayer(ctx, state);
        break;
      // Add more regions as needed
    }
  });

  ctx.restore();
}

function drawFullIcon(ctx: CanvasRenderingContext2D, state: any): void {
  // Full icon drawing logic (existing implementation)
  ctx.clearRect(0, 0, ctx.canvas.width, ctx.canvas.height);

  if (state.settings.dropShadowEnabled) {
    drawShadowLayer(ctx, state);
  }
  drawBackPanel(ctx, state);
  drawFrontPanel(ctx, state);
  drawBorder(ctx, state);
  if (state.loadedImage) {
    drawImageLayer(ctx, state);
  }
  if (state.settings.textOverlayEnabled) {
    drawTextOverlay(ctx, state);
  }
  if (state.settings.badgeEnabled) {
    drawBadge(ctx, state);
  }
}
