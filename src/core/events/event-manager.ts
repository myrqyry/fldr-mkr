// src/core/events/event-manager.ts - Centralized event management system
import { logger } from '../error-handling/logger';

// Simple debounce function implementation
function debounce(func: Function, wait: number) {
  let timeout: number | null = null;
  return function(this: any, ...args: any[]) {
    const context = this;
    const later = () => {
      timeout = null;
      func.apply(context, args);
    };
    if (timeout !== null) {
      clearTimeout(timeout);
    }
    timeout = window.setTimeout(later, wait);
  };
}

export class EventManager {
  private listeners: Array<{
    element: EventTarget;
    event: string;
    handler: EventListener;
    options?: AddEventListenerOptions;
  }> = [];

  /**
   * Register an event listener with automatic cleanup tracking
   */
  public on(
    element: EventTarget | string,
    event: string,
    handler: EventListener,
    options?: AddEventListenerOptions
  ): void {
    const target = typeof element === 'string'
      ? document.getElementById(element)
      : element;

    if (!target) {
      logger.warn(`Element not found for event binding: ${element}`);
      return;
    }

    target.addEventListener(event, handler, options);
    this.listeners.push({ element: target, event, handler, options });
  }

  /**
   * Register a debounced event listener
   */
  public onDebounced(
    element: EventTarget | string,
    event: string,
    handler: EventListener,
    delay: number = 150,
    options?: AddEventListenerOptions
  ): void {
    const debouncedHandler = debounce(handler as any, delay);
    this.on(element, event, debouncedHandler as EventListener, options);
  }

  /**
   * Remove all registered event listeners
   */
  public dispose(): void {
    logger.log(`🧹 Cleaning up ${this.listeners.length} event listeners`);

    this.listeners.forEach(({ element, event, handler, options }) => {
      element.removeEventListener(event, handler, options);
    });

    this.listeners = [];
  }

  /**
   * Get count of active listeners (for debugging)
   */
  public getListenerCount(): number {
    return this.listeners.length;
  }
}

// Global event manager instance
export const eventManager = new EventManager();

// Cleanup on page unload
window.addEventListener('beforeunload', () => {
  eventManager.dispose();
});
