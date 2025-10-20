/**
 * @file Core canvas drawing logic for the folder icon generator.
 * @module canvas
 * @description This module contains all the functions responsible for rendering the folder icon
 * onto the HTML canvas. It handles drawing the folder shape, applying gradients, rendering
 * the user-uploaded image with various effects, and orchestrating the final composition of
 * all visual layers including text and badges.
 */

import {
  canvas,
  canvasPlaceholder,
  canvasOverlay,
  downloadButton,
  downloadButtonText,
  downloadSpinner,
  downloadLink,
  ctx,
} from './dom-elements.ts';
import { settings, loadedImage, TAB_HEIGHT, BACK_PANEL_INSET } from './state.ts';
import { drawTextOverlay } from './text-overlay.ts';
import { drawBadge } from './badge.ts';

/**
 * A type alias for the canvas rendering context, extended to include a non-standard
 * `textRendering` property for performance optimization in some browser engines.
 * @typedef {CanvasRenderingContext2D & { textRendering?: string }} RenderContext
 */
type RenderContext = CanvasRenderingContext2D & { textRendering?: string };

/**
 * Displays a loading state on the primary download button.
 * This function disables the button, fades out the text, and shows a spinner element
 * to indicate that an operation (like rendering the icon) is in progress.
 * @private
 * @returns {void}
 */
function showDownloadLoading(): void {
  if (downloadButton) downloadButton.disabled = true;
  if (downloadButtonText) downloadButtonText.style.opacity = '0';
  if (downloadSpinner) downloadSpinner.classList.add('active');
}

/**
 * Hides the loading state on the primary download button.
 * This function re-enables the button, restores the text, and hides the spinner element,
 * indicating that the operation is complete.
 * @returns {void}
 */
export function hideDownloadLoading(): void {
  if (downloadButton) downloadButton.disabled = false;
  if (downloadButtonText) downloadButtonText.style.opacity = '1';
  if (downloadSpinner) downloadSpinner.classList.remove('active');
}

/**
 * Makes the main canvas element visible and hides the placeholder element.
 * This is called when there is content ready to be displayed on the canvas.
 * @returns {void}
 */
export function showCanvas(): void {
  if (canvas) canvas.classList.remove('hidden');
  if (canvasPlaceholder) canvasPlaceholder.classList.add('hidden');
  if (canvasOverlay) {
    canvasOverlay.classList.remove('hidden');
    canvasOverlay.style.opacity = '0';
  }
}

/**
 * Hides the main canvas element and shows the placeholder.
 * This is used when the canvas is cleared or there is no icon to display.
 * @returns {void}
 */
export function hideCanvas(): void {
  if (canvas) canvas.classList.add('hidden');
  if (canvasPlaceholder) canvasPlaceholder.classList.remove('hidden');
  if (canvasOverlay) {
    canvasOverlay.classList.add('hidden');
    canvasOverlay.style.opacity = '0';
  }
}

/**
 * Calculates the start (x0, y0) and end (x1, y1) coordinates for a linear gradient.
 * The calculation is based on the desired angle, the dimensions of the target area,
 * and optional spread and offset parameters.
 * @private
 * @param {number} angleDegrees - The angle of the gradient in degrees. 0 is vertical, 90 is horizontal.
 * @param {number} width - The width of the area the gradient will cover.
 * @param {number} height - The height of the area the gradient will cover.
 * @param {number} [spreadPercent=100] - The spread of the gradient as a percentage of the container's diagonal length.
 * @param {number} [verticalOffset=0] - A vertical offset in pixels to shift the gradient's center.
 * @returns {{x0: number, y0: number, x1: number, y1: number}} An object containing the start and end points.
 */
function getGradientPoints(
  angleDegrees: number,
  width: number,
  height: number,
  spreadPercent = 100,
  verticalOffset = 0
): { x0: number; y0: number; x1: number; y1: number } {
  const angleRad = (((angleDegrees - 90) % 360) * Math.PI) / 180;
  const cx = width / 2;
  const cy = height / 2;
  let length = Math.abs(width * Math.cos(angleRad)) + Math.abs(height * Math.sin(angleRad));
  length *= spreadPercent / 100;
  length = Math.max(1, length);
  const x0 = cx - (Math.cos(angleRad) * length) / 2;
  const y0 = cy - (Math.sin(angleRad) * length) / 2;
  const x1 = cx + (Math.cos(angleRad) * length) / 2;
  const y1 = cy + (Math.sin(angleRad) * length) / 2;
  const dy = Math.sin(angleRad) * verticalOffset;
  return { x0, y0: y0 - dy, x1, y1: y1 - dy };
}

/**
 * Defines the geometric path for the back panel of the folder icon on the canvas context.
 * This path is calculated based on the current settings for border width, corner radius,
 * taper, and tab dimensions. The resulting path is not stroked or filled by this function.
 * @private
 * @param {CanvasRenderingContext2D} context - The canvas rendering context to define the path on.
 * @param {number} w - The effective width of the drawing area for the folder.
 * @param {number} h - The effective height of the drawing area for the folder.
 * @returns {void}
 */
function defineFolderBackPath(context: CanvasRenderingContext2D, w: number, h: number): void {
  const halfBorder = settings.borderWidth / 2;
  const currentCornerRadius = settings.cornerRadius;
  const currentTaperAmount = settings.taperAmount;
  const currentTabRadius = currentCornerRadius;
  const currentTabWidth = settings.dynamicTabWidth;
  const currentTabOffset = settings.dynamicTabOffset;
  const effLeftX = halfBorder + BACK_PANEL_INSET;
  const effRightX = w - halfBorder - BACK_PANEL_INSET;
  const effBottomY = h - halfBorder;
  const backBodyTopY = Math.max(halfBorder + currentTabRadius, TAB_HEIGHT);
  const effTopY = halfBorder;
  const effWidth = effRightX - effLeftX;
  const actualTaperAmount = Math.min(currentTaperAmount, effWidth / 2 - currentCornerRadius);
  const bottomLeftX = effLeftX + actualTaperAmount;
  const bottomRightX = effRightX - actualTaperAmount;
  const topBodyLeftX = effLeftX;
  const topBodyRightX = effRightX;
  const maxBottomRadius = Math.max(1, (bottomRightX - bottomLeftX) / 2);
  const bottomCornerRadius = Math.min(currentCornerRadius, maxBottomRadius);
  const maxTopBodyRadius = Math.max(1, (topBodyRightX - topBodyLeftX) / 2);
  const topBodyCornerRadius = Math.min(currentCornerRadius, maxTopBodyRadius);
  const effTabOffset = Math.max(effLeftX, halfBorder + currentTabOffset);
  const tabTopLeftX = effTabOffset;
  const maxTabWidth = effRightX - tabTopLeftX;
  const effTabWidth = Math.min(currentTabWidth, maxTabWidth);
  const tabTopRightX = tabTopLeftX + effTabWidth;
  const maxTabRadius = Math.min(
    Math.max(1, effTabWidth / 2),
    Math.max(1, (backBodyTopY - effTopY) / 2)
  );
  const actualTabRadius = Math.min(currentTabRadius, maxTabRadius);

  context.beginPath();
  context.moveTo(bottomLeftX + bottomCornerRadius, effBottomY);
  context.lineTo(bottomRightX - bottomCornerRadius, effBottomY);
  context.quadraticCurveTo(bottomRightX, effBottomY, bottomRightX, effBottomY - bottomCornerRadius);
  context.lineTo(topBodyRightX, backBodyTopY + topBodyCornerRadius);
  context.quadraticCurveTo(
    topBodyRightX,
    backBodyTopY,
    topBodyRightX - topBodyCornerRadius,
    backBodyTopY
  );
  context.lineTo(tabTopRightX, backBodyTopY);
  context.lineTo(tabTopRightX, effTopY + actualTabRadius);
  context.quadraticCurveTo(tabTopRightX, effTopY, tabTopRightX - actualTabRadius, effTopY);
  context.lineTo(tabTopLeftX + actualTabRadius, effTopY);
  context.quadraticCurveTo(tabTopLeftX, effTopY, tabTopLeftX, effTopY + actualTabRadius);
  context.lineTo(tabTopLeftX, backBodyTopY);
  context.lineTo(topBodyLeftX + topBodyCornerRadius, backBodyTopY);
  context.quadraticCurveTo(
    topBodyLeftX,
    backBodyTopY,
    topBodyLeftX,
    backBodyTopY + topBodyCornerRadius
  );
  context.lineTo(bottomLeftX, effBottomY - bottomCornerRadius);
  context.quadraticCurveTo(bottomLeftX, effBottomY, bottomLeftX + bottomCornerRadius, effBottomY);
  context.closePath();
}

/**
 * Defines the geometric path for the front panel of the folder icon on the canvas context.
 * This path is calculated based on current settings for border width, corner radius, taper,
 * and vertical offset. The resulting path is not stroked or filled by this function.
 * @private
 * @param {CanvasRenderingContext2D} context - The canvas rendering context to define the path on.
 * @param {number} w - The effective width of the drawing area for the folder.
 * @param {number} h - The effective height of the drawing area for the folder.
 * @returns {void}
 */
function defineFolderFrontPath(context: CanvasRenderingContext2D, w: number, h: number): void {
  const halfBorder = settings.borderWidth / 2;
  const currentCornerRadius = settings.cornerRadius;
  const currentTaperAmount = settings.taperAmount;
  const currentFrontOffsetY = settings.frontPartOffsetY;
  const effLeftX = halfBorder;
  const effRightX = w - halfBorder;
  const effBottomY = h - halfBorder;
  const frontTopEdgeY = TAB_HEIGHT + currentFrontOffsetY;
  const effTopY = Math.min(
    effBottomY - currentCornerRadius,
    Math.max(halfBorder + currentCornerRadius, frontTopEdgeY)
  );
  const effWidth = effRightX - effLeftX;
  const actualTaperAmount = Math.min(currentTaperAmount, effWidth / 2 - currentCornerRadius);
  const bottomLeftX = effLeftX + actualTaperAmount;
  const bottomRightX = effRightX - actualTaperAmount;
  const topLeftX = effLeftX;
  const topRightX = effRightX;
  const maxBottomRadius = Math.max(1, (bottomRightX - bottomLeftX) / 2);
  const bottomCornerRadius = Math.min(currentCornerRadius, maxBottomRadius);
  const maxTopRadius = Math.max(1, (topRightX - topLeftX) / 2);
  const topCornerRadius = Math.min(currentCornerRadius, maxTopRadius);

  context.beginPath();
  context.moveTo(bottomLeftX + bottomCornerRadius, effBottomY);
  context.lineTo(bottomRightX - bottomCornerRadius, effBottomY);
  context.quadraticCurveTo(bottomRightX, effBottomY, bottomRightX, effBottomY - bottomCornerRadius);
  context.lineTo(topRightX, effTopY + topCornerRadius);
  context.quadraticCurveTo(topRightX, effTopY, topRightX - topCornerRadius, effTopY);
  context.lineTo(topLeftX + topCornerRadius, effTopY);
  context.quadraticCurveTo(topLeftX, effTopY, topLeftX, effTopY + topCornerRadius);
  context.lineTo(bottomLeftX, effBottomY - bottomCornerRadius);
  context.quadraticCurveTo(bottomLeftX, effBottomY, bottomLeftX + bottomCornerRadius, effBottomY);
  context.closePath();
}

/**
 * Draws the loaded image onto the main canvas, clipped to a specified path (e.g., the folder shape).
 * This function handles complex image processing on an offscreen canvas, including:
 * - Fitting the image ('cover' or 'contain').
 * - Applying CSS-like filters (blur, brightness, contrast, saturation).
 * - Applying transformations (scale, offset, rotation, skew).
 * The transformed and filtered image is then drawn onto the main canvas within the clipping path.
 * @private
 * @param {CanvasRenderingContext2D} context - The main canvas rendering context.
 * @param {HTMLImageElement | null} image - The source image element to draw. If null, the function does nothing.
 * @param {number} pathWidth - The width of the area to draw the image into.
 * @param {number} pathHeight - The height of the area to draw the image into.
 * @param {(ctx: CanvasRenderingContext2D, width: number, height: number) => void} clipPathFn - A function that defines the clipping path on the context.
 * @returns {void}
 */
function drawClippedImage(
  context: CanvasRenderingContext2D,
  image: HTMLImageElement | null,
  pathWidth: number,
  pathHeight: number,
  clipPathFn: (ctx: CanvasRenderingContext2D, width: number, height: number) => void
): void {
  if (settings.currentImageOpacity <= 0 || !image) {
    return;
  }

  const offscreenCanvas = document.createElement('canvas');
  const offscreenCtx = offscreenCanvas.getContext('2d');
  if (!offscreenCtx) {
    return;
  }

  offscreenCanvas.width = pathWidth;
  offscreenCanvas.height = pathHeight;

  const imgAspect = image.width / image.height;
  const areaAspect = pathWidth / pathHeight;
  let sx = 0,
    sy = 0,
    sWidth = image.width,
    sHeight = image.height;
  let dx = 0,
    dy = 0,
    dWidth = pathWidth,
    dHeight = pathHeight;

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
    const {
      imageBlur = 0,
      imageBrightness = 100,
      imageContrast = 100,
      imageSaturation = 100,
      highlightStrength = 0,
    } = settings;
    let filterString = [
      imageBlur > 0 ? `blur(${imageBlur}px)` : '',
      imageBrightness !== 100 ? `brightness(${imageBrightness}%)` : '',
      imageContrast !== 100 ? `contrast(${imageContrast}%)` : '',
      imageSaturation !== 100 ? `saturate(${imageSaturation}%)` : '',
      highlightStrength > 0
        ? `brightness(${100 + highlightStrength * 50}%)`
        : '',
    ]
      .filter(Boolean)
      .join(' ');

    offscreenCtx.filter = filterString || 'none';
    offscreenCtx.save();
    offscreenCtx.translate(dx + dWidth / 2, dy + dHeight / 2);

    const {
      imageScaleX = 100,
      imageScaleY = 100,
      imageRotation = 0,
      imageSkewY = 0,
      imageSkewX = 0,
      imageSkewZ = 0,
      imageOffsetX = 0,
      imageOffsetY = 0,
    } = settings;
    offscreenCtx.scale(imageScaleX / 100, imageScaleY / 100);
    offscreenCtx.rotate((imageRotation * Math.PI) / 180);
    offscreenCtx.transform(
      1,
      Math.tan((imageSkewY * Math.PI) / 180),
      Math.tan((imageSkewX * Math.PI) / 180),
      1,
      0,
      0
    );
    offscreenCtx.translate(imageOffsetX, imageOffsetY);

    if (imageSkewZ !== 0) {
      // Complex perspective transform logic
      const strips = 200;
      const halfTaperPx = (((imageSkewZ / 100) * dWidth) / 2) * (imageScaleX / 100);
      const topWidth = dWidth * (imageScaleX / 100) + halfTaperPx;
      const bottomWidth = dWidth * (imageScaleX / 100) - halfTaperPx;
      offscreenCtx.imageSmoothingEnabled = true;
      offscreenCtx.imageSmoothingQuality = 'high';
      for (let i = 0; i < strips; i++) {
        const t = i / (strips - 1);
        const y = (-dHeight / 2) * (imageScaleY / 100) + dHeight * (imageScaleY / 100) * t;
        const stripHeight = (dHeight / strips) * (imageScaleY / 100) + 0.5;
        const currLeft = -topWidth / 2 + (-bottomWidth / 2 - -topWidth / 2) * t;
        const stripWidth = topWidth / 2 + (bottomWidth / 2 - topWidth / 2) * t - currLeft;
        offscreenCtx.drawImage(image, sx, sy + sHeight * t, sWidth, sHeight / strips, currLeft, y, stripWidth, stripHeight);
      }
    } else {
      offscreenCtx.drawImage(image, sx, sy, sWidth, sHeight, -dWidth / 2, -dHeight / 2, dWidth, dHeight);
    }
    offscreenCtx.restore();
  }

  context.save();
  clipPathFn(context, pathWidth, pathHeight);
  context.clip();
  context.globalCompositeOperation = settings.currentBlendMode as GlobalCompositeOperation;
  context.globalAlpha = settings.currentImageOpacity;
  context.drawImage(offscreenCanvas, 0, 0);
  context.restore();
}

/**
 * The main rendering function that draws the entire folder icon.
 * This function orchestrates the complete drawing process in a specific order:
 * 1. Clears and prepares the canvas.
 * 2. Calculates dimensions, accounting for shadows and borders.
 * 3. Draws the back panel (fill, clipped image, border, highlight).
 * 4. Draws the front panel (fill, clipped image, border, highlight).
 * 5. Applies the main drop shadow to both panels.
 * 6. Renders the text overlay.
 * 7. Renders the badge overlay.
 * 8. Finalizes the image and generates a data URL for download.
 * The actual drawing is wrapped in a `setTimeout` to ensure the DOM has updated
 * before rendering, preventing race conditions.
 * @returns {void}
 */
export function drawFolderIcon(): void {
  showDownloadLoading();
  showCanvas();

  setTimeout(() => {
    if (!canvas || !ctx || !downloadLink) {
      console.error('Required canvas elements are not available.');
      hideDownloadLoading();
      return;
    }
    const context = ctx as RenderContext;
    try {
      context.clearRect(0, 0, canvas.width, canvas.height);
      context.imageSmoothingEnabled = true;
      context.imageSmoothingQuality = 'high';
      if (typeof context.textRendering !== 'undefined') context.textRendering = 'optimizeLegibility';
      context.save();
      context.translate(0.5, 0.5);

      const { shadowBlur = 0, shadowSpread = 0, shadowOffsetX = 0, shadowOffsetY = 0, dropShadowEnabled, borderWidth } = settings;
      const maxShadowOffset = Math.max(Math.abs(shadowOffsetX), Math.abs(shadowOffsetY));
      const maxShadowEffect = dropShadowEnabled ? shadowBlur + shadowSpread + maxShadowOffset : 0;
      const basePadding = borderWidth > 0 ? borderWidth : 2;
      const shadowPadding = Math.max(basePadding, maxShadowEffect + basePadding) * 1.5;
      const effW = canvas.width - shadowPadding;
      const effH = canvas.height - shadowPadding;
      const translateX = shadowPadding / 2;
      const translateY = shadowPadding / 2;

      context.save();
      context.translate(translateX, translateY);
      context.lineJoin = 'round';
      context.lineCap = 'round';

      const applyShadow = () => {
        if (settings.dropShadowEnabled) {
          const r = parseInt(settings.shadowColor.slice(1, 3), 16);
          const g = parseInt(settings.shadowColor.slice(3, 5), 16);
          const b = parseInt(settings.shadowColor.slice(5, 7), 16);
          context.shadowColor = `rgba(${r}, ${g}, ${b}, ${settings.shadowOpacity})`;
          context.shadowBlur = Math.max(0, shadowBlur + shadowSpread);
          context.shadowOffsetX = shadowOffsetX;
          context.shadowOffsetY = shadowOffsetY;
        }
      };
      const clearShadow = () => {
        context.shadowColor = 'transparent';
        context.shadowBlur = 0;
        context.shadowOffsetX = 0;
        context.shadowOffsetY = 0;
      };

      // Draw Back Panel
      context.save();
      clearShadow();
      defineFolderBackPath(context, effW, effH);
      const backGradPoints = getGradientPoints(settings.backGradientAngle, effW, effH, settings.backGradientSpread, ((settings.backGradientOffsetY || 0) * effH) / 100);
      const backGrad = context.createLinearGradient(backGradPoints.x0, backGradPoints.y0, backGradPoints.x1, backGradPoints.y1);
      settings.backGradientStops.forEach((c, i, a) => backGrad.addColorStop(i / (a.length - 1 || 1), c));
      context.fillStyle = backGrad;
      context.fill();
      drawClippedImage(context, loadedImage, effW, effH, defineFolderBackPath);
      applyShadow();
      defineFolderBackPath(context, effW, effH);
      if (borderWidth > 0) {
        const borderGradPoints = getGradientPoints(settings.borderGradientAngle, effW, effH, settings.borderGradientSpread, ((settings.borderGradientOffsetY || 0) * effH) / 100);
        const borderGrad = context.createLinearGradient(borderGradPoints.x0, borderGradPoints.y0, borderGradPoints.x1, borderGradPoints.y1);
        settings.borderGradientStops.forEach((c, i, a) => borderGrad.addColorStop(i / (a.length - 1 || 1), c));
        context.strokeStyle = borderGrad;
        context.lineWidth = borderWidth;
        context.stroke();
      }
      if (settings.highlightStrength > 0 && borderWidth > 1) {
        clearShadow();
        context.lineWidth = Math.max(1, borderWidth / 3);
        context.strokeStyle = `rgba(255, 255, 255, ${settings.highlightStrength})`;
        context.stroke();
      }
      context.restore();

      // Draw Front Panel
      context.save();
      clearShadow();
      defineFolderFrontPath(context, effW, effH);
      const frontGradPoints = getGradientPoints(settings.frontGradientAngle, effW, effH, settings.frontGradientSpread, ((settings.frontGradientOffsetY || 0) * effH) / 100);
      const frontGrad = context.createLinearGradient(frontGradPoints.x0, frontGradPoints.y0, frontGradPoints.x1, frontGradPoints.y1);
      settings.frontGradientStops.forEach((c, i, a) => frontGrad.addColorStop(i / (a.length - 1 || 1), c));
      context.fillStyle = frontGrad;
      context.fill();
      drawClippedImage(context, loadedImage, effW, effH, defineFolderFrontPath);
      applyShadow();
      defineFolderFrontPath(context, effW, effH);
      if (borderWidth > 0) {
        const borderGradPoints = getGradientPoints(settings.borderGradientAngle, effW, effH, settings.borderGradientSpread, ((settings.borderGradientOffsetY || 0) * effH) / 100);
        const borderGrad = context.createLinearGradient(borderGradPoints.x0, borderGradPoints.y0, borderGradPoints.x1, borderGradPoints.y1);
        settings.borderGradientStops.forEach((c, i, a) => borderGrad.addColorStop(i / (a.length - 1 || 1), c));
        context.strokeStyle = borderGrad;
        context.lineWidth = borderWidth;
        context.stroke();
      }
      if (settings.highlightStrength > 0 && borderWidth > 1) {
        clearShadow();
        context.lineWidth = Math.max(1, borderWidth / 3);
        context.strokeStyle = `rgba(255, 255, 255, ${settings.highlightStrength})`;
        context.stroke();
      }
      context.restore();

      // Draw Overlays
      context.restore(); // Restore from translation
      drawTextOverlay(context, effW + translateX, effH + translateY);
      drawBadge(context, effW + translateX, effH + translateY);

      context.restore(); // Restore from initial save
      downloadLink.href = canvas.toDataURL('image/png');
      hideDownloadLoading();
    } catch (error) {
      console.error('Error generating icon:', error);
      hideCanvas();
      hideDownloadLoading();
    }
  }, 10);
}
