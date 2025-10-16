// Import GSAP for smooth animations
import { gsap } from 'gsap';
import { setMessage } from './utils.ts';
import { renderGradientStopsUI } from './gradients.ts';
import {
  imageInput,
  fileNameDisplay,
  canvas,
  messageArea,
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
  iconShapeSelect,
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
  shadowToggle,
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
} from './dom-elements.ts';
export {
  imageInput,
  fileNameDisplay,
  canvas,
  messageArea,
  canvasPlaceholder,
  canvasOverlay,
  dropZone,
  downloadButton,
  downloadButtonText,
  downloadSpinner,
  downloadSize,
  downloadFormat,
  downloadLink,
  customPresetsContainer,
  customPresetsList,
  shadowPreview,
  shadowToggle,
} from './dom-elements.ts';
import { drawFolderIcon } from './drawing.ts';
import { getSettings, resetLoadedImage, setLoadedImage, updateSettings } from './state.ts';

/**
 * Animates the canvas entrance using GSAP.
 * Fades and scales the canvas into view.
 */
export function animateCanvasIn() {
  if (canvas) {
    gsap.fromTo(
      canvas,
      { opacity: 0, scale: 0.95 },
      { opacity: 1, scale: 1, duration: 0.6, ease: 'power2.out' }
    );
  }
}

/**
 * Animates the message area entrance using GSAP.
 * Slides up and fades in the message area.
 */
export function animateMessageArea() {
  if (messageArea) {
    gsap.fromTo(
      messageArea,
      { y: 20, opacity: 0 },
      { y: 0, opacity: 1, duration: 0.5, ease: 'power2.out' }
    );
  }
}

/**
 * Updates all UI controls (sliders, color pickers, etc.) to reflect the current state.
 * This function is crucial for ensuring the UI is in sync with the underlying settings object,
 * especially after loading a preset or resetting values.
 */
export function updateControlsFromState() {
  const settings = getSettings();

  // Shape controls
  if (iconShapeSelect) iconShapeSelect.value = settings.iconShape;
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

  // Colors - Render dynamic UI
  renderGradientStopsUI('front');
  renderGradientStopsUI('back');
  renderGradientStopsUI('border');

  // Gradient controls
  if (frontGradientAngle) frontGradientAngle.value = settings.frontGradientAngle.toString();
  if (frontGradientAngleValue) frontGradientAngleValue.textContent = `${settings.frontGradientAngle}°`;
  if (frontGradientSpread) frontGradientSpread.value = settings.frontGradientSpread.toString();
  if (frontGradientSpreadValue) frontGradientSpreadValue.textContent = `${settings.frontGradientSpread}%`;
  if (frontGradientOffsetY) frontGradientOffsetY.value = settings.frontGradientOffsetY.toString();
  if (frontGradientOffsetYValue) frontGradientOffsetYValue.textContent = `${settings.frontGradientOffsetY}px`;

  if (backGradientAngle) backGradientAngle.value = settings.backGradientAngle.toString();
  if (backGradientAngleValue) backGradientAngleValue.textContent = `${settings.backGradientAngle}°`;
  if (backGradientSpread) backGradientSpread.value = settings.backGradientSpread.toString();
  if (backGradientSpreadValue) backGradientSpreadValue.textContent = `${settings.backGradientSpread}%`;
  if (backGradientOffsetY) backGradientOffsetY.value = settings.backGradientOffsetY.toString();
  if (backGradientOffsetYValue) backGradientOffsetYValue.textContent = `${settings.backGradientOffsetY}px`;

  if (borderGradientAngle) borderGradientAngle.value = settings.borderGradientAngle.toString();
  if (borderGradientAngleValue) borderGradientAngleValue.textContent = `${settings.borderGradientAngle}°`;
  if (borderGradientSpread) borderGradientSpread.value = settings.borderGradientSpread.toString();
  if (borderGradientSpreadValue) borderGradientSpreadValue.textContent = `${settings.borderGradientSpread}%`;
  if (borderGradientOffsetY) borderGradientOffsetY.value = settings.borderGradientOffsetY.toString();
  if (borderGradientOffsetYValue) borderGradientOffsetYValue.textContent = `${settings.borderGradientOffsetY}px`;

  // Image & effects
  if (highlightStrengthSlider) highlightStrengthSlider.value = String(settings.highlightStrength * 100);
  if (highlightStrengthValue) highlightStrengthValue.textContent = Math.round(settings.highlightStrength * 100).toString();
  if (imageOpacitySlider) imageOpacitySlider.value = String(settings.currentImageOpacity * 100);
  if (imageOpacityValue) imageOpacityValue.textContent = Math.round(settings.currentImageOpacity * 100).toString();
  if (imageFitSelect) imageFitSelect.value = settings.imageFit;
  if (blendModeSelect) blendModeSelect.value = settings.currentBlendMode;

  // Image filter controls
  if (imageBlurSlider) imageBlurSlider.value = (settings.imageBlur ?? 0).toString();
  if (imageBlurValue) imageBlurValue.textContent = (settings.imageBlur ?? 0).toString();
  if (imageBrightnessSlider) imageBrightnessSlider.value = (settings.imageBrightness ?? 100).toString();
  if (imageBrightnessValue) imageBrightnessValue.textContent = (settings.imageBrightness ?? 100).toString();
  if (imageContrastSlider) imageContrastSlider.value = (settings.imageContrast ?? 100).toString();
  if (imageContrastValue) imageContrastValue.textContent = (settings.imageContrast ?? 100).toString();
  if (imageSaturationSlider) imageSaturationSlider.value = (settings.imageSaturation ?? 100).toString();
  if (imageSaturationValue) imageSaturationValue.textContent = (settings.imageSaturation ?? 100).toString();

  // Image transform controls
  if (imageScaleXSlider) imageScaleXSlider.value = (settings.imageScaleX ?? 100).toString();
  if (imageScaleXValue) imageScaleXValue.textContent = (settings.imageScaleX ?? 100).toString();
  if (imageScaleYSlider) imageScaleYSlider.value = (settings.imageScaleY ?? 100).toString();
  if (imageScaleYValue) imageScaleYValue.textContent = (settings.imageScaleY ?? 100).toString();
  if (imageOffsetXSlider) imageOffsetXSlider.value = (settings.imageOffsetX ?? 0).toString();
  if (imageOffsetXValue) imageOffsetXValue.textContent = (settings.imageOffsetX ?? 0).toString();
  if (imageOffsetYSlider) imageOffsetYSlider.value = (settings.imageOffsetY ?? 0).toString();
  if (imageOffsetYValue) imageOffsetYValue.textContent = (settings.imageOffsetY ?? 0).toString();
  if (imageSkewXSlider) imageSkewXSlider.value = (settings.imageSkewX ?? 0).toString();
  if (imageSkewXValue) imageSkewXValue.textContent = (settings.imageSkewX ?? 0).toString();
  if (imageSkewYSlider) imageSkewYSlider.value = (settings.imageSkewY ?? 0).toString();
  if (imageSkewYValue) imageSkewYValue.textContent = (settings.imageSkewY ?? 0).toString();
  if (imageSkewZSlider) imageSkewZSlider.value = (settings.imageSkewZ ?? 0).toString();
  if (imageSkewZValue) imageSkewZValue.textContent = (settings.imageSkewZ ?? 0).toString();
  if (imageRotationSlider) imageRotationSlider.value = (settings.imageRotation ?? 0).toString();
  if (imageRotationValue) imageRotationValue.textContent = (settings.imageRotation ?? 0).toString();

  // Shadow controls
  if (shadowToggle) shadowToggle.checked = settings.dropShadowEnabled;
  if (shadowColorPicker) shadowColorPicker.value = settings.shadowColor;
  if (shadowBlurSlider) shadowBlurSlider.value = settings.shadowBlur.toString();
  if (shadowBlurValue) shadowBlurValue.textContent = settings.shadowBlur.toString();
  if (shadowOffsetXSlider) shadowOffsetXSlider.value = settings.shadowOffsetX.toString();
  if (shadowOffsetXValue) shadowOffsetXValue.textContent = settings.shadowOffsetX.toString();
  if (shadowOffsetYSlider) shadowOffsetYSlider.value = settings.shadowOffsetY.toString();
  if (shadowOffsetYValue) shadowOffsetYValue.textContent = settings.shadowOffsetY.toString();
  if (shadowOpacitySlider) shadowOpacitySlider.value = String(settings.shadowOpacity * 100);
  if (shadowOpacityValue) shadowOpacityValue.textContent = Math.round(settings.shadowOpacity * 100).toString();
  if (shadowSpreadSlider) shadowSpreadSlider.value = (settings.shadowSpread ?? 0).toString();
  if (shadowSpreadValue) shadowSpreadValue.textContent = (settings.shadowSpread ?? 0).toString();
}

/**
 * Resets all image transform-related settings to their default values.
 * It updates the settings object, refreshes the UI controls, and redraws the icon.
 */
export function resetTransformValues() {
  const defaults = {
    imageScaleX: 100,
    imageScaleY: 100,
    imageOffsetX: 0,
    imageOffsetY: 0,
    imageSkewX: 0,
    imageSkewY: 0,
    imageSkewZ: 0,
    imageRotation: 0,
  };
  updateSettings(defaults);
  updateControlsFromState();
  drawFolderIcon();
}

/**
 * Handles the file input (from selection or drag-and-drop).
 * It validates the file type, reads the image data, and triggers the icon generation process.
 * @param {File | null} file - The file to be processed. Can be null if no file is selected.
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
      setLoadedImage(img, (e.target!.result as string).split(',')[1]);
      setMessage('✅ Image loaded. Generating icon...', 'success');
      drawFolderIcon();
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