import { logger } from '../logger';
import { MAX_COLLAPSIBLE_ATTEMPTS, ATTEMPT_DELAY } from '../constants';
import { animateExpandCollapse } from './animations';

/**
 * Initializes all collapsible menu sections on the page.
 */
export function initCollapsibleMenus() {
  logger.log('🔧 Initializing collapsible menus...');
  let attempts = 0;
  const maxAttempts = MAX_COLLAPSIBLE_ATTEMPTS;
  function attemptInit() {
    attempts++;
    const collapsibles = document.querySelectorAll('.collapsible');
    if (collapsibles.length === 0) {
      if (attempts < maxAttempts) {
        setTimeout(attemptInit, ATTEMPT_DELAY);
        return;
      } else {
        logger.error('❌ Failed to find collapsible elements after all attempts!');
        return;
      }
    }
    collapsibles.forEach((coll, index) => {
      // Set ARIA attributes for accessibility
      coll.setAttribute('role', 'button');
      coll.setAttribute('tabindex', '0');
      coll.setAttribute('aria-expanded', 'false');
      const content = coll.nextElementSibling as HTMLElement;
      if (content) {
        // Initialize content element styles if not already done
        if (!(content as any)._collapsibleInit) {
          content.setAttribute('aria-hidden', 'true');
          // Remove inline styles and use CSS classes instead
          content.style.overflow = 'hidden';
          content.style.display = 'none';
          content.style.height = '0';
          content.style.opacity = '0';
          (content as any)._collapsibleInit = true;
        }

        coll.addEventListener('click', function (this: HTMLElement, e: Event) {
          if ((e.target as HTMLElement)?.closest('.ripple')) return; // Don't trigger on ripple
          this.classList.toggle('active');
          const isActive = this.classList.contains('active');
          this.setAttribute('aria-expanded', String(isActive));
          content.setAttribute('aria-hidden', String(!isActive));
          logger.log('Collapsible click:', { isActive, index, contentClass: content.className });
          animateExpandCollapse(content, isActive);
        });

        // Keyboard accessibility
        coll.addEventListener('keydown', function (this: HTMLElement, e: Event) {
          const keyEvent = e as KeyboardEvent;
          if (keyEvent.key === 'Enter' || keyEvent.key === ' ' || keyEvent.key === 'Spacebar') {
            e.preventDefault();
            this.click();
          }
        });
      }
    });
    // Optionally open the first panel by default for demo
    if (collapsibles.length > 0) {
      const first = collapsibles[0];
      const content = first.nextElementSibling as HTMLElement;
      first.classList.add('active');
      first.setAttribute('aria-expanded', 'true');
      if (content) {
        content.setAttribute('aria-hidden', 'false');
        content.style.display = 'block';
        content.style.height = 'auto';
        content.style.opacity = '1';
        content.classList.add('expanded');
      }
    }
    logger.log('✅ Collapsible menu initialization complete!');
  }
  attemptInit();
}
