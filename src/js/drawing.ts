// Drawing Functions
// Contains all canvas drawing logic for the folder icon generator
import { canvas, ctx } from './dom-elements.js';
import { settings, loadedImage, TAB_HEIGHT, BACK_PANEL_INSET } from './state.js';
import { setMessage, hexToRgba } from './utils.js';
import { renderGradientStopsUI } from './gradients.js';
import { drawTextOverlay } from './text-overlay.js';
import { drawBadge } from './badge.js';
<<<<<<< HEAD

// --- Shape Definitions ---

/**
 * Defines the path for the back part of the standard folder icon.
 * @param {CanvasRenderingContext2D} ctx - The canvas rendering context.
 * @param {number} width - The width of the drawing area.
 * @param {number} height - The height of the drawing area.
 */
function defineFolderBackPath(ctx, width, height) {
  const settings = getSettings();
  const backWidth = width - BACK_PANEL_INSET;
  const backHeight = height - BACK_PANEL_INSET;
  const cornerRadius = Math.min(settings.cornerRadius, backWidth / 4, backHeight / 4);
  ctx.beginPath();
  ctx.roundRect(BACK_PANEL_INSET, BACK_PANEL_INSET, backWidth, backHeight, cornerRadius);
}

/**
 * Defines the path for the front part of the standard folder icon, including the tab.
 * @param {CanvasRenderingContext2D} ctx - The canvas rendering context.
 * @param {number} width - The width of the drawing area.
 * @param {number} height - The height of the drawing area.
 */
function defineFolderFrontPath(ctx, width, height) {
  const settings = getSettings();
  const frontHeight = height - settings.frontPartOffsetY;
  const cornerRadius = Math.min(settings.cornerRadius, width / 4, frontHeight / 4);
  const tabWidth = Math.min(settings.dynamicTabWidth, width * 0.8);
  const tabOffset = Math.min(settings.dynamicTabOffset, width - tabWidth);
  ctx.beginPath();
  ctx.roundRect(0, settings.frontPartOffsetY, width, frontHeight, cornerRadius);
  const tabY = settings.frontPartOffsetY - TAB_HEIGHT;
  const tabCornerRadius = Math.min(cornerRadius / 2, TAB_HEIGHT / 2);
  if (tabY >= 0 && tabOffset + tabWidth <= width) {
    ctx.roundRect(tabOffset, tabY, tabWidth, TAB_HEIGHT + cornerRadius, [tabCornerRadius, tabCornerRadius, 0, 0]);
  }
}

/**
 * Defines the path for the back part (main casing) of the hard drive icon.
 * @param {CanvasRenderingContext2D} ctx - The canvas rendering context.
 * @param {number} width - The width of the drawing area.
 * @param {number} height - The height of the drawing area.
 */
function defineHardDriveBackPath(ctx, width, height) {
    const settings = getSettings();
    const cornerRadius = Math.min(settings.cornerRadius, width / 2, height / 2);
    ctx.beginPath();
    ctx.roundRect(0, 0, width, height, cornerRadius);
}

/**
 * Defines the path for the front part (platter) of the hard drive icon.
 * @param {CanvasRenderingContext2D} ctx - The canvas rendering context.
 * @param {number} width - The width of the drawing area.
 * @param {number} height - The height of the drawing area.
 */
function defineHardDriveFrontPath(ctx, width, height) {
    const settings = getSettings();
    const inset = width * 0.1;
    const frontWidth = width - inset * 2;
    const frontHeight = height - inset * 2;
    const cornerRadius = Math.min(settings.cornerRadius * 0.75, frontWidth / 2, frontHeight / 2);
    ctx.beginPath();
    ctx.roundRect(inset, inset, frontWidth, frontHeight, cornerRadius);
}

/**
 * Defines the path for the back part (body) of the USB stick icon.
 * @param {CanvasRenderingContext2D} ctx - The canvas rendering context.
 * @param {number} width - The width of the drawing area.
 * @param {number} height - The height of the drawing area.
 */
function defineUsbStickBackPath(ctx, width, height) {
    const settings = getSettings();
    const bodyWidth = width * 0.7;
    const bodyHeight = height;
    const cornerRadius = Math.min(settings.cornerRadius, bodyWidth / 2, bodyHeight / 2);
    ctx.beginPath();
    ctx.roundRect(width - bodyWidth, 0, bodyWidth, bodyHeight, cornerRadius);
}

/**
 * Defines the path for the front part (connector) of the USB stick icon.
 * @param {CanvasRenderingContext2D} ctx - The canvas rendering context.
 * @param {number} width - The width of the drawing area.
 * @param {number} height - The height of the drawing area.
 */
function defineUsbStickFrontPath(ctx, width, height) {
    const connectorWidth = width * 0.35;
    const connectorHeight = height * 0.6;
    const connectorY = (height - connectorHeight) / 2;
    ctx.beginPath();
    ctx.rect(0, connectorY, connectorWidth, connectorHeight);
}

/**
 * Defines the path for the back part (main casing) of the network drive icon.
 * @param {CanvasRenderingContext2D} ctx - The canvas rendering context.
 * @param {number} width - The width of the drawing area.
 * @param {number} height - The height of the drawing area.
 */
function defineNetworkDriveBackPath(ctx, width, height) {
    const settings = getSettings();
    const cornerRadius = Math.min(settings.cornerRadius, width / 2, height / 2);
    ctx.beginPath();
    ctx.roundRect(0, 0, width, height, cornerRadius);
}

/**
 * Defines the path for the front part of the network drive icon, including an indicator light.
 * @param {CanvasRenderingContext2D} ctx - The canvas rendering context.
 * @param {number} width - The width of the drawing area.
 * @param {number} height - The height of the drawing area.
 */
function defineNetworkDriveFrontPath(ctx, width, height) {
    const settings = getSettings();
    const inset = width * 0.15;
    const frontWidth = width - inset * 2;
    const frontHeight = height - inset * 2;
    const cornerRadius = Math.min(settings.cornerRadius * 0.5, frontWidth / 2, frontHeight / 2);
    ctx.beginPath();
    ctx.roundRect(inset, inset, frontWidth, frontHeight, cornerRadius);
    // Add indicator light
    const lightRadius = width * 0.05;
    ctx.moveTo(width - inset - lightRadius * 2, inset + lightRadius * 1.5 + lightRadius);
    ctx.arc(width - inset - lightRadius, inset + lightRadius * 1.5, lightRadius, 0, Math.PI * 2);
}

// --- Path Dispatchers ---

/**
 * Calls the appropriate path definition function for the icon's back part based on the current shape setting.
 * @param {CanvasRenderingContext2D} ctx - The canvas rendering context.
 * @param {number} width - The width of the drawing area.
 * @param {number} height - The height of the drawing area.
 */
function dispatchBackPath(ctx, width, height) {
    const { iconShape } = getSettings();
    switch (iconShape) {
        case 'hard-drive':
            defineHardDriveBackPath(ctx, width, height);
            break;
        case 'usb-stick':
            defineUsbStickBackPath(ctx, width, height);
            break;
        case 'network-drive':
            defineNetworkDriveBackPath(ctx, width, height);
            break;
        case 'folder':
        default:
            defineFolderBackPath(ctx, width, height);
            break;
    }
}

/**
 * Calls the appropriate path definition function for the icon's front part based on the current shape setting.
 * @param {CanvasRenderingContext2D} ctx - The canvas rendering context.
 * @param {number} width - The width of the drawing area.
 * @param {number} height - The height of the drawing area.
 */
function dispatchFrontPath(ctx, width, height) {
    const { iconShape } = getSettings();
    switch (iconShape) {
        case 'hard-drive':
            defineHardDriveFrontPath(ctx, width, height);
            break;
        case 'usb-stick':
            defineUsbStickFrontPath(ctx, width, height);
            break;
        case 'network-drive':
            defineNetworkDriveFrontPath(ctx, width, height);
            break;
        case 'folder':
        default:
            defineFolderFrontPath(ctx, width, height);
            break;
    }
}


// --- Core Drawing Logic ---

/**
 * Main function to draw the complete folder icon on the canvas.
 * This function orchestrates the entire rendering process. It sets up the canvas,
 * calculates dimensions, and then draws the back and front parts of the folder,
 * including gradients, borders, shadows, and any clipped background image.
 * It also triggers the drawing of text and badge overlays.
 * Finally, it generates a data URL for downloading the created icon.
 */
export function drawFolderIcon() {
  if (!ctx || !canvas) {
    console.error('Canvas or context not available');
    return;
=======
// Canvas control functions
export function showCanvas() {
  const canvasPlaceholder = document.getElementById('canvasPlaceholder');
  const canvasOverlay = document.getElementById('canvasOverlay');
  if (canvas) canvas.classList.remove('hidden');
  if (canvasPlaceholder) canvasPlaceholder.classList.add('hidden');
  // Make overlay available for drag feedback but keep it transparent
  if (canvasOverlay) {
    canvasOverlay.classList.remove('hidden');
    canvasOverlay.style.opacity = '0';
  }
}
export function hideCanvas() {
  const canvasPlaceholder = document.getElementById('canvasPlaceholder');
  const canvasOverlay = document.getElementById('canvasOverlay');
  if (canvas) canvas.classList.add('hidden');
  if (canvasPlaceholder) canvasPlaceholder.classList.remove('hidden');
  if (canvasOverlay) {
    canvasOverlay.classList.add('hidden');
    canvasOverlay.style.opacity = '0';
>>>>>>> main
  }
}
<<<<<<< HEAD

/**
 * Fills the current path on the context with a solid color or a gradient.
 * @param {CanvasRenderingContext2D} ctx - The canvas rendering context.
 * @param {('front'|'back'|'border')} type - The type of part being filled, to access correct settings.
 * @param {number} width - The width of the drawing area for gradient calculation.
 * @param {number} height - The height of the drawing area for gradient calculation.
 */
function fillCurrentPath(ctx, type, width, height) {
    const settings = getSettings();
    const gradientStops = settings[`${type}GradientStops`];
    if (gradientStops && gradientStops.length > 1) {
        const offsetY = ((settings[`${type}GradientOffsetY`] || 0) * height) / 100;
        const gradPoints = getGradientPoints(settings[`${type}GradientAngle`], width, height, settings[`${type}GradientSpread`], offsetY);
        const grad = ctx.createLinearGradient(gradPoints.x0, gradPoints.y0, gradPoints.x1, gradPoints.y1);
        gradientStops.forEach((color, idx, arr) => {
            grad.addColorStop(idx / (arr.length - 1 || 1), color);
        });
        ctx.fillStyle = grad;
    } else {
        ctx.fillStyle = (gradientStops && gradientStops[0]) || (type === 'back' ? '#313244' : '#45475a');
    }
    ctx.fill();
}

/**
 * Strokes the current path on the context, applying border color/gradient and highlight.
 * @param {CanvasRenderingContext2D} ctx - The canvas rendering context.
 * @param {number} width - The width of the drawing area for gradient calculation.
 * @param {number} height - The height of the drawing area for gradient calculation.
 */
function strokeCurrentPath(ctx, width, height) {
    const settings = getSettings();
    if (settings.borderWidth <= 0) return;
    ctx.lineWidth = settings.borderWidth;
    if (settings.borderGradientStops && settings.borderGradientStops.length > 1) {
        const offsetY = ((settings.borderGradientOffsetY || 0) * height) / 100;
        const gradPoints = getGradientPoints(settings.borderGradientAngle, width, height, settings.borderGradientSpread, offsetY);
        const grad = ctx.createLinearGradient(gradPoints.x0, gradPoints.y0, gradPoints.x1, gradPoints.y1);
        settings.borderGradientStops.forEach((color, idx, arr) => {
            grad.addColorStop(idx / (arr.length - 1 || 1), color);
        });
        ctx.strokeStyle = grad;
    } else {
        ctx.strokeStyle = settings.borderGradientStops[0] || '#cba6f7';
    }
    ctx.stroke();

    if (settings.highlightStrength > 0 && settings.borderWidth > 1) {
        ctx.lineWidth = Math.max(1, settings.borderWidth / 3);
        ctx.strokeStyle = `rgba(255, 255, 255, ${settings.highlightStrength})`;
        ctx.stroke();
    }
}

/**
 * Calculates the start and end points for a linear gradient.
 * @param {number} angle - The gradient angle in degrees.
 * @param {number} width - The width of the area.
 * @param {number} height - The height of the area.
 * @param {number} [spread=100] - The spread of the gradient as a percentage.
 * @param {number} [offsetY=0] - The vertical offset in pixels.
 * @returns {{x0: number, y0: number, x1: number, y1: number}} The start and end points.
 */
=======
// Download button state management
export function showDownloadLoading() {
  const downloadButton = document.getElementById('downloadButton');
  const downloadButtonText = document.getElementById('downloadButtonText');
  const downloadSpinner = document.getElementById('downloadSpinner');
  if (downloadButton) downloadButton.disabled = true;
  if (downloadButtonText) downloadButtonText.style.opacity = '0';
  if (downloadSpinner) downloadSpinner.classList.add('active');
}
export function hideDownloadLoading() {
  const downloadButton = document.getElementById('downloadButton');
  const downloadButtonText = document.getElementById('downloadButtonText');
  const downloadSpinner = document.getElementById('downloadSpinner');
  if (downloadButton) downloadButton.disabled = false;
  if (downloadButtonText) downloadButtonText.style.opacity = '1';
  if (downloadSpinner) downloadSpinner.classList.remove('active');
}
// Helper function to get gradient points based on angle, spread, and offset
>>>>>>> main
function getGradientPoints(angle, width, height, spread = 100, offsetY = 0) {
  const radians = (angle * Math.PI) / 180;
  const cos = Math.cos(radians);
  const sin = Math.sin(radians);
  // Base diagonal length
  const diagonal = Math.sqrt(width * width + height * height);
  const length = (diagonal * spread) / 100;
  // Center point with Y offset
  const centerX = width / 2;
  const centerY = height / 2 + offsetY;
  // Calculate start and end points
  const halfLength = length / 2;
  const x0 = centerX - cos * halfLength;
  const y0 = centerY - sin * halfLength;
  const x1 = centerX + cos * halfLength;
  const y1 = centerY + sin * halfLength;
  return { x0, y0, x1, y1 };
}
<<<<<<< HEAD

/**
 * Draws a user-provided image onto the canvas, clipped to a specified path.
 * This function handles image fitting, transformations, and filters.
 * @param {CanvasRenderingContext2D} ctx - The main canvas rendering context.
 * @param {HTMLImageElement | null} image - The image to draw.
 * @param {number} pathWidth - The width of the clipping path area.
 * @param {number} pathHeight - The height of the clipping path area.
 * @param {Function} clipPathFn - A function that defines the clipping path.
 */
=======
// Define the path for the folder's back part
function defineFolderBackPath(ctx, width, height) {
  const backWidth = width - BACK_PANEL_INSET;
  const backHeight = height - BACK_PANEL_INSET;
  const cornerRadius = Math.min(settings.cornerRadius, backWidth / 4, backHeight / 4);
  ctx.beginPath();
  ctx.roundRect(BACK_PANEL_INSET, BACK_PANEL_INSET, backWidth, backHeight, cornerRadius);
}
// Define the path for the folder's front part
function defineFolderFrontPath(ctx, width, height) {
  const frontHeight = height - settings.frontPartOffsetY;
  const cornerRadius = Math.min(settings.cornerRadius, width / 4, frontHeight / 4);
  const tabWidth = Math.min(settings.dynamicTabWidth, width * 0.8);
  const tabOffset = Math.min(settings.dynamicTabOffset, width - tabWidth);
  ctx.beginPath();
  // Main body of the folder (rounded rectangle)
  ctx.roundRect(0, settings.frontPartOffsetY, width, frontHeight, cornerRadius);
  // Tab on the front part
  const tabX = tabOffset;
  const tabY = settings.frontPartOffsetY - TAB_HEIGHT;
  const tabCornerRadius = Math.min(cornerRadius / 2, TAB_HEIGHT / 2);
  // Only draw tab if it fits within bounds
  if (tabY >= 0 && tabX + tabWidth <= width) {
    ctx.roundRect(tabX, tabY, tabWidth, TAB_HEIGHT + cornerRadius, [
      tabCornerRadius,
      tabCornerRadius,
      0,
      0,
    ]);
  }
}
// Draw image clipped to a specific path
// Note: Image blending modes are applied when this is called
// The image is always drawn on top of folder backgrounds for proper layering
>>>>>>> main
function drawClippedImage(ctx, image, pathWidth, pathHeight, clipPathFn) {
  if (!image || !settings.currentImageOpacity || settings.currentImageOpacity === 0) return;
  // Create offscreen canvas for applying filters
  const offscreenCanvas = document.createElement('canvas');
  offscreenCanvas.width = pathWidth;
  offscreenCanvas.height = pathHeight;
  const offscreenCtx = offscreenCanvas.getContext('2d');
  // Calculate scaling and positioning
  let dx = 0,
    dy = 0,
    dWidth = pathWidth,
    dHeight = pathHeight;
  let sx = 0,
    sy = 0,
    sWidth = image.width,
    sHeight = image.height;
  const imgAspect = image.width / image.height;
  const areaAspect = pathWidth / pathHeight;
  if (settings.imageFit === 'cover') {
    if (imgAspect > areaAspect) {
      sHeight = image.height;
      sWidth = sHeight * areaAspect;
      sx = (image.width - sWidth) / 2;
    } else {
      sWidth = image.width;
      sHeight = sWidth / areaAspect;
      sy = (image.height - sHeight) / 2;
    }
  } else if (settings.imageFit === 'contain') {
    if (imgAspect > areaAspect) {
      dWidth = pathWidth;
      dHeight = dWidth / imgAspect;
      dy = (pathHeight - dHeight) / 2;
    } else {
      dHeight = pathHeight;
      dWidth = dHeight * imgAspect;
      dx = (pathWidth - dWidth) / 2;
    }
  }
  if (dWidth > 0 && dHeight > 0 && sWidth > 0 && sHeight > 0) {
    // Apply filters to offscreen canvas
    const blur = settings.imageBlur || 0;
    const brightness = settings.imageBrightness || 100;
    const contrast = settings.imageContrast || 100;
    const saturation = settings.imageSaturation || 100;
    const highlight = settings.highlightStrength ? settings.highlightStrength * 100 : 0;
    let filterString = '';
    if (blur > 0) filterString += `blur(${blur}px) `;
    if (brightness !== 100) filterString += `brightness(${brightness}%) `;
    if (contrast !== 100) filterString += `contrast(${contrast}%) `;
    if (saturation !== 100) filterString += `saturate(${saturation}%) `;
    if (highlight !== 0) {
      const highlightBrightness = 100 + highlight * 0.5;
      filterString += `brightness(${highlightBrightness}%) `;
    }
    offscreenCtx.filter = filterString.trim() || 'none';
    // Apply user transforms to offscreen context
    offscreenCtx.save();
    offscreenCtx.translate(dx + dWidth / 2, dy + dHeight / 2);
    const scaleX = (settings.imageScaleX || 100) / 100;
    const scaleY = (settings.imageScaleY || 100) / 100;
    offscreenCtx.scale(scaleX, scaleY);
    offscreenCtx.rotate(((settings.imageRotation || 0) * Math.PI) / 180);
    offscreenCtx.transform(
      1,
      Math.tan(((settings.imageSkewY || 0) * Math.PI) / 180),
      Math.tan(((settings.imageSkewX || 0) * Math.PI) / 180),
      1,
      0,
      0
    );
    const taper = settings.imageSkewZ || 0;
    offscreenCtx.translate(settings.imageOffsetX || 0, settings.imageOffsetY || 0);
    if (taper !== 0) {
      // Improved taper effect with smoother rendering
      const strips = 200; // Increased from 80 for smoother result
      const fitWidth = dWidth;
      const fitHeight = dHeight;
      const halfTaperPx = (((taper / 100) * fitWidth) / 2) * scaleX;
      const topWidth = fitWidth * scaleX + halfTaperPx;
      const bottomWidth = fitWidth * scaleX - halfTaperPx;

      // Enable high-quality rendering
      offscreenCtx.imageSmoothingEnabled = true;
      offscreenCtx.imageSmoothingQuality = 'high';

      for (let i = 0; i < strips; i++) {
        const t = i / (strips - 1);
        const nextT = (i + 1) / (strips - 1);

        // Use floating-point precision for smoother positioning
        const y = (-fitHeight * scaleY) / 2 + fitHeight * scaleY * t;
        const nextY = (-fitHeight * scaleY) / 2 + fitHeight * scaleY * nextT;
        const stripHeight = nextY - y;

        // Calculate width at this position with smooth interpolation
        const currLeft = -topWidth / 2 + (-bottomWidth / 2 - -topWidth / 2) * t;
        const currRight = topWidth / 2 + (bottomWidth / 2 - topWidth / 2) * t;
        const stripWidth = currRight - currLeft;

        // Source coordinates with sub-pixel precision
        const srcY = sy + sHeight * t;
        const srcH = sHeight / strips;

        // Slight overlap to prevent gaps
        const overlap = 0.5;
        const adjustedStripHeight = stripHeight + overlap;
        const adjustedY = y - overlap / 2;

        offscreenCtx.drawImage(
          image,
          sx,
          srcY,
          sWidth,
          srcH,
          currLeft,
          adjustedY,
          stripWidth,
          adjustedStripHeight
        );
      }
    } else {
      offscreenCtx.drawImage(
        image,
        sx,
        sy,
        sWidth,
        sHeight,
        (-dWidth * scaleX) / 2,
        (-dHeight * scaleY) / 2,
        dWidth * scaleX,
        dHeight * scaleY
      );
    }
    offscreenCtx.restore();
  }
  // Draw the filtered image to the main canvas with clipping
  // The image is ALWAYS drawn on top of the folder background (not between layers)
  // This ensures blend modes work correctly with the complete folder beneath
  ctx.save();
  clipPathFn(ctx, pathWidth, pathHeight);
  ctx.clip();

  // Apply the selected blend mode - all Canvas-compatible modes are supported
  ctx.globalCompositeOperation = settings.currentBlendMode || 'source-over';
  ctx.globalAlpha = settings.currentImageOpacity;
  ctx.drawImage(offscreenCanvas, 0, 0);

  // Reset to default composition for subsequent drawing
  ctx.globalCompositeOperation = 'source-over';
  ctx.globalAlpha = 1.0;
  ctx.restore();
}
// Update UI controls from current state
export function updateControlsFromState() {
  // Shape controls - with null checks
  const strokeWidthSlider = document.getElementById('strokeWidthSlider');
  const strokeWidthValue = document.getElementById('strokeWidthValue');
  const cornerRadiusSlider = document.getElementById('cornerRadiusSlider');
  const cornerRadiusValue = document.getElementById('cornerRadiusValue');
  const taperAmountSlider = document.getElementById('taperAmountSlider');
  const taperAmountValue = document.getElementById('taperAmountValue');
  const frontOffsetYSlider = document.getElementById('frontOffsetYSlider');
  const frontOffsetYValue = document.getElementById('frontOffsetYValue');
  const tabWidthSlider = document.getElementById('tabWidthSlider');
  const tabWidthValue = document.getElementById('tabWidthValue');
  const tabOffsetSlider = document.getElementById('tabOffsetSlider');
  const tabOffsetValue = document.getElementById('tabOffsetValue');
  if (strokeWidthSlider) strokeWidthSlider.value = settings.borderWidth;
  if (strokeWidthValue) strokeWidthValue.textContent = settings.borderWidth;
  if (cornerRadiusSlider) cornerRadiusSlider.value = settings.cornerRadius;
  if (cornerRadiusValue) cornerRadiusValue.textContent = settings.cornerRadius;
  if (taperAmountSlider) taperAmountSlider.value = settings.taperAmount;
  if (taperAmountValue) taperAmountValue.textContent = settings.taperAmount;
  if (frontOffsetYSlider) frontOffsetYSlider.value = settings.frontPartOffsetY;
  if (frontOffsetYValue) frontOffsetYValue.textContent = settings.frontPartOffsetY;
  if (tabWidthSlider) tabWidthSlider.value = settings.dynamicTabWidth;
  if (tabWidthValue) tabWidthValue.textContent = settings.dynamicTabWidth;
  if (tabOffsetSlider) tabOffsetSlider.value = settings.dynamicTabOffset;
  if (tabOffsetValue) tabOffsetValue.textContent = settings.dynamicTabOffset;
  // Colors - Render dynamic UI
  renderGradientStopsUI('front');
  renderGradientStopsUI('back');
  renderGradientStopsUI('border');
  // Gradient controls
  const frontGradientAngle = document.getElementById('frontGradientAngle');
  const frontGradientAngleValue = document.getElementById('frontGradientAngleValue');
  const frontGradientSpread = document.getElementById('frontGradientSpread');
  const frontGradientSpreadValue = document.getElementById('frontGradientSpreadValue');
  if (frontGradientAngle) {
    frontGradientAngle.value = settings.frontGradientAngle;
    if (frontGradientAngleValue)
      frontGradientAngleValue.textContent = settings.frontGradientAngle + '°';
  }
  if (frontGradientSpread) {
    frontGradientSpread.value = settings.frontGradientSpread;
    if (frontGradientSpreadValue)
      frontGradientSpreadValue.textContent = settings.frontGradientSpread + '%';
  }
  // Image & Effects controls
  const imageOpacitySlider = document.getElementById('imageOpacitySlider');
  const imageOpacityValue = document.getElementById('imageOpacityValue');
  const imageFitSelect = document.getElementById('imageFitSelect');
  const blendModeSelect = document.getElementById('blendModeSelect');
  const highlightStrengthSlider = document.getElementById('highlightStrengthSlider');
  const highlightStrengthValue = document.getElementById('highlightStrengthValue');
  if (imageOpacitySlider) imageOpacitySlider.value = settings.currentImageOpacity;
  if (imageOpacityValue)
    imageOpacityValue.textContent = Math.round(settings.currentImageOpacity * 100) + '%';
  if (imageFitSelect) imageFitSelect.value = settings.imageFit;
  if (blendModeSelect) blendModeSelect.value = settings.currentBlendMode;
  if (highlightStrengthSlider) highlightStrengthSlider.value = settings.highlightStrength;
  if (highlightStrengthValue)
    highlightStrengthValue.textContent = Math.round(settings.highlightStrength * 100) + '%';
  // Image filter controls
  const imageBlurSlider = document.getElementById('imageBlurSlider');
  const imageBlurValue = document.getElementById('imageBlurValue');
  const imageBrightnessSlider = document.getElementById('imageBrightnessSlider');
  const imageBrightnessValue = document.getElementById('imageBrightnessValue');
  const imageContrastSlider = document.getElementById('imageContrastSlider');
  const imageContrastValue = document.getElementById('imageContrastValue');
  const imageSaturationSlider = document.getElementById('imageSaturationSlider');
  const imageSaturationValue = document.getElementById('imageSaturationValue');
  if (imageBlurSlider) imageBlurSlider.value = settings.imageBlur;
  if (imageBlurValue) imageBlurValue.textContent = settings.imageBlur + 'px';
  if (imageBrightnessSlider) imageBrightnessSlider.value = settings.imageBrightness;
  if (imageBrightnessValue) imageBrightnessValue.textContent = settings.imageBrightness + '%';
  if (imageContrastSlider) imageContrastSlider.value = settings.imageContrast;
  if (imageContrastValue) imageContrastValue.textContent = settings.imageContrast + '%';
  if (imageSaturationSlider) imageSaturationSlider.value = settings.imageSaturation;
  if (imageSaturationValue) imageSaturationValue.textContent = settings.imageSaturation + '%';
  // Image transform controls
  const imageScaleXSlider = document.getElementById('imageScaleXSlider');
  const imageScaleXValue = document.getElementById('imageScaleXValue');
  const imageScaleYSlider = document.getElementById('imageScaleYSlider');
  const imageScaleYValue = document.getElementById('imageScaleYValue');
  const imageOffsetXSlider = document.getElementById('imageOffsetXSlider');
  const imageOffsetXValue = document.getElementById('imageOffsetXValue');
  const imageOffsetYSlider = document.getElementById('imageOffsetYSlider');
  const imageOffsetYValue = document.getElementById('imageOffsetYValue');
  const imageRotationSlider = document.getElementById('imageRotationSlider');
  const imageRotationValue = document.getElementById('imageRotationValue');
  if (imageScaleXSlider) imageScaleXSlider.value = settings.imageScaleX;
  if (imageScaleXValue) imageScaleXValue.textContent = settings.imageScaleX + '%';
  if (imageScaleYSlider) imageScaleYSlider.value = settings.imageScaleY;
  if (imageScaleYValue) imageScaleYValue.textContent = settings.imageScaleY + '%';
  if (imageOffsetXSlider) imageOffsetXSlider.value = settings.imageOffsetX;
  if (imageOffsetXValue) imageOffsetXValue.textContent = settings.imageOffsetX + 'px';
  if (imageOffsetYSlider) imageOffsetYSlider.value = settings.imageOffsetY;
  if (imageOffsetYValue) imageOffsetYValue.textContent = settings.imageOffsetY + 'px';
  if (imageRotationSlider) imageRotationSlider.value = settings.imageRotation;
  if (imageRotationValue) imageRotationValue.textContent = settings.imageRotation + '°';
  // Shadow controls
  const shadowToggle = document.getElementById('shadowToggle');
  if (shadowToggle) shadowToggle.checked = settings.dropShadowEnabled;
}
// Main drawing function
// Drawing order (bottom to top for proper layering):
// 1. Back panel gradient fill
// 2. Front panel gradient fill
// 3. Image (with blend mode) - ALWAYS ON TOP of both panels
// 4. Borders and shadows
// 5. Highlights
export function drawFolderIcon() {
  if (!ctx || !canvas) {
    console.error('Canvas or context not available');
    return;
  }
  showDownloadLoading();
  showCanvas();
  // Defer drawing to allow UI updates
  setTimeout(() => {
    try {
      // Enable image smoothing for better quality
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = 'high';
      const canvasWidth = canvas.width;
      const canvasHeight = canvas.height;
      // Calculate padding for shadow and border
      const maxShadowEffect = settings.dropShadowEnabled
        ? settings.shadowBlur +
          Math.max(Math.abs(settings.shadowOffsetX), Math.abs(settings.shadowOffsetY))
        : 0;
      const basePadding = settings.borderWidth > 0 ? settings.borderWidth : 2;
      const shadowPadding = Math.max(basePadding, maxShadowEffect + basePadding) * 1.5;
      const effW = canvasWidth - shadowPadding;
      const effH = canvasHeight - shadowPadding;
      // Center the drawing within the padded area
      const translateX = shadowPadding / 2;
      const translateY = shadowPadding / 2;
      ctx.clearRect(0, 0, canvasWidth, canvasHeight);
      ctx.save();
      ctx.translate(translateX, translateY);
      ctx.lineJoin = 'round';
      ctx.lineCap = 'round';
      // Shadow helper function - only clearShadow is needed now
      // STRATEGY: Use offscreen canvas to isolate blend modes from shadow compositing
      // 1. Draw folder + image with blend mode on offscreen canvas
      // 2. Draw shadow on main canvas
      // 3. Composite offscreen canvas (with blend modes) on top
      
      const offscreenCanvas = document.createElement('canvas');
      offscreenCanvas.width = canvas.width;
      offscreenCanvas.height = canvas.height;
      const offCtx = offscreenCanvas.getContext('2d')!;
      
      // Copy transformation state to offscreen context
      offCtx.translate(translateX, translateY);
      offCtx.lineJoin = 'round';
      offCtx.lineCap = 'round';

<<<<<<< HEAD
/**
 * Shows the main canvas and hides the placeholder.
 */
export function showCanvas() {
  const canvasPlaceholder = document.getElementById('canvasPlaceholder');
  const canvasOverlay = document.getElementById('canvasOverlay');
  if (canvas) canvas.classList.remove('hidden');
  if (canvasPlaceholder) canvasPlaceholder.classList.add('hidden');
  if (canvasOverlay) {
    canvasOverlay.classList.remove('hidden');
    canvasOverlay.style.opacity = '0';
  }
}
/**
 * Hides the main canvas and shows the placeholder.
 */
export function hideCanvas() {
  const canvasPlaceholder = document.getElementById('canvasPlaceholder');
  const canvasOverlay = document.getElementById('canvasOverlay');
  if (canvas) canvas.classList.add('hidden');
  if (canvasPlaceholder) canvasPlaceholder.classList.remove('hidden');
  if (canvasOverlay) {
    canvasOverlay.classList.add('hidden');
    canvasOverlay.style.opacity = '0';
  }
}
/**
 * Shows the loading state on the download button.
 */
export function showDownloadLoading() {
  const downloadButton = document.getElementById('downloadButton');
  const downloadButtonText = document.getElementById('downloadButtonText');
  const downloadSpinner = document.getElementById('downloadSpinner');
  if (downloadButton) downloadButton.disabled = true;
  if (downloadButtonText) downloadButtonText.style.opacity = '0';
  if (downloadSpinner) downloadSpinner.classList.add('active');
}
/**
 * Hides the loading state on the download button.
 */
export function hideDownloadLoading() {
  const downloadButton = document.getElementById('downloadButton');
  const downloadButtonText = document.getElementById('downloadButtonText');
  const downloadSpinner = document.getElementById('downloadSpinner');
  if (downloadButton) downloadButton.disabled = false;
  if (downloadButtonText) downloadButtonText.style.opacity = '1';
  if (downloadSpinner) downloadSpinner.classList.remove('active');
}
=======
      // STEP 1: Draw fills on offscreen canvas (no shadows)
      defineFolderBackPath(offCtx, effW, effH);
      if (settings.backGradientStops && settings.backGradientStops.length > 1) {
        const offsetY = ((settings.backGradientOffsetY || 0) * effH) / 100;
        const gradPoints = getGradientPoints(
          settings.backGradientAngle,
          effW,
          effH,
          settings.backGradientSpread,
          offsetY
        );
        const grad = offCtx.createLinearGradient(
          gradPoints.x0,
          gradPoints.y0,
          gradPoints.x1,
          gradPoints.y1
        );
        settings.backGradientStops.forEach((color, idx, arr) => {
          grad.addColorStop(idx / (arr.length - 1 || 1), color);
        });
        offCtx.fillStyle = grad;
      } else {
        offCtx.fillStyle = settings.backGradientStops[0] || '#313244';
      }
      offCtx.fill();

      defineFolderFrontPath(offCtx, effW, effH);
      if (settings.frontGradientStops && settings.frontGradientStops.length > 1) {
        const offsetY = ((settings.frontGradientOffsetY || 0) * effH) / 100;
        const gradPoints = getGradientPoints(
          settings.frontGradientAngle,
          effW,
          effH,
          settings.frontGradientSpread,
          offsetY
        );
        const grad = offCtx.createLinearGradient(
          gradPoints.x0,
          gradPoints.y0,
          gradPoints.x1,
          gradPoints.y1
        );
        settings.frontGradientStops.forEach((color, idx, arr) => {
          grad.addColorStop(idx / (arr.length - 1 || 1), color);
        });
        offCtx.fillStyle = grad;
      } else {
        offCtx.fillStyle = settings.frontGradientStops[0] || '#45475a';
      }
      offCtx.fill();

      // STEP 2: Draw image with blend mode on offscreen canvas
      drawClippedImage(offCtx, loadedImage, effW, effH, defineFolderFrontPath);

      // STEP 3: Draw borders on offscreen canvas (included in shadow)
      // Back part border
      defineFolderBackPath(offCtx, effW, effH);
      offCtx.lineWidth = settings.borderWidth;
      if (settings.borderWidth > 0) {
        if (settings.borderGradientStops && settings.borderGradientStops.length > 1) {
          const offsetY = ((settings.borderGradientOffsetY || 0) * effH) / 100;
          const gradPoints = getGradientPoints(
            settings.borderGradientAngle,
            effW,
            effH,
            settings.borderGradientSpread,
            offsetY
          );
          const grad = offCtx.createLinearGradient(
            gradPoints.x0,
            gradPoints.y0,
            gradPoints.x1,
            gradPoints.y1
          );
          settings.borderGradientStops.forEach((color, idx, arr) => {
            grad.addColorStop(idx / (arr.length - 1 || 1), color);
          });
          offCtx.strokeStyle = grad;
        } else {
          offCtx.strokeStyle = settings.borderGradientStops[0] || '#cba6f7';
        }
        offCtx.stroke();
      }
      // Draw highlight on back part
      if (settings.highlightStrength > 0 && settings.borderWidth > 1) {
        defineFolderBackPath(offCtx, effW, effH);
        offCtx.lineWidth = Math.max(1, settings.borderWidth / 3);
        offCtx.strokeStyle = `rgba(255, 255, 255, ${settings.highlightStrength})`;
        offCtx.stroke();
      }

      // Front part border
      defineFolderFrontPath(offCtx, effW, effH);
      offCtx.lineWidth = settings.borderWidth;
      if (settings.borderWidth > 0) {
        if (settings.borderGradientStops && settings.borderGradientStops.length > 1) {
          const offsetY = ((settings.borderGradientOffsetY || 0) * effH) / 100;
          const gradPoints = getGradientPoints(
            settings.borderGradientAngle,
            effW,
            effH,
            settings.borderGradientSpread,
            offsetY
          );
          const grad = offCtx.createLinearGradient(
            gradPoints.x0,
            gradPoints.y0,
            gradPoints.x1,
            gradPoints.y1
          );
          settings.borderGradientStops.forEach((color, idx, arr) => {
            grad.addColorStop(idx / (arr.length - 1 || 1), color);
          });
          offCtx.strokeStyle = grad;
        } else {
          offCtx.strokeStyle = settings.borderGradientStops[0] || '#cba6f7';
        }
        offCtx.stroke();
      }
      // Draw highlight on front part
      if (settings.highlightStrength > 0 && settings.borderWidth > 1) {
        defineFolderFrontPath(offCtx, effW, effH);
        offCtx.lineWidth = Math.max(1, settings.borderWidth / 3);
        offCtx.strokeStyle = `rgba(255, 255, 255, ${settings.highlightStrength})`;
        offCtx.stroke();
      }

      // STEP 5: Draw text overlay on offscreen canvas (after borders, before shadow composite)
      drawTextOverlay(offCtx, effW, effH);

      // STEP 6: Draw badge overlay on offscreen canvas (after text overlay)
      drawBadge(offCtx, effW, effH);

      // STEP 7: Composite to main canvas with shadow
      // Shadows in Canvas only work with paths/shapes, NOT with drawImage()
      // So we need to draw shadow shapes first, then composite content on top
      if (settings.dropShadowEnabled) {
        ctx.save();
        ctx.shadowColor = hexToRgba(settings.shadowColor, settings.shadowOpacity);
        ctx.shadowBlur = settings.shadowBlur;
        ctx.shadowOffsetX = settings.shadowOffsetX;
        ctx.shadowOffsetY = settings.shadowOffsetY;
        
        // Draw folder shapes to cast shadow (use simple fills)
        defineFolderBackPath(ctx, effW, effH);
        ctx.fillStyle = 'rgba(0, 0, 0, 0.01)'; // Nearly transparent to create shadow
        ctx.fill();
        
        defineFolderFrontPath(ctx, effW, effH);
        ctx.fillStyle = 'rgba(0, 0, 0, 0.01)'; // Nearly transparent to create shadow
        ctx.fill();
        
        ctx.restore();
      }
      
      // Draw the offscreen canvas (with all the actual content) on top
      ctx.drawImage(offscreenCanvas, 0, 0);

      ctx.restore(); // Restore initial canvas state
      
      // Update download link
      const downloadLink = document.getElementById('downloadLink') as HTMLAnchorElement;
      if (downloadLink && canvas) {
        const dataURL = canvas.toDataURL('image/png');
        downloadLink.href = dataURL;
      }
      hideDownloadLoading();
    } catch (error) {
      console.error('Error generating icon:', error);
      setMessage('❌ Error generating icon', 'error');
      hideCanvas();
      hideDownloadLoading();
    }
  }, 10);
}
>>>>>>> main
