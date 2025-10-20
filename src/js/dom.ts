/**
 * @file Manages DOM interactions, UI updates, and animations.
 * @module dom
 * @description This module is responsible for updating the UI controls to reflect the application's state,
 * handling file inputs, and managing animations to improve user experience. It imports all DOM element
 * references from `dom-elements.ts` to interact with the page.
 */

import { gsap } from 'gsap';
import { setMessage } from './utils.ts';
import { renderGradientStopsUI } from './gradients.ts';
import * as domElements from './dom-elements.ts';
import { drawFolderIcon } from './drawing.ts';
import { settings, resetLoadedImage, setLoadedImage } from './state.ts';

// Destructure only the DOM elements that are directly used in this file for clarity.
const {
  canvas,
  messageArea,
  fileNameDisplay,
  imageInput,
  shadowToggle,
  strokeWidthSlider,
  strokeWidthValue,
  cornerRadiusSlider,
  cornerRadiusValue,
  taperAmountSlider,
  taperAmountValue,
  frontOffsetYSlider,
  frontOffsetYValue,
  tabWidthSlider,
  tabWidthValue,
  tabOffsetSlider,
  tabOffsetValue,
  frontGradientAngle,
  frontGradientAngleValue,
  frontGradientSpread,
  frontGradientSpreadValue,
  frontGradientOffsetY,
  frontGradientOffsetYValue,
  backGradientAngle,
  backGradientAngleValue,
  backGradientSpread,
  backGradientSpreadValue,
  backGradientOffsetY,
  backGradientOffsetYValue,
  borderGradientAngle,
  borderGradientAngleValue,
  borderGradientSpread,
  borderGradientSpreadValue,
  borderGradientOffsetY,
  borderGradientOffsetYValue,
  highlightStrengthSlider,
  highlightStrengthValue,
  imageOpacitySlider,
  imageOpacityValue,
  imageFitSelect,
  blendModeSelect,
  imageBlurSlider,
  imageBlurValue,
  imageBrightnessSlider,
  imageBrightnessValue,
  imageContrastSlider,
  imageContrastValue,
  imageSaturationSlider,
  imageSaturationValue,
  imageScaleXSlider,
  imageScaleXValue,
  imageScaleYSlider,
  imageScaleYValue,
  imageOffsetXSlider,
  imageOffsetXValue,
  imageOffsetYSlider,
  imageOffsetYValue,
  imageSkewXSlider,
  imageSkewXValue,
  imageSkewYSlider,
  imageSkewYValue,
  imageSkewZSlider,
  imageSkewZValue,
  imageRotationSlider,
  imageRotationValue,
  shadowColorPicker,
  shadowBlurSlider,
  shadowBlurValue,
  shadowOffsetXSlider,
  shadowOffsetXValue,
  shadowOffsetYSlider,
  shadowOffsetYValue,
  shadowOpacitySlider,
  shadowOpacityValue,
  shadowSpreadSlider,
  shadowSpreadValue,
} = domElements;

/**
 * Re-exports all DOM element references from the central `dom-elements` module.
 * This provides a convenient way for other modules to import all DOM elements
 * from a single source (`import * as dom from './dom'`).
 */
export * from './dom-elements.ts';

/**
 * Animates the canvas element's entrance using the GSAP library.
 * This function creates a smooth fade-in and scale-up effect to visually introduce
 * the canvas when the page loads or an image is processed.
 * @returns {void}
 */
export function animateCanvasIn(): void {
  if (canvas) {
    gsap.fromTo(
      canvas,
      { opacity: 0, scale: 0.95 },
      { opacity: 1, scale: 1, duration: 0.6, ease: 'power2.out' }
    );
  }
}

/**
 * Animates the message area's entrance using the GSAP library.
 * This function creates a smooth slide-up and fade-in effect for the message
 * area, making notifications less jarring.
 * @returns {void}
 */
export function animateMessageArea(): void {
  if (messageArea) {
    gsap.fromTo(
      messageArea,
      { y: 20, opacity: 0 },
      { y: 0, opacity: 1, duration: 0.5, ease: 'power2.out' }
    );
  }
}

/**
 * Synchronizes all UI controls with the current application `settings`.
 * This function is essential for ensuring that sliders, color pickers, dropdowns,
 * and other inputs accurately reflect the state, especially after loading a preset,
 * resetting to defaults, or pasting settings.
 * @returns {void}
 */
export function updateControlsFromState(): void {
  // --- Shape Controls ---
  if (strokeWidthSlider) strokeWidthSlider.value = settings.borderWidth.toString();
  if (strokeWidthValue) strokeWidthValue.textContent = settings.borderWidth.toString();
  if (cornerRadiusSlider) cornerRadiusSlider.value = settings.cornerRadius.toString();
  if (cornerRadiusValue) cornerRadiusValue.textContent = settings.cornerRadius.toString();
  if (taperAmountSlider) taperAmountSlider.value = settings.taperAmount.toString();
  if (taperAmountValue) taperAmountValue.textContent = settings.taperAmount.toString();
  if (frontOffsetYSlider) frontOffsetYSlider.value = settings.frontPartOffsetY.toString();
  if (frontOffsetYValue) frontOffsetYValue.textContent = settings.frontPartOffsetY.toString();
  if (tabWidthSlider) tabWidthSlider.value = settings.dynamicTabWidth.toString();
  if (tabWidthValue) tabWidthValue.textContent = settings.dynamicTabWidth.toString();
  if (tabOffsetSlider) tabOffsetSlider.value = settings.dynamicTabOffset.toString();
  if (tabOffsetValue) tabOffsetValue.textContent = settings.dynamicTabOffset.toString();

  // --- Gradient Controls ---
  renderGradientStopsUI('front');
  renderGradientStopsUI('back');
  renderGradientStopsUI('border');

  if (frontGradientAngle) frontGradientAngle.value = settings.frontGradientAngle.toString();
  if (frontGradientAngleValue)
    frontGradientAngleValue.textContent = `${settings.frontGradientAngle}°`;
  if (frontGradientSpread) frontGradientSpread.value = settings.frontGradientSpread.toString();
  if (frontGradientSpreadValue)
    frontGradientSpreadValue.textContent = `${settings.frontGradientSpread}%`;
  if (frontGradientOffsetY) frontGradientOffsetY.value = settings.frontGradientOffsetY.toString();
  if (frontGradientOffsetYValue)
    frontGradientOffsetYValue.textContent = `${settings.frontGradientOffsetY}px`;

  if (backGradientAngle) backGradientAngle.value = settings.backGradientAngle.toString();
  if (backGradientAngleValue) backGradientAngleValue.textContent = `${settings.backGradientAngle}°`;
  if (backGradientSpread) backGradientSpread.value = settings.backGradientSpread.toString();
  if (backGradientSpreadValue)
    backGradientSpreadValue.textContent = `${settings.backGradientSpread}%`;
  if (backGradientOffsetY) backGradientOffsetY.value = settings.backGradientOffsetY.toString();
  if (backGradientOffsetYValue)
    backGradientOffsetYValue.textContent = `${settings.backGradientOffsetY}px`;

  if (borderGradientAngle) borderGradientAngle.value = settings.borderGradientAngle.toString();
  if (borderGradientAngleValue)
    borderGradientAngleValue.textContent = `${settings.borderGradientAngle}°`;
  if (borderGradientSpread) borderGradientSpread.value = settings.borderGradientSpread.toString();
  if (borderGradientSpreadValue)
    borderGradientSpreadValue.textContent = `${settings.borderGradientSpread}%`;
  if (borderGradientOffsetY)
    borderGradientOffsetY.value = settings.borderGradientOffsetY.toString();
  if (borderGradientOffsetYValue)
    borderGradientOffsetYValue.textContent = `${settings.borderGradientOffsetY}px`;

  // --- Image & Effects ---
  if (highlightStrengthSlider)
    highlightStrengthSlider.value = String(settings.highlightStrength * 100);
  if (highlightStrengthValue)
    highlightStrengthValue.textContent = Math.round(settings.highlightStrength * 100).toString();
  if (imageOpacitySlider) imageOpacitySlider.value = String(settings.currentImageOpacity * 100);
  if (imageOpacityValue)
    imageOpacityValue.textContent = Math.round(settings.currentImageOpacity * 100).toString();
  if (imageFitSelect) imageFitSelect.value = settings.imageFit;
  if (blendModeSelect) blendModeSelect.value = settings.currentBlendMode;

  // --- Image Filter Controls ---
  const blur = settings.imageBlur ?? 0;
  if (imageBlurSlider) imageBlurSlider.value = blur.toString();
  if (imageBlurValue) imageBlurValue.textContent = blur.toString();

  const brightness = settings.imageBrightness ?? 100;
  if (imageBrightnessSlider) imageBrightnessSlider.value = brightness.toString();
  if (imageBrightnessValue) imageBrightnessValue.textContent = brightness.toString();

  const contrast = settings.imageContrast ?? 100;
  if (imageContrastSlider) imageContrastSlider.value = contrast.toString();
  if (imageContrastValue) imageContrastValue.textContent = contrast.toString();

  const saturation = settings.imageSaturation ?? 100;
  if (imageSaturationSlider) imageSaturationSlider.value = saturation.toString();
  if (imageSaturationValue) imageSaturationValue.textContent = saturation.toString();

  // --- Image Transform Controls ---
  const scaleX = settings.imageScaleX ?? 100;
  if (imageScaleXSlider) imageScaleXSlider.value = scaleX.toString();
  if (imageScaleXValue) imageScaleXValue.textContent = scaleX.toString();

  const scaleY = settings.imageScaleY ?? 100;
  if (imageScaleYSlider) imageScaleYSlider.value = scaleY.toString();
  if (imageScaleYValue) imageScaleYValue.textContent = scaleY.toString();

  const offsetX = settings.imageOffsetX ?? 0;
  if (imageOffsetXSlider) imageOffsetXSlider.value = offsetX.toString();
  if (imageOffsetXValue) imageOffsetXValue.textContent = offsetX.toString();

  const offsetY = settings.imageOffsetY ?? 0;
  if (imageOffsetYSlider) imageOffsetYSlider.value = offsetY.toString();
  if (imageOffsetYValue) imageOffsetYValue.textContent = offsetY.toString();

  const skewX = settings.imageSkewX ?? 0;
  if (imageSkewXSlider) imageSkewXSlider.value = skewX.toString();
  if (imageSkewXValue) imageSkewXValue.textContent = skewX.toString();

  const skewY = settings.imageSkewY ?? 0;
  if (imageSkewYSlider) imageSkewYSlider.value = skewY.toString();
  if (imageSkewYValue) imageSkewYValue.textContent = skewY.toString();

  const skewZ = settings.imageSkewZ ?? 0;
  if (imageSkewZSlider) imageSkewZSlider.value = skewZ.toString();
  if (imageSkewZValue) imageSkewZValue.textContent = skewZ.toString();

  const rotation = settings.imageRotation ?? 0;
  if (imageRotationSlider) imageRotationSlider.value = rotation.toString();
  if (imageRotationValue) imageRotationValue.textContent = rotation.toString();

  // --- Shadow Controls ---
  if (shadowToggle) shadowToggle.checked = settings.dropShadowEnabled;
  if (shadowColorPicker) shadowColorPicker.value = settings.shadowColor;

  if (shadowBlurSlider) shadowBlurSlider.value = settings.shadowBlur.toString();
  if (shadowBlurValue) shadowBlurValue.textContent = settings.shadowBlur.toString();

  if (shadowOffsetXSlider) shadowOffsetXSlider.value = settings.shadowOffsetX.toString();
  if (shadowOffsetXValue) shadowOffsetXValue.textContent = settings.shadowOffsetX.toString();

  if (shadowOffsetYSlider) shadowOffsetYSlider.value = settings.shadowOffsetY.toString();
  if (shadowOffsetYValue) shadowOffsetYValue.textContent = settings.shadowOffsetY.toString();

  if (shadowOpacitySlider) shadowOpacitySlider.value = String(settings.shadowOpacity * 100);
  if (shadowOpacityValue)
    shadowOpacityValue.textContent = Math.round(settings.shadowOpacity * 100).toString();

  const shadowSpread = settings.shadowSpread ?? 0;
  if (shadowSpreadSlider) shadowSpreadSlider.value = shadowSpread.toString();
  if (shadowSpreadValue) shadowSpreadValue.textContent = shadowSpread.toString();
}

/**
 * Resets all image transformation settings to their default values.
 * This function is typically called when the user clicks a "Reset Transform" button.
 * It programmatically sets the value of each transform-related slider and then
 * dispatches an `input` event to ensure that the corresponding event listeners
 * update the application state and redraw the canvas.
 * @returns {void}
 */
export function resetTransformValues(): void {
  // Reset scale controls
  if (imageScaleXSlider) {
    imageScaleXSlider.value = '100';
    if (imageScaleXValue) imageScaleXValue.textContent = '100';
    imageScaleXSlider.dispatchEvent(new Event('input', { bubbles: true }));
  }
  if (imageScaleYSlider) {
    imageScaleYSlider.value = '100';
    if (imageScaleYValue) imageScaleYValue.textContent = '100';
    imageScaleYSlider.dispatchEvent(new Event('input', { bubbles: true }));
  }

  // Reset offset controls
  if (imageOffsetXSlider) {
    imageOffsetXSlider.value = '0';
    if (imageOffsetXValue) imageOffsetXValue.textContent = '0';
    imageOffsetXSlider.dispatchEvent(new Event('input', { bubbles: true }));
  }
  if (imageOffsetYSlider) {
    imageOffsetYSlider.value = '0';
    if (imageOffsetYValue) imageOffsetYValue.textContent = '0';
    imageOffsetYSlider.dispatchEvent(new Event('input', { bubbles: true }));
  }

  // Reset skew controls
  if (imageSkewXSlider) {
    imageSkewXSlider.value = '0';
    if (imageSkewXValue) imageSkewXValue.textContent = '0';
    imageSkewXSlider.dispatchEvent(new Event('input', { bubbles: true }));
  }
  if (imageSkewYSlider) {
    imageSkewYSlider.value = '0';
    if (imageSkewYValue) imageSkewYValue.textContent = '0';
    imageSkewYSlider.dispatchEvent(new Event('input', { bubbles: true }));
  }
  if (imageSkewZSlider) {
    imageSkewZSlider.value = '0';
    if (imageSkewZValue) imageSkewZValue.textContent = '0';
    imageSkewZSlider.dispatchEvent(new Event('input', { bubbles: true }));
  }

  // Reset rotation control
  if (imageRotationSlider) {
    imageRotationSlider.value = '0';
    if (imageRotationValue) imageRotationValue.textContent = '0';
    imageRotationSlider.dispatchEvent(new Event('input', { bubbles: true }));
  }
}

/**
 * Processes a file selected by the user, either through a file input or drag-and-drop.
 * It validates that the file is an image, displays its name, and uses a FileReader to
 * load the image data. Once loaded, it updates the application state with the new image
 * and triggers a redraw of the folder icon.
 *
 * @param {File | null} file - The file to be processed. This can be `null` if no file was selected.
 * @returns {void}
 */
export function handleFile(file: File | null): void {
  if (!file) {
    setMessage('No file provided.', 'error');
    return;
  }
  if (!file.type.startsWith('image/')) {
    setMessage('❌ Please select/drop an image file.', 'error');
    if (fileNameDisplay) fileNameDisplay.textContent = 'No file chosen';
    if (imageInput) imageInput.value = '';
    return;
  }

  if (fileNameDisplay) fileNameDisplay.textContent = file.name;
  setMessage('⏳ Loading image...', 'info');

  const reader = new FileReader();
  reader.onload = (e) => {
    const img = new Image();
    img.onload = () => {
      // The result will be a data URL, we need the base64 part
      const base64Data = (e.target!.result as string).split(',')[1];
      setLoadedImage(img, base64Data);
      setMessage('✅ Image loaded. Generating icon...', 'success');
      drawFolderIcon(); // Redraw the canvas with the new image
    };
    img.onerror = () => {
      setMessage('❌ Error loading image data.', 'error');
      if (fileNameDisplay) fileNameDisplay.textContent = 'No file chosen';
      resetLoadedImage();
    };
    img.src = e.target!.result as string;
  };
  reader.onerror = () => {
    setMessage('❌ Error reading file.', 'error');
    if (fileNameDisplay) fileNameDisplay.textContent = 'No file chosen';
  };
  reader.readAsDataURL(file);
}
