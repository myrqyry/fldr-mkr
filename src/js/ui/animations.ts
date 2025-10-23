import { gsap } from 'gsap';
import { COLLAPSE_DURATION, EXPAND_DURATION, RIPPLE_DURATION } from '../constants';

/**
 * Animates the expansion or collapse of a menu section.
 * @param {HTMLElement} content - The content element to animate.
 * @param {boolean} expand - True to expand, false to collapse.
 */
export function animateExpandCollapse(content: HTMLElement, expand: boolean) {
  // Animate height and opacity for expressive Material 3 feel
  if (expand) {
    gsap.killTweensOf(content);
    content.classList.add('expanded');
    content.style.display = 'block';
    content.style.overflow = 'hidden';

    // Measure full height with padding applied
    content.style.height = 'auto';
    const computed = window.getComputedStyle(content);
    const targetPaddingTop = parseFloat(computed.paddingTop) || 0;
    const targetPaddingBottom = parseFloat(computed.paddingBottom) || 0;
    const fullHeight = content.scrollHeight;

    // Reset to collapsed state before animating
    content.style.height = '0px';
    content.style.paddingTop = '0px';
    content.style.paddingBottom = '0px';
    content.style.opacity = '0';
    content.getBoundingClientRect(); // Force reflow so height reset takes effect

    gsap.to(content, {
      height: `${fullHeight}px`,
      opacity: 1,
      paddingTop: `${targetPaddingTop}px`,
      paddingBottom: `${targetPaddingBottom}px`,
      boxShadow: '0 4px 24px 0 rgba(137,180,250,0.10)',
      duration: EXPAND_DURATION,
      ease: 'power2.out',
      onComplete: () => {
        content.style.height = 'auto';
        content.style.paddingTop = '';
        content.style.paddingBottom = '';
        content.style.opacity = '';
        content.style.overflow = '';
      },
    });
  } else {
    gsap.killTweensOf(content);
    content.style.overflow = 'hidden';

    // Ensure we start from the current rendered height
    content.style.height = `${content.scrollHeight}px`;
    content.getBoundingClientRect();

    gsap.to(content, {
      height: '0px',
      opacity: 0,
      paddingTop: '0px',
      paddingBottom: '0px',
      boxShadow: '0 0 0 0 rgba(0,0,0,0)',
      duration: COLLAPSE_DURATION,
      ease: 'power1.in',
      onComplete: () => {
        content.style.display = 'none';
        content.classList.remove('expanded');
        content.style.height = '0px';
        content.style.paddingTop = '';
        content.style.paddingBottom = '';
        content.style.opacity = '';
        content.style.overflow = '';
      },
    });
  }
}

/**
 * Creates a ripple effect on a button element at the specified event location.
 * @param {PointerEvent} e - The pointer event that triggered the ripple.
 */
export function createRipple(e: PointerEvent) {
  const button = e.currentTarget as HTMLElement;
  if (!button) return;

  let ripple = button.querySelector('.ripple');
  if (!ripple) {
    ripple = document.createElement('span');
    ripple.className = 'ripple';
    button.appendChild(ripple);
  }
  const rippleEl = ripple as HTMLElement;
  rippleEl.style.display = 'block';
  const rect = button.getBoundingClientRect();
  const size = Math.max(rect.width, rect.height) * 1.2;
  rippleEl.style.width = rippleEl.style.height = size + 'px';
  rippleEl.style.left = e.clientX - rect.left - size / 2 + 'px';
  rippleEl.style.top = e.clientY - rect.top - size / 2 + 'px';
  rippleEl.style.opacity = '1';
  rippleEl.style.pointerEvents = 'none';
  gsap.fromTo(
    rippleEl,
    {
      scale: 0.2,
      opacity: 0.32,
    },
    {
      scale: 1.1,
      opacity: 0.18,
      duration: RIPPLE_DURATION,
      ease: 'power2.out',
      onComplete: () => {
        gsap.to(ripple, {
          opacity: 0,
          duration: COLLAPSE_DURATION,
          onComplete: () => {
            (ripple as HTMLElement).style.display = 'none';
          },
        });
      },
    }
  );
}
