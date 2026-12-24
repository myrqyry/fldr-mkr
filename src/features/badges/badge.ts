// Badge Overlay System
import { stateManager } from '../../core/state/state-manager';
import type { FolderIconSettings } from '../../core/state/state-manager';
import { drawIcon, debouncedDrawIcon } from '../../core/canvas/drawing';
import { eventManager } from '../../core/events/event-manager';

/**
 * Initializes the badge overlay controls and sets up event listeners.
 * This function gets all the DOM elements related to the badge overlay,
 * sets their initial values based on the current settings, and adds
 * event listeners to handle user interactions.
 */
export function initBadge(): void {
  const { settings } = stateManager.getState();
  const badgeToggle = document.getElementById('badgeToggle') as HTMLInputElement;
  const badgeControls = document.getElementById('badgeControls');
  const badgeTypeEmoji = document.getElementById('badgeTypeEmoji') as HTMLInputElement;
  const badgeTypeSvg = document.getElementById('badgeTypeSvg') as HTMLInputElement;
  const badgeEmojiControls = document.getElementById('badgeEmojiControls');
  const badgeSvgControls = document.getElementById('badgeSvgControls');
  const badgeEmoji = document.getElementById('badgeEmoji') as HTMLInputElement;
  const badgeSvgPath = document.getElementById('badgeSvgPath') as HTMLTextAreaElement;
  const badgeSize = document.getElementById('badgeSize') as HTMLInputElement;
  const badgeSizeValue = document.getElementById('badgeSizeValue');
  const badgeX = document.getElementById('badgeX') as HTMLInputElement;
  const badgeXValue = document.getElementById('badgeXValue');
  const badgeY = document.getElementById('badgeY') as HTMLInputElement;
  const badgeYValue = document.getElementById('badgeYValue');
  const badgeOpacity = document.getElementById('badgeOpacity') as HTMLInputElement;
  const badgeOpacityValue = document.getElementById('badgeOpacityValue');
  const badgeRotation = document.getElementById('badgeRotation') as HTMLInputElement;
  const badgeRotationValue = document.getElementById('badgeRotationValue');
  const badgeShadowToggle = document.getElementById('badgeShadowToggle') as HTMLInputElement;
  const badgeShadowControls = document.getElementById('badgeShadowControls');
  const badgeShadowColor = document.getElementById('badgeShadowColor') as HTMLInputElement;
  const badgeShadowBlur = document.getElementById('badgeShadowBlur') as HTMLInputElement;
  const badgeShadowBlurValue = document.getElementById('badgeShadowBlurValue');

  if (!badgeToggle) return;

  // Initialize values from state
  badgeToggle.checked = settings.badgeEnabled;
  if (badgeControls) {
    badgeControls.classList.toggle('hidden', !settings.badgeEnabled);
  }
  if (badgeTypeEmoji) badgeTypeEmoji.checked = settings.badgeType === 'emoji';
  if (badgeTypeSvg) badgeTypeSvg.checked = settings.badgeType === 'svg';
  if (badgeEmojiControls) {
    badgeEmojiControls.classList.toggle('hidden', settings.badgeType !== 'emoji');
  }
  if (badgeSvgControls) {
    badgeSvgControls.classList.toggle('hidden', settings.badgeType !== 'svg');
  }
  if (badgeEmoji) badgeEmoji.value = settings.badgeEmoji;
  if (badgeSvgPath) badgeSvgPath.value = settings.badgeSvgPath;
  if (badgeSize) badgeSize.value = settings.badgeSize.toString();
  if (badgeSizeValue) badgeSizeValue.textContent = settings.badgeSize.toString();
  if (badgeX) badgeX.value = settings.badgeX.toString();
  if (badgeXValue) badgeXValue.textContent = settings.badgeX.toString();
  if (badgeY) badgeY.value = settings.badgeY.toString();
  if (badgeYValue) badgeYValue.textContent = settings.badgeY.toString();
  if (badgeOpacity) badgeOpacity.value = (settings.badgeOpacity * 100).toString();
  if (badgeOpacityValue) badgeOpacityValue.textContent = (settings.badgeOpacity * 100).toString();
  if (badgeRotation) badgeRotation.value = settings.badgeRotation.toString();
  if (badgeRotationValue) badgeRotationValue.textContent = settings.badgeRotation.toString();
  if (badgeShadowToggle) badgeShadowToggle.checked = settings.badgeShadowEnabled;
  if (badgeShadowControls) {
    badgeShadowControls.classList.toggle('hidden', !settings.badgeShadowEnabled);
  }
  if (badgeShadowColor) badgeShadowColor.value = settings.badgeShadowColor;
  if (badgeShadowBlur) badgeShadowBlur.value = settings.badgeShadowBlur.toString();
  if (badgeShadowBlurValue) badgeShadowBlurValue.textContent = settings.badgeShadowBlur.toString();

  // Toggle badge
  eventManager.on(badgeToggle, 'change', () => {
    stateManager.updateSettings({ badgeEnabled: badgeToggle.checked });
    if (badgeControls) {
      badgeControls.classList.toggle('hidden', !badgeToggle.checked);
    }
    drawIcon();
  });

  // Badge type radio buttons
  if (badgeTypeEmoji) {
    eventManager.on(badgeTypeEmoji, 'change', () => {
      if (badgeTypeEmoji.checked) {
        stateManager.updateSettings({ badgeType: 'emoji' });
        if (badgeEmojiControls) badgeEmojiControls.classList.remove('hidden');
        if (badgeSvgControls) badgeSvgControls.classList.add('hidden');
        drawIcon();
      }
    });
  }

  if (badgeTypeSvg) {
    eventManager.on(badgeTypeSvg, 'change', () => {
      if (badgeTypeSvg.checked) {
        stateManager.updateSettings({ badgeType: 'svg' });
        if (badgeEmojiControls) badgeEmojiControls.classList.add('hidden');
        if (badgeSvgControls) badgeSvgControls.classList.remove('hidden');
        drawIcon();
      }
    });
  }

  // Emoji input
  if (badgeEmoji) {
    eventManager.on(badgeEmoji, 'input', () => {
      stateManager.updateSettings({ badgeEmoji: badgeEmoji.value });
      debouncedDrawIcon();
    });
  }

  // Emoji preset buttons
  const emojiPresetsContainer = document.querySelector('.badge-presets-emoji');
  if (emojiPresetsContainer) {
    eventManager.on(emojiPresetsContainer, 'click', (e: Event) => {
        const button = (e.target as HTMLElement).closest('.badge-preset-emoji');
        if (button) {
            const emoji = button.textContent || '⭐';
            stateManager.updateSettings({ badgeEmoji: emoji });
            if (badgeEmoji) badgeEmoji.value = emoji;
            drawIcon();
        }
    });
  }

  // SVG path/URL
  if (badgeSvgPath) {
    eventManager.on(badgeSvgPath, 'input', () => {
      stateManager.updateSettings({ badgeSvgPath: badgeSvgPath.value });
      debouncedDrawIcon();
    });
  }

  // Badge size
  if (badgeSize && badgeSizeValue) {
    eventManager.on(badgeSize, 'input', () => {
      stateManager.updateSettings({ badgeSize: parseFloat(badgeSize.value) });
      badgeSizeValue.textContent = badgeSize.value;
      debouncedDrawIcon();
    });
  }

  // Position X
  if (badgeX && badgeXValue) {
    eventManager.on(badgeX, 'input', () => {
      stateManager.updateSettings({ badgeX: parseFloat(badgeX.value) });
      badgeXValue.textContent = badgeX.value;
      debouncedDrawIcon();
    });
  }

  // Position Y
  if (badgeY && badgeYValue) {
    eventManager.on(badgeY, 'input', () => {
      stateManager.updateSettings({ badgeY: parseFloat(badgeY.value) });
      badgeYValue.textContent = badgeY.value;
      debouncedDrawIcon();
    });
  }

  // Opacity
  if (badgeOpacity && badgeOpacityValue) {
    eventManager.on(badgeOpacity, 'input', () => {
      stateManager.updateSettings({ badgeOpacity: parseFloat(badgeOpacity.value) / 100 });
      badgeOpacityValue.textContent = badgeOpacity.value;
      debouncedDrawIcon();
    });
  }

  // Rotation
  if (badgeRotation && badgeRotationValue) {
    eventManager.on(badgeRotation, 'input', () => {
      stateManager.updateSettings({ badgeRotation: parseFloat(badgeRotation.value) });
      badgeRotationValue.textContent = badgeRotation.value;
      debouncedDrawIcon();
    });
  }

  // Shadow toggle
  if (badgeShadowToggle && badgeShadowControls) {
    eventManager.on(badgeShadowToggle, 'change', () => {
      stateManager.updateSettings({ badgeShadowEnabled: badgeShadowToggle.checked });
      badgeShadowControls.classList.toggle('hidden', !badgeShadowToggle.checked);
      drawIcon();
    });
  }

  // Shadow color
  if (badgeShadowColor) {
    eventManager.on(badgeShadowColor, 'input', () => {
      stateManager.updateSettings({ badgeShadowColor: badgeShadowColor.value });
      debouncedDrawIcon();
    });
  }

  // Shadow blur
  if (badgeShadowBlur && badgeShadowBlurValue) {
    eventManager.on(badgeShadowBlur, 'input', () => {
      stateManager.updateSettings({ badgeShadowBlur: parseFloat(badgeShadowBlur.value) });
      badgeShadowBlurValue.textContent = badgeShadowBlur.value;
      debouncedDrawIcon();
    });
  }
}

/**
 * Draws the badge overlay onto the canvas.
 * This function is called during the canvas redraw process. It handles
 * drawing either an emoji or an SVG image as a badge, applying transformations
 * like position, size, rotation, opacity, and shadow.
 * @param {CanvasRenderingContext2D} ctx - The canvas rendering context.
 * @param {number} width - The width of the canvas.
 * @param {number} height - The height of the canvas.
 */
export function drawBadge(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  settingsOverride?: FolderIconSettings,
  renderScale = 1
): void {
  const settings = settingsOverride ?? stateManager.getState().settings;
  if (!settings.badgeEnabled) return;

  ctx.save();

  // Calculate position
  const x = (settings.badgeX / 100) * width;
  const y = (settings.badgeY / 100) * height;

  // Move to position and rotate
  ctx.translate(x, y);
  ctx.rotate((settings.badgeRotation * Math.PI) / 180);

  // Set opacity
  ctx.globalAlpha = settings.badgeOpacity;

  // Apply shadow if enabled
  if (settings.badgeShadowEnabled) {
    ctx.shadowColor = settings.badgeShadowColor;
    ctx.shadowBlur = settings.badgeShadowBlur * renderScale;
    ctx.shadowOffsetX = 2 * renderScale;
    ctx.shadowOffsetY = 2 * renderScale;
  }

  if (settings.badgeType === 'emoji') {
    // Draw emoji
    ctx.font = `${settings.badgeSize}px "Apple Color Emoji", "Segoe UI Emoji", "Noto Color Emoji", Arial`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(settings.badgeEmoji, 0, 0);
  } else if (settings.badgeType === 'svg' && settings.badgeSvgPath) {
    // Draw SVG (as image)
    // Note: This is a simplified implementation
    // For full SVG support, we would need to parse and render the SVG path
    // For now, we support data URLs
    if (settings.badgeSvgPath.startsWith('data:image/svg+xml')) {
      const img = new Image();
      img.onload = () => {
        try {
          ctx.drawImage(
            img,
            -settings.badgeSize / 2,
            -settings.badgeSize / 2,
            settings.badgeSize,
            settings.badgeSize
          );
        } catch (err) {
          console.warn('Failed to draw badge SVG:', err);
        }
      };
      img.onerror = (err) => {
        console.warn('Badge SVG failed to load', err);
      };
      img.src = settings.badgeSvgPath;
    }
  }

  ctx.restore();
}
