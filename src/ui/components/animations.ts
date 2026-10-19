import { gsap } from 'gsap';
import { COLLAPSE_DURATION, EXPAND_DURATION, RIPPLE_DURATION } from '../../shared/constants';

const prefersReducedMotion = typeof window.matchMedia === 'function' &&
  window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/**
 * Animates the expansion or collapse of a menu section.
 * @param {HTMLElement} content - The content element to animate.
 * @param {boolean} expand - True to expand, false to collapse.
 */
export function animateExpandCollapse(content: HTMLElement, expand: boolean) {
  if (prefersReducedMotion) {
    content.style.display = expand ? 'block' : 'none';
    content.style.opacity = expand ? '1' : '0';
    content.style.height = expand ? 'auto' : '0';
    return;
  }

  if (document.body.getAttribute('data-theme') === 'expressive') {
    gsap.killTweensOf(content);

    if (expand) {
      content.classList.add('expanded');
      content.style.display = 'block';
      content.style.height = '100%';
      content.style.opacity = '1';
      content.style.overflow = '';

      gsap.fromTo(
        content,
        { opacity: 0, y: 8, scale: 0.992 },
        {
          opacity: 1,
          y: 0,
          scale: 1,
          duration: 0.22,
          ease: 'power2.out',
          clearProps: 'transform',
        }
      );
    } else {
      gsap.to(content, {
        opacity: 0,
        y: 6,
        duration: 0.14,
        ease: 'power1.in',
        onComplete: () => {
          content.style.display = 'none';
          content.style.height = '0px';
          content.style.opacity = '';
          content.style.overflow = '';
          content.classList.remove('expanded');
          gsap.set(content, { clearProps: 'transform' });
        },
      });
    }
    return;
  }

  // Animate height and opacity for accordion themes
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
  if (prefersReducedMotion) return;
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

/** Spatial category tiles use CSS hover and FLIP navigation; GSAP transforms
 * compete with those animations and can strand the focused header offscreen. */
export function supportsDecorativeGSAPTransform(element: HTMLElement): boolean {
  return !element.classList.contains('collapsible') &&
    !element.closest('.settings-scrollable-content');
}

/**
 * Applies a subtle hover animation to an element.
 * @param {HTMLElement} element - The element to animate.
 */
export function applyHoverAnimation(element: HTMLElement) {
  if (prefersReducedMotion) return;
  gsap.to(element, {
    scale: 1.05,
    boxShadow: '0 4px 12px rgba(0, 0, 0, 0.1)',
    duration: 0.2,
    ease: 'power2.out',
  });
}

/**
 * Applies focus and input animations to a form input and its label.
 * @param {HTMLInputElement | HTMLTextAreaElement} input - The input element.
 * @param {HTMLLabelElement} label - The label element.
 */
export function setupInputAnimations(input: HTMLInputElement | HTMLTextAreaElement, label: HTMLLabelElement) {
  if (prefersReducedMotion) return;
  const originalLabelColor = getComputedStyle(label).color;
  const focusColor = getComputedStyle(document.documentElement).getPropertyValue('--blue').trim();

  input.addEventListener('focus', () => {
    gsap.to(label, {
      y: -20,
      scale: 0.8,
      color: focusColor,
      duration: 0.2,
      ease: 'power2.out',
    });
    gsap.to(input, {
      borderColor: focusColor,
      duration: 0.2,
      ease: 'power2.out',
    });
  });

  input.addEventListener('blur', () => {
    if (input.value === '') {
      gsap.to(label, {
        y: 0,
        scale: 1,
        color: originalLabelColor,
        duration: 0.2,
        ease: 'power2.inOut',
      });
    }
    gsap.to(input, {
      borderColor: 'var(--surface1)',
      duration: 0.2,
      ease: 'power2.inOut',
    });
  });
}

/**
 * Animates an element sliding and fading in.
 * @param {HTMLElement} element - The element to animate.
 */
export function slideAndFadeIn(element: HTMLElement) {
  if (prefersReducedMotion) {
    element.style.opacity = '1';
    element.style.transform = 'translateY(0)';
    return;
  }
  gsap.fromTo(element,
    { opacity: 0, y: 20 },
    { opacity: 1, y: 0, duration: 0.3, ease: 'power2.out' }
  );
}

/**
 * Animates an element sliding and fading out.
 * @param {HTMLElement} element - The element to animate.
 * @param {() => void} [onComplete] - A callback function to execute after the animation completes.
 */
export function slideAndFadeOut(element: HTMLElement, onComplete?: () => void) {
  if (prefersReducedMotion) {
    element.remove();
    if (onComplete) {
      onComplete();
    }
    return;
  }
  gsap.to(element, {
    opacity: 0,
    x: -20,
    duration: 0.3,
    ease: 'power2.in',
    onComplete: () => {
      element.remove();
      if (onComplete) {
        onComplete();
      }
    },
  });
}

/**
 * Removes the hover animation from an element.
 * @param {HTMLElement} element - The element to animate.
 */
export function removeHoverAnimation(element: HTMLElement) {
  if (prefersReducedMotion) return;
  gsap.to(element, {
    scale: 1,
    duration: 0.2,
    ease: 'power2.inOut',
    clearProps: 'boxShadow',
  });
}

/**
 * Applies a press-down animation to an element.
 * @param {HTMLElement} element - The element to animate.
 */
export function applyPressAnimation(element: HTMLElement) {
  if (prefersReducedMotion) return;
  gsap.to(element, {
    scale: 0.95,
    duration: 0.1,
    ease: 'power2.in',
  });
}

/**
 * Removes the press-down animation from an element.
 * @param {HTMLElement} element - The element to animate.
 */
export function removePressAnimation(element: HTMLElement) {
  if (prefersReducedMotion) return;
  gsap.to(element, {
    scale: 1,
    duration: 0.1,
    ease: 'power2.out',
  });
}
