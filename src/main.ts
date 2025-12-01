// src/main.ts - Refactored with explicit initialization orchestration
import './js/shapes'; // Ensure shape registry is populated first!
import { initTheme } from './js/theme';
import { initTextOverlay } from './js/text-overlay';
import { initBadge } from './js/badge';
import { populateEffectGrids } from './js/dom';
import { initShadowToggle, debugShadowControls } from './js/shadow';
import { initializeApp } from './js/listeners';
import { logger } from './js/logger';
import './js/harmony.ts'; // Import for side effects if needed, or better, make it explicit
import './js/gemini-api.ts'; // Import for side effects if needed
import './styles/style.shortcuts.css'; // Import keyboard shortcuts styles

/**
 * Application initialization orchestrator with explicit ordering and error handling
 */
class AppInitializer {
  private initSteps: Array<{
    name: string;
    fn: () => void | Promise<void>;
    required: boolean;
  }> = [];

  constructor() {
    this.registerInitSteps();
  }

  private registerInitSteps(): void {
    // Register initialization steps in dependency order
    this.addStep('Theme System', initTheme, true);
    this.addStep('Effect Grids', populateEffectGrids, false);
    this.addStep('Text Overlay', initTextOverlay, false);
    this.addStep('Badge System', initBadge, false);
    this.addStep('Shadow Controls', () => {
      initShadowToggle();
      debugShadowControls();
    }, false);
    this.addStep('Main Application', initializeApp, true);
  }

  private addStep(
    name: string,
    fn: () => void | Promise<void>,
    required: boolean = false
  ): void {
    this.initSteps.push({ name, fn, required });
  }

  async initialize(): Promise<void> {
    logger.log('🚀 Starting application initialization...');

    for (const step of this.initSteps) {
      try {
        logger.log(`⏳ Initializing: ${step.name}`);
        await step.fn();
        logger.log(`✅ ${step.name} initialized successfully`);
      } catch (error) {
        const errorMsg = `Failed to initialize ${step.name}`;
        logger.error(errorMsg, error);

        if (step.required) {
          throw new Error(`${errorMsg}: ${error}`);
        } else {
          logger.log(`⚠️ Skipping non-critical initialization: ${step.name}`);
        }
      }
    }

    logger.log('✅ Application initialization complete');
  }
}

// Single entry point with proper error handling
document.addEventListener('DOMContentLoaded', async () => {
  try {
    const initializer = new AppInitializer();
    await initializer.initialize();
  } catch (error) {
    logger.error('❌ Critical initialization failure', error);
    alert('Failed to initialize application. Please refresh the page.');
  }
});
