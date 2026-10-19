import { logger } from '../../core/error-handling/logger';
import { MAX_COLLAPSIBLE_ATTEMPTS, ATTEMPT_DELAY } from '../../shared/constants';
import { animateExpandCollapse } from './animations';
import { initSettingsSectionNavigation, settingsCategoryLabel } from './section-navigation';

const EXPRESSIVE_THEME = 'expressive';

function isExpressiveTheme(): boolean {
  return document.body.getAttribute('data-theme') === EXPRESSIVE_THEME;
}

function setContentVisible(content: HTMLElement, visible: boolean): void {
  content.setAttribute('aria-hidden', String(!visible));
  content.classList.toggle('expanded', visible);
  content.style.display = visible ? 'block' : 'none';
  content.style.height = visible ? '100%' : '0px';
  content.style.opacity = visible ? '1' : '';
  content.style.overflow = visible ? '' : '';
}

function animateFlip(element: HTMLElement, first: DOMRect): void {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  const last = element.getBoundingClientRect();
  if (!last.width || !last.height) return;

  const dx = first.left - last.left;
  const dy = first.top - last.top;
  const sx = first.width / last.width;
  const sy = first.height / last.height;

  element.animate(
    [
      {
        transformOrigin: 'top left',
        transform: `translate(${dx}px, ${dy}px) scale(${sx}, ${sy})`,
      },
      { transformOrigin: 'top left', transform: 'none' },
    ],
    {
      duration: 330,
      easing: 'cubic-bezier(0.2, 0.9, 0.2, 1.08)',
    }
  );
}

/**
 * Initializes all collapsible menu sections on the page.
 *
 * Expressive theme: the top-level settings menu behaves like a phone home
 * screen. A section tile expands into its workspace and returns to the same
 * spatial tile on Back. Other themes keep the legacy accordion behavior.
 */
export function initCollapsibleMenus() {
  logger.log('🔧 Initializing collapsible menus...');
  let attempts = 0;
  const maxAttempts = MAX_COLLAPSIBLE_ATTEMPTS;

  function attemptInit() {
    attempts++;

    const collapsibles = Array.from(
      document.querySelectorAll<HTMLElement>('.collapsible')
    );
    const settingsSurface = document.querySelector<HTMLElement>('.settings-scrollable-content');

    if (collapsibles.length === 0) {
      if (attempts < maxAttempts) {
        setTimeout(attemptInit, ATTEMPT_DELAY);
        return;
      }

      logger.error('❌ Failed to find collapsible elements after all attempts!');
      return;
    }

    const resetExpressiveHome = (animateFrom?: HTMLElement): void => {
      if (!settingsSurface) return;

      const first = animateFrom?.getBoundingClientRect();

      settingsSurface.classList.remove('expressive-focused');
      settingsSurface.classList.add('expressive-home');
      settingsSurface.removeAttribute('data-active-section');

      collapsibles.forEach((button) => {
        button.classList.remove('active');
        button.setAttribute('aria-expanded', 'false');

        const content = button.nextElementSibling as HTMLElement | null;
        if (content) setContentVisible(content, false);
      });

      if (animateFrom && first) {
        animateFlip(animateFrom, first);

        if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
          collapsibles
            .filter((button) => button !== animateFrom)
            .forEach((button, index) => {
              button.animate(
                [
                  { opacity: 0, transform: 'scale(0.92)' },
                  { opacity: 1, transform: 'scale(1)' },
                ],
                {
                  duration: 180,
                  delay: Math.min(index * 18, 90),
                  easing: 'ease-out',
                }
              );
            });
        }
      }
    };

    const openExpressiveSection = (
      button: HTMLElement,
      content: HTMLElement,
      index: number
    ): void => {
      if (!settingsSurface) return;

      const first = button.getBoundingClientRect();

      settingsSurface.classList.remove('expressive-home');
      settingsSurface.classList.add('expressive-focused');
      settingsSurface.dataset.activeSection = String(index);

      collapsibles.forEach((other) => {
        const otherContent = other.nextElementSibling as HTMLElement | null;
        const shouldOpen = other === button;

        other.classList.toggle('active', shouldOpen);
        other.setAttribute('aria-expanded', String(shouldOpen));

        if (otherContent) setContentVisible(otherContent, shouldOpen);
      });

      animateFlip(button, first);

      if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        content.animate(
          [
            { opacity: 0, transform: 'translateY(10px) scale(0.99)' },
            { opacity: 1, transform: 'translateY(0) scale(1)' },
          ],
          {
            duration: 240,
            delay: 70,
            fill: 'backwards',
            easing: 'cubic-bezier(0.2, 0.9, 0.2, 1)',
          }
        );
      }

      content.scrollTop = 0;
      logger.log('Expressive section opened:', { index, contentClass: content.className });
    };

    collapsibles.forEach((coll, index) => {
      const accessibleName = settingsCategoryLabel(coll);
      if (accessibleName) coll.setAttribute('aria-label', accessibleName);
      coll.setAttribute('role', 'button');
      coll.setAttribute('tabindex', '0');
      coll.setAttribute('aria-expanded', 'false');

      if (!coll.querySelector('.expressive-back')) {
        const back = document.createElement('span');
        back.className = 'expressive-back';
        back.setAttribute('aria-hidden', 'true');
        back.innerHTML = '<i class="mgc_arrow_left_line"></i>';
        coll.prepend(back);
      }

      const content = coll.nextElementSibling as HTMLElement | null;
      if (!content) return;

      if (!(content as any)._collapsibleInit) {
        content.setAttribute('aria-hidden', 'true');
        (content as any)._collapsibleInit = true;
      }

      coll.addEventListener('click', function (this: HTMLElement, e: Event) {
        if ((e.target as HTMLElement)?.closest('.ripple')) return;

        if (isExpressiveTheme()) {
          if (this.classList.contains('active')) {
            resetExpressiveHome(this);
          } else {
            openExpressiveSection(this, content, index);
          }
          return;
        }

        this.classList.toggle('active');
        const isActive = this.classList.contains('active');
        this.setAttribute('aria-expanded', String(isActive));
        content.setAttribute('aria-hidden', String(!isActive));
        logger.log('Collapsible click:', { isActive, index, contentClass: content.className });
        animateExpandCollapse(content, isActive);
      });

      coll.addEventListener('keydown', function (this: HTMLElement, e: Event) {
        const keyEvent = e as KeyboardEvent;
        if (
          keyEvent.key === 'Enter' ||
          keyEvent.key === ' ' ||
          keyEvent.key === 'Spacebar' ||
          (keyEvent.key === 'Escape' && isExpressiveTheme() && this.classList.contains('active'))
        ) {
          e.preventDefault();
          this.click();
        }
      });
    });

    if (isExpressiveTheme()) {
      resetExpressiveHome();
    } else {
      const defaultPanel =
        document.querySelector<HTMLElement>('.collapsible.settings-shape') ?? collapsibles[0];
      const content = defaultPanel.nextElementSibling as HTMLElement | null;
      defaultPanel.classList.add('active');
      defaultPanel.setAttribute('aria-expanded', 'true');
      if (content) {
        content.setAttribute('aria-hidden', 'false');
        content.style.display = 'block';
        content.style.height = 'auto';
        content.style.opacity = '1';
        content.classList.add('expanded');
      }
    }

    document.addEventListener('app-theme-change', (event) => {
      const theme = (event as CustomEvent<{ theme: string }>).detail?.theme;
      if (theme === EXPRESSIVE_THEME) {
        resetExpressiveHome();
      } else if (settingsSurface) {
        settingsSurface.classList.remove('expressive-home', 'expressive-focused');
      }
    });

    if (settingsSurface) initSettingsSectionNavigation(settingsSurface);
    logger.log('✅ Collapsible menu initialization complete!');
  }

  attemptInit();
}
