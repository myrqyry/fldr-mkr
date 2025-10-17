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

type RenderContext = CanvasRenderingContext2D & { textRendering?: string };

/**
 * Shows a loading indicator on the download button.
 * Disables the button and displays a spinner.
 */
function showDownloadLoading(): void {
  if (downloadButton) downloadButton.disabled = true;
  if (downloadButtonText) downloadButtonText.style.opacity = '0';
  if (downloadSpinner) downloadSpinner.classList.add('active');
}

/**
 * Hides the loading indicator on the download button.
 * Enables the button and hides the spinner.
 */
export function hideDownloadLoading(): void {
  if (downloadButton) downloadButton.disabled = false;
  if (downloadButtonText) downloadButtonText.style.opacity = '1';
  if (downloadSpinner) downloadSpinner.classList.remove('active');
}

/**
 * Makes the main canvas visible and hides the placeholder.
 * It also prepares the canvas overlay for potential use.
 */
export function showCanvas(): void {
  console.log('showCanvas called');
  if (canvas) {
    canvas.classList.remove('hidden');
  }
  if (canvasPlaceholder) {
    canvasPlaceholder.classList.add('hidden');
  }
  if (canvasOverlay) {
    canvasOverlay.classList.remove('hidden');
    canvasOverlay.style.opacity = '0';
  }
  console.log('Canvas hidden class removed, placeholder hidden class added');
}

/**
 * Hides the main canvas and shows the placeholder.
 * This is used when there is no image or icon to display.
 */
export function hideCanvas(): void {
  console.log('hideCanvas called');
  if (canvas) {
    canvas.classList.add('hidden');
  }
  if (canvasPlaceholder) {
    canvasPlaceholder.classList.remove('hidden');
  }
  if (canvasOverlay) {
    canvasOverlay.classList.add('hidden');
    canvasOverlay.style.opacity = '0';
  }
  console.log('Canvas hidden class added, placeholder hidden class removed');
}

/**
 * Calculates the start and end points for a linear gradient based on an angle and dimensions.
 * @param {number} angleDegrees - The angle of the gradient in degrees.
 * @param {number} width - The width of the area to apply the gradient to.
 * @param {number} height - The height of the area to apply the gradient to.
 * @param {number} [spreadPercent=100] - The spread of the gradient as a percentage of the container size.
 * @param {number} [verticalOffset=0] - A vertical offset to apply to the gradient, in pixels.
 * @returns {{x0: number, y0: number, x1: number, y1: number}} The start (x0, y0) and end (x1, y1) points of the gradient.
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
 * Defines the path for the back part of the folder icon.
 * This path is used for filling, stroking, and clipping.
 * @param {CanvasRenderingContext2D} context - The canvas rendering context.
 * @param {number} w - The width of the drawing area.
 * @param {number} h - The height of the drawing area.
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
 * Defines the path for the front part of the folder icon.
 * This path is used for filling, stroking, and clipping.
 * @param {CanvasRenderingContext2D} context - The canvas rendering context.
 * @param {number} w - The width of the drawing area.
 * @param {number} h - The height of the drawing area.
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
 * Draws an image onto the canvas, clipped to a specified path.
 * This function handles image fitting (cover, contain), transformations (scale, rotate, skew),
 * and filters (blur, brightness, etc.). It uses an offscreen canvas to prepare the image
 * before drawing it to the main context.
 * @param {CanvasRenderingContext2D} context - The main canvas rendering context.
 * @param {HTMLImageElement | null} image - The image to draw.
 * @param {number} pathWidth - The width of the clipping path area.
 * @param {number} pathHeight - The height of the clipping path area.
 * @param {(ctx: CanvasRenderingContext2D, width: number, height: number) => void} clipPathFn - A function that defines the clipping path on a given context.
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
  let sx = 0;
  let sy = 0;
  let sWidth = image.width;
  let sHeight = image.height;
  let dx = 0;
  let dy = 0;
  let dWidth = pathWidth;
  let dHeight = pathHeight;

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
      const strips = 200;
      const fitWidth = dWidth;
      const fitHeight = dHeight;
      const halfTaperPx = (((taper / 100) * fitWidth) / 2) * scaleX;
      const topWidth = fitWidth * scaleX + halfTaperPx;
      const bottomWidth = fitWidth * scaleX - halfTaperPx;

      offscreenCtx.imageSmoothingEnabled = true;
      offscreenCtx.imageSmoothingQuality = 'high';

      for (let i = 0; i < strips; i++) {
        const t = i / (strips - 1);
        const nextT = (i + 1) / (strips - 1);
        const y = (-fitHeight * scaleY) / 2 + fitHeight * scaleY * t;
        const nextY = (-fitHeight * scaleY) / 2 + fitHeight * scaleY * nextT;
        const stripHeight = nextY - y;
        const currLeft = -topWidth / 2 + (-bottomWidth / 2 - -topWidth / 2) * t;
        const currRight = topWidth / 2 + (bottomWidth / 2 - topWidth / 2) * t;
        const stripWidth = currRight - currLeft;
        const srcY = sy + sHeight * t;
        const srcH = sHeight / strips;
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

  context.save();
  clipPathFn(context, pathWidth, pathHeight);
  context.clip();
  context.globalCompositeOperation = settings.currentBlendMode as GlobalCompositeOperation;
  context.globalAlpha = settings.currentImageOpacity;
  context.drawImage(offscreenCanvas, 0, 0);
  context.globalCompositeOperation = 'source-over';
  context.globalAlpha = 1.0;
  context.restore();
}

/**
 * Main function to draw the complete folder icon on the canvas.
 * This function orchestrates the entire rendering process. It sets up the canvas,
 * calculates dimensions, and then draws the back and front parts of the folder,
 * including gradients, borders, shadows, and any clipped background image.
 * It also triggers the drawing of text and badge overlays.
 * Finally, it generates a data URL for downloading the created icon.
 */
export function drawFolderIcon(): void {
  showDownloadLoading();
  showCanvas();

  setTimeout(() => {
    const targetCanvas = canvas;
    const link = downloadLink;
    if (!targetCanvas) {
      console.error('Canvas element not found.');
      hideDownloadLoading();
      return;
    }

    const context = (ctx ?? targetCanvas.getContext('2d')) as RenderContext | null;
    if (!context) {
      console.error('Canvas context unavailable.');
      hideDownloadLoading();
      return;
    }

    try {
      context.clearRect(0, 0, targetCanvas.width, targetCanvas.height);
      context.imageSmoothingEnabled = true;
      context.imageSmoothingQuality = 'high';
      if (typeof context.textRendering !== 'undefined') {
        context.textRendering = 'optimizeLegibility';
      }

      context.save();
      context.translate(0.5, 0.5);

      const canvasWidth = targetCanvas.width;
      const canvasHeight = targetCanvas.height;
      const shadowBlurAmount = settings.shadowBlur || 0;
      const shadowSpreadAmount = settings.shadowSpread || 0;
      const maxShadowOffset = Math.max(
        Math.abs(settings.shadowOffsetX || 0),
        Math.abs(settings.shadowOffsetY || 0)
      );
      const maxShadowEffect = settings.dropShadowEnabled
        ? shadowBlurAmount + shadowSpreadAmount + maxShadowOffset
        : 0;
      const basePadding = settings.borderWidth > 0 ? settings.borderWidth : 2;
      const shadowPadding = Math.max(basePadding, maxShadowEffect + basePadding) * 1.5;
      const effW = canvasWidth - shadowPadding;
      const effH = canvasHeight - shadowPadding;
      const translateX = shadowPadding / 2;
      const translateY = shadowPadding / 2;

      context.clearRect(0, 0, canvasWidth, canvasHeight);
      context.save();
      context.translate(translateX, translateY);
      context.lineJoin = 'round';
      context.lineCap = 'round';

      const applyShadow = () => {
        if (settings.dropShadowEnabled) {
          const r = parseInt(settings.shadowColor.slice(1, 3), 16);
          const g = parseInt(settings.shadowColor.slice(3, 5), 16);
          const b = parseInt(settings.shadowColor.slice(5, 7), 16);
          const effectiveBlur = Math.max(
            0,
            (settings.shadowBlur || 0) + (settings.shadowSpread || 0)
          );
          const offsetX = settings.shadowOffsetX || 0;
          const offsetY = settings.shadowOffsetY || 0;
          context.shadowColor = `rgba(${r}, ${g}, ${b}, ${settings.shadowOpacity})`;
          context.shadowBlur = effectiveBlur;
          context.shadowOffsetX = offsetX;
          context.shadowOffsetY = offsetY;
        }
      };

      const clearShadow = () => {
        context.shadowColor = 'transparent';
        context.shadowBlur = 0;
        context.shadowOffsetX = 0;
        context.shadowOffsetY = 0;
      };

      context.save();
      clearShadow();
      defineFolderBackPath(context, effW, effH);

      if (settings.backGradientStops && settings.backGradientStops.length > 1) {
        const offsetY = ((settings.backGradientOffsetY || 0) * effH) / 100;
        const gradPoints = getGradientPoints(
          settings.backGradientAngle,
          effW,
          effH,
          settings.backGradientSpread,
          offsetY
        );
        const grad = context.createLinearGradient(
          gradPoints.x0,
          gradPoints.y0,
          gradPoints.x1,
          gradPoints.y1
        );
        settings.backGradientStops.forEach((color, idx, arr) => {
          grad.addColorStop(idx / (arr.length - 1 || 1), color);
        });
        context.fillStyle = grad;
      } else {
        context.fillStyle = settings.backGradientStops[0] || '#313244';
      }
      context.fill();

      drawClippedImage(context, loadedImage, effW, effH, defineFolderBackPath);

      applyShadow();
      defineFolderBackPath(context, effW, effH);
      context.lineWidth = settings.borderWidth;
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
          const grad = context.createLinearGradient(
            gradPoints.x0,
            gradPoints.y0,
            gradPoints.x1,
            gradPoints.y1
          );
          settings.borderGradientStops.forEach((color, idx, arr) => {
            grad.addColorStop(idx / (arr.length - 1 || 1), color);
          });
          context.strokeStyle = grad;
        } else {
          context.strokeStyle = settings.borderGradientStops[0] || '#cba6f7';
        }
        context.stroke();
      }

      if (settings.highlightStrength > 0 && settings.borderWidth > 1) {
        clearShadow();
        defineFolderBackPath(context, effW, effH);
        context.lineWidth = Math.max(1, settings.borderWidth / 3);
        context.strokeStyle = `rgba(255, 255, 255, ${settings.highlightStrength})`;
        context.stroke();
      }
      context.restore();

      context.save();
      clearShadow();
      defineFolderFrontPath(context, effW, effH);

      if (settings.frontGradientStops && settings.frontGradientStops.length > 1) {
        const offsetY = ((settings.frontGradientOffsetY || 0) * effH) / 100;
        const gradPoints = getGradientPoints(
          settings.frontGradientAngle,
          effW,
          effH,
          settings.frontGradientSpread,
          offsetY
        );
        const grad = context.createLinearGradient(
          gradPoints.x0,
          gradPoints.y0,
          gradPoints.x1,
          gradPoints.y1
        );
        settings.frontGradientStops.forEach((color, idx, arr) => {
          grad.addColorStop(idx / (arr.length - 1 || 1), color);
        });
        context.fillStyle = grad;
      } else {
        context.fillStyle = settings.frontGradientStops[0] || '#45475a';
      }
      context.fill();

      drawClippedImage(context, loadedImage, effW, effH, defineFolderFrontPath);

      applyShadow();
      defineFolderFrontPath(context, effW, effH);
      context.lineWidth = settings.borderWidth;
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
          const grad = context.createLinearGradient(
            gradPoints.x0,
            gradPoints.y0,
            gradPoints.x1,
            gradPoints.y1
          );
          settings.borderGradientStops.forEach((color, idx, arr) => {
            grad.addColorStop(idx / (arr.length - 1 || 1), color);
          });
          context.strokeStyle = grad;
        } else {
          context.strokeStyle = settings.borderGradientStops[0] || '#cba6f7';
        }
        context.stroke();
      }

      if (settings.highlightStrength > 0 && settings.borderWidth > 1) {
        clearShadow();
        defineFolderFrontPath(context, effW, effH);
        context.lineWidth = Math.max(1, settings.borderWidth / 3);
        context.strokeStyle = `rgba(255, 255, 255, ${settings.highlightStrength})`;
        context.stroke();
      }
      context.restore();

      // Draw text overlay (after folder is complete)
      context.save();
      context.translate(translateX, translateY);
      drawTextOverlay(context, effW, effH);
      context.restore();

      // Draw badge overlay (after text overlay)
      context.save();
      context.translate(translateX, translateY);
      drawBadge(context, effW, effH);
      context.restore();

      context.restore();
      context.restore();

      const dataURL = targetCanvas.toDataURL('image/png');
      if (link) {
        link.href = dataURL;
      }
      hideDownloadLoading();
    } catch (error) {
      console.error('Error generating icon:', error);
      targetCanvas.classList.add('hidden');
      hideDownloadLoading();
    }
  }, 10);
}
