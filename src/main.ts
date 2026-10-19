// src/main.ts - Refactored with explicit initialization orchestration
import './features/shapes/shapes'; // Ensure shape registry is populated first!
import { initTheme } from './features/theme/theme';
import { initSettingsChrome } from './ui/components/settings-chrome';
import { initTextOverlay } from './features/text-overlay/text-overlay';
import { initBadge } from './features/badges/badge';
import { populateEffectGrids } from './ui/dom/dom-utils';
import { initShadowToggle, debugShadowControls } from './features/shadows/shadow';
import { initRangeProgress } from './ui/components/range-progress';
import { initializeApp } from './core/events/listeners';
import { logger } from './core/error-handling/logger';
import './styles/style.font-picker.css';
import './styles/style.settings-navigation.css';
import './styles/style.settings-density.css';
import './styles/style.settings-chrome.css';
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
    this.addStep('Settings Chrome', initSettingsChrome, true);
    this.addStep('Effect Grids', populateEffectGrids, false);
    this.addStep('Text Overlay', initTextOverlay, false);
    this.addStep('Badge System', initBadge, false);
    this.addStep('Shadow Controls', () => {
      initShadowToggle();
      debugShadowControls();
    }, false);
    this.addStep('Main Application', initializeApp, true);
    this.addStep('Range Styling', initRangeProgress, false);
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
