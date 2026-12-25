
export class CanvasManager {
  private canvas: HTMLCanvasElement | null = null;
  private context: CanvasRenderingContext2D | null = null;
  private initialized: boolean = false;
  private initializationPromise: Promise<void> | null = null;

  async initialize(): Promise<void> {
    if (this.initialized) return;

    if (this.initializationPromise) {
      return this.initializationPromise;
    }

    this.initializationPromise = new Promise(async (resolve) => {
      // Wait for DOM if not ready
      if (document.readyState === 'loading') {
        await new Promise(r => {
          document.addEventListener('DOMContentLoaded', r, { once: true });
        });
      }

      this.canvas = document.getElementById('outputCanvas') as HTMLCanvasElement;
      if (!this.canvas) {
        console.error('Canvas element #outputCanvas not found in DOM');
        // Do not reject, as we might be in a test environment or headless
        resolve();
        return;
      }

      this.context = this.canvas.getContext('2d', {
        willReadFrequently: false,  // Performance hint
        alpha: true
      });

      if (!this.context) {
        console.error('Failed to get 2D rendering context from canvas');
        resolve();
        return;
      }

      this.initialized = true;
      resolve();
    });

    return this.initializationPromise;
  }

  getCanvas(): HTMLCanvasElement {
    if (!this.canvas) {
        // Try to get it synchronously if it exists now
        const canvas = document.getElementById('outputCanvas') as HTMLCanvasElement;
        if (canvas) {
            this.canvas = canvas;
            this.context = canvas.getContext('2d', { willReadFrequently: false, alpha: true });
            this.initialized = true;
            return this.canvas;
        }
        throw new Error('Canvas not initialized. Call initialize() first.');
    }
    return this.canvas;
  }

  getContext(): CanvasRenderingContext2D {
    if (!this.context) {
         // Try to get it synchronously if it exists now
        const canvas = document.getElementById('outputCanvas') as HTMLCanvasElement;
        if (canvas) {
            this.canvas = canvas;
            const context = canvas.getContext('2d', { willReadFrequently: false, alpha: true });
            if (context) {
                this.context = context;
                this.initialized = true;
                return context;
            }
        }
        throw new Error('Canvas context not initialized. Call initialize() first.');
    }
    return this.context;
  }

  isInitialized(): boolean {
    return this.initialized;
  }
}

export const canvasManager = new CanvasManager();
