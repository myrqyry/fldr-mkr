/**
 * @file Manages the badge overlay feature on the folder icon.
 * @module badge
 * @description This module handles the initialization of UI controls for the badge,
 * event listeners for user interactions, and the core logic for drawing the badge
 * (either an emoji or an SVG) onto the main canvas.
 */

import { settings } from './state.ts';
import { drawFolderIcon } from './drawing.ts';
import { saveSettings } from './utils.ts';

/**
 * Initializes all UI controls related to the badge overlay.
 * This function connects the DOM elements (toggles, sliders, inputs) to the
 * application's state and behavior. It sets their initial values from the `settings`
 * object and attaches all necessary event listeners to handle user input for
 * enabling/disabling the badge, changing its type, content, and appearance.
 * @returns {void}
 */
export function initBadge(): void {
  const badgeToggle = document.getElementById('badgeToggle') as HTMLInputElement | null;
  const badgeControls = document.getElementById('badgeControls');
  const badgeTypeEmoji = document.getElementById('badgeTypeEmoji') as HTMLInputElement | null;
  const badgeTypeSvg = document.getElementById('badgeTypeSvg') as HTMLInputElement | null;
  const badgeEmojiControls = document.getElementById('badgeEmojiControls');
  const badgeSvgControls = document.getElementById('badgeSvgControls');
  const badgeEmoji = document.getElementById('badgeEmoji') as HTMLInputElement | null;
  const badgeSvgPath = document.getElementById('badgeSvgPath') as HTMLTextAreaElement | null;
  const badgeSize = document.getElementById('badgeSize') as HTMLInputElement | null;
  const badgeSizeValue = document.getElementById('badgeSizeValue');
  const badgeX = document.getElementById('badgeX') as HTMLInputElement | null;
  const badgeXValue = document.getElementById('badgeXValue');
  const badgeY = document.getElementById('badgeY') as HTMLInputElement | null;
  const badgeYValue = document.getElementById('badgeYValue');
  const badgeOpacity = document.getElementById('badgeOpacity') as HTMLInputElement | null;
  const badgeOpacityValue = document.getElementById('badgeOpacityValue');
  const badgeRotation = document.getElementById('badgeRotation') as HTMLInputElement | null;
  const badgeRotationValue = document.getElementById('badgeRotationValue');
  const badgeShadowToggle = document.getElementById('badgeShadowToggle') as HTMLInputElement | null;
  const badgeShadowControls = document.getElementById('badgeShadowControls');
  const badgeShadowColor = document.getElementById('badgeShadowColor') as HTMLInputElement | null;
  const badgeShadowBlur = document.getElementById('badgeShadowBlur') as HTMLInputElement | null;
  const badgeShadowBlurValue = document.getElementById('badgeShadowBlurValue');

  if (!badgeToggle) return;

  // Initialize UI state from settings
  badgeToggle.checked = settings.badgeEnabled;
  badgeControls?.classList.toggle('hidden', !settings.badgeEnabled);
  if (badgeTypeEmoji) badgeTypeEmoji.checked = settings.badgeType === 'emoji';
  if (badgeTypeSvg) badgeTypeSvg.checked = settings.badgeType === 'svg';
  badgeEmojiControls?.classList.toggle('hidden', settings.badgeType !== 'emoji');
  badgeSvgControls?.classList.toggle('hidden', settings.badgeType !== 'svg');
  if (badgeEmoji) badgeEmoji.value = settings.badgeEmoji;
  if (badgeSvgPath) badgeSvgPath.value = settings.badgeSvgPath;
  if (badgeSize) badgeSize.value = String(settings.badgeSize);
  if (badgeSizeValue) badgeSizeValue.textContent = String(settings.badgeSize);
  if (badgeX) badgeX.value = String(settings.badgeX);
  if (badgeXValue) badgeXValue.textContent = String(settings.badgeX);
  if (badgeY) badgeY.value = String(settings.badgeY);
  if (badgeYValue) badgeYValue.textContent = String(settings.badgeY);
  if (badgeOpacity) badgeOpacity.value = String(settings.badgeOpacity * 100);
  if (badgeOpacityValue) badgeOpacityValue.textContent = String(settings.badgeOpacity * 100);
  if (badgeRotation) badgeRotation.value = String(settings.badgeRotation);
  if (badgeRotationValue) badgeRotationValue.textContent = String(settings.badgeRotation);
  if (badgeShadowToggle) badgeShadowToggle.checked = settings.badgeShadowEnabled;
  badgeShadowControls?.classList.toggle('hidden', !settings.badgeShadowEnabled);
  if (badgeShadowColor) badgeShadowColor.value = settings.badgeShadowColor;
  if (badgeShadowBlur) badgeShadowBlur.value = String(settings.badgeShadowBlur);
  if (badgeShadowBlurValue) badgeShadowBlurValue.textContent = String(settings.badgeShadowBlur);

  // --- Event Listeners ---

  badgeToggle.addEventListener('change', () => {
    settings.badgeEnabled = badgeToggle.checked;
    badgeControls?.classList.toggle('hidden', !badgeToggle.checked);
    saveSettings();
    drawFolderIcon();
  });

  badgeTypeEmoji?.addEventListener('change', () => {
    if (badgeTypeEmoji.checked) {
      settings.badgeType = 'emoji';
      badgeEmojiControls?.classList.remove('hidden');
      badgeSvgControls?.classList.add('hidden');
      saveSettings();
      drawFolderIcon();
    }
  });

  badgeTypeSvg?.addEventListener('change', () => {
    if (badgeTypeSvg.checked) {
      settings.badgeType = 'svg';
      badgeEmojiControls?.classList.add('hidden');
      badgeSvgControls?.classList.remove('hidden');
      saveSettings();
      drawFolderIcon();
    }
  });

  badgeEmoji?.addEventListener('input', () => {
    settings.badgeEmoji = badgeEmoji.value;
    saveSettings();
    drawFolderIcon();
  });

  document.querySelectorAll('.badge-preset-emoji').forEach((button) => {
    button.addEventListener('click', () => {
      const emoji = button.textContent || '⭐';
      settings.badgeEmoji = emoji;
      if (badgeEmoji) badgeEmoji.value = emoji;
      saveSettings();
      drawFolderIcon();
    });
  });

  badgeSvgPath?.addEventListener('input', () => {
    settings.badgeSvgPath = badgeSvgPath.value;
    saveSettings();
    drawFolderIcon();
  });

  const setupSlider = (
    slider: HTMLInputElement | null,
    valueDisplay: HTMLElement | null,
    settingKey: keyof typeof settings,
    isPercentage = false
  ) => {
    if (slider && valueDisplay) {
      slider.addEventListener('input', () => {
        const value = parseFloat(slider.value);
        (settings[settingKey] as number) = isPercentage ? value / 100 : value;
        valueDisplay.textContent = slider.value;
        drawFolderIcon();
      });
      slider.addEventListener('change', saveSettings);
    }
  };

  setupSlider(badgeSize, badgeSizeValue, 'badgeSize');
  setupSlider(badgeX, badgeXValue, 'badgeX');
  setupSlider(badgeY, badgeYValue, 'badgeY');
  setupSlider(badgeOpacity, badgeOpacityValue, 'badgeOpacity', true);
  setupSlider(badgeRotation, badgeRotationValue, 'badgeRotation');
  setupSlider(badgeShadowBlur, badgeShadowBlurValue, 'badgeShadowBlur');

  badgeShadowToggle?.addEventListener('change', () => {
    settings.badgeShadowEnabled = badgeShadowToggle.checked;
    badgeShadowControls?.classList.toggle('hidden', !badgeShadowToggle.checked);
    saveSettings();
    drawFolderIcon();
  });

  badgeShadowColor?.addEventListener('input', () => {
    settings.badgeShadowColor = badgeShadowColor.value;
    drawFolderIcon();
  });
  badgeShadowColor?.addEventListener('change', saveSettings);
}

/**
 * Draws the configured badge onto the canvas.
 * This function is called as part of the main `drawFolderIcon` render pipeline.
 * It handles the drawing of either an emoji or an SVG data URL, applying all
 * relevant transformations and effects like position, size, rotation, opacity, and shadow.
 *
 * @param {CanvasRenderingContext2D} ctx - The 2D rendering context of the canvas.
 * @param {number} width - The effective width of the drawing area.
 * @param {number} height - The effective height of the drawing area.
 * @returns {void}
 */
export function drawBadge(ctx: CanvasRenderingContext2D, width: number, height: number): void {
  if (!settings.badgeEnabled) return;

  ctx.save();

  const x = (settings.badgeX / 100) * width;
  const y = (settings.badgeY / 100) * height;

  ctx.translate(x, y);
  ctx.rotate((settings.badgeRotation * Math.PI) / 180);
  ctx.globalAlpha = settings.badgeOpacity;

  if (settings.badgeShadowEnabled) {
    ctx.shadowColor = settings.badgeShadowColor;
    ctx.shadowBlur = settings.badgeShadowBlur;
    ctx.shadowOffsetX = 2;
    ctx.shadowOffsetY = 2;
  }

  if (settings.badgeType === 'emoji') {
    ctx.font = `${settings.badgeSize}px "Apple Color Emoji", "Segoe UI Emoji", "Noto Color Emoji", Arial`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(settings.badgeEmoji, 0, 0);
  } else if (settings.badgeType === 'svg' && settings.badgeSvgPath.startsWith('data:image/svg+xml')) {
    const img = new Image();
    img.onload = () => {
      try {
        ctx.drawImage(img, -settings.badgeSize / 2, -settings.badgeSize / 2, settings.badgeSize, settings.badgeSize);
      } catch (err) {
        console.warn('Failed to draw badge SVG:', err);
      }
    };
    img.onerror = (err) => console.warn('Badge SVG failed to load', err);
    img.src = settings.badgeSvgPath;
  }

  ctx.restore();
}
