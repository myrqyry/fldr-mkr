// Drawing Functions
// Contains all canvas drawing logic for the folder icon generator
import { canvas, ctx } from './dom-elements.js';
import { getSettings, loadedImage, TAB_HEIGHT, BACK_PANEL_INSET } from './state.js';
import { setMessage, hexToRgba } from './utils.js';
import { renderGradientStopsUI } from './gradients.js';
import { drawTextOverlay } from './text-overlay.js';
import { drawBadge } from './badge.js';

// --- Shape Definitions ---

function defineFolderBackPath(ctx, width, height) {
  const settings = getSettings();
  const backWidth = width - BACK_PANEL_INSET;
  const backHeight = height - BACK_PANEL_INSET;
  const cornerRadius = Math.min(settings.cornerRadius, backWidth / 4, backHeight / 4);
  ctx.beginPath();
  ctx.roundRect(BACK_PANEL_INSET, BACK_PANEL_INSET, backWidth, backHeight, cornerRadius);
}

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

function defineHardDriveBackPath(ctx, width, height) {
    const settings = getSettings();
    const cornerRadius = Math.min(settings.cornerRadius, width / 2, height / 2);
    ctx.beginPath();
    ctx.roundRect(0, 0, width, height, cornerRadius);
}

function defineHardDriveFrontPath(ctx, width, height) {
    const settings = getSettings();
    const inset = width * 0.1;
    const frontWidth = width - inset * 2;
    const frontHeight = height - inset * 2;
    const cornerRadius = Math.min(settings.cornerRadius * 0.75, frontWidth / 2, frontHeight / 2);
    ctx.beginPath();
    ctx.roundRect(inset, inset, frontWidth, frontHeight, cornerRadius);
}

function defineUsbStickBackPath(ctx, width, height) {
    const settings = getSettings();
    const bodyWidth = width * 0.7;
    const bodyHeight = height;
    const cornerRadius = Math.min(settings.cornerRadius, bodyWidth / 2, bodyHeight / 2);
    ctx.beginPath();
    ctx.roundRect(width - bodyWidth, 0, bodyWidth, bodyHeight, cornerRadius);
}

function defineUsbStickFrontPath(ctx, width, height) {
    const connectorWidth = width * 0.35;
    const connectorHeight = height * 0.6;
    const connectorY = (height - connectorHeight) / 2;
    ctx.beginPath();
    ctx.rect(0, connectorY, connectorWidth, connectorHeight);
}

function defineNetworkDriveBackPath(ctx, width, height) {
    const settings = getSettings();
    const cornerRadius = Math.min(settings.cornerRadius, width / 2, height / 2);
    ctx.beginPath();
    ctx.roundRect(0, 0, width, height, cornerRadius);
}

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

export function drawFolderIcon() {
  if (!ctx || !canvas) {
    console.error('Canvas or context not available');
    return;
  }
  const settings = getSettings(); // Fetch the latest settings
  showDownloadLoading();
  showCanvas();
  setTimeout(() => {
    try {
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = 'high';
      const canvasWidth = canvas.width;
      const canvasHeight = canvas.height;
      const maxShadowEffect = settings.dropShadowEnabled ? settings.shadowBlur + Math.max(Math.abs(settings.shadowOffsetX), Math.abs(settings.shadowOffsetY)) : 0;
      const basePadding = settings.borderWidth > 0 ? settings.borderWidth : 2;
      const shadowPadding = Math.max(basePadding, maxShadowEffect + basePadding) * 1.5;
      const effW = canvasWidth - shadowPadding;
      const effH = canvasHeight - shadowPadding;
      const translateX = shadowPadding / 2;
      const translateY = shadowPadding / 2;
      ctx.clearRect(0, 0, canvasWidth, canvasHeight);
      ctx.save();
      ctx.translate(translateX, translateY);
      ctx.lineJoin = 'round';
      ctx.lineCap = 'round';

      const offscreenCanvas = document.createElement('canvas');
      offscreenCanvas.width = canvas.width;
      offscreenCanvas.height = canvas.height;
      const offCtx = offscreenCanvas.getContext('2d')!;

      offCtx.translate(translateX, translateY);
      offCtx.lineJoin = 'round';
      offCtx.lineCap = 'round';

      dispatchBackPath(offCtx, effW, effH);
      fillCurrentPath(offCtx, 'back', effW, effH);

      dispatchFrontPath(offCtx, effW, effH);
      fillCurrentPath(offCtx, 'front', effW, effH);

      drawClippedImage(offCtx, loadedImage, effW, effH, dispatchFrontPath);

      dispatchBackPath(offCtx, effW, effH);
      strokeCurrentPath(offCtx, effW, effH);

      dispatchFrontPath(offCtx, effW, effH);
      strokeCurrentPath(offCtx, effW, effH);

      drawTextOverlay(offCtx, effW, effH);
      drawBadge(offCtx, effW, effH);

      if (settings.dropShadowEnabled) {
        ctx.save();
        ctx.shadowColor = hexToRgba(settings.shadowColor, settings.shadowOpacity);
        ctx.shadowBlur = settings.shadowBlur;
        ctx.shadowOffsetX = settings.shadowOffsetX;
        ctx.shadowOffsetY = settings.shadowOffsetY;
        dispatchBackPath(ctx, effW, effH);
        ctx.fillStyle = 'rgba(0,0,0,0.01)';
        ctx.fill();
        dispatchFrontPath(ctx, effW, effH);
        ctx.fillStyle = 'rgba(0,0,0,0.01)';
        ctx.fill();
        ctx.restore();
      }

      ctx.drawImage(offscreenCanvas, 0, 0);
      ctx.restore();

      const downloadLink = document.getElementById('downloadLink') as HTMLAnchorElement;
      if (downloadLink && canvas) {
        downloadLink.href = canvas.toDataURL('image/png');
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

function getGradientPoints(angle, width, height, spread = 100, offsetY = 0) {
  const radians = (angle * Math.PI) / 180;
  const cos = Math.cos(radians);
  const sin = Math.sin(radians);
  const diagonal = Math.sqrt(width * width + height * height);
  const length = (diagonal * spread) / 100;
  const centerX = width / 2;
  const centerY = height / 2 + offsetY;
  const halfLength = length / 2;
  const x0 = centerX - cos * halfLength;
  const y0 = centerY - sin * halfLength;
  const x1 = centerX + cos * halfLength;
  const y1 = centerY + sin * halfLength;
  return { x0, y0, x1, y1 };
}

function drawClippedImage(ctx, image, pathWidth, pathHeight, clipPathFn) {
  const settings = getSettings();
  if (!image || !settings.currentImageOpacity || settings.currentImageOpacity === 0) return;
  const offscreenCanvas = document.createElement('canvas');
  offscreenCanvas.width = pathWidth;
  offscreenCanvas.height = pathHeight;
  const offscreenCtx = offscreenCanvas.getContext('2d');
  let dx = 0, dy = 0, dWidth = pathWidth, dHeight = pathHeight;
  let sx = 0, sy = 0, sWidth = image.width, sHeight = image.height;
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
    offscreenCtx.transform(1, Math.tan(((settings.imageSkewY || 0) * Math.PI) / 180), Math.tan(((settings.imageSkewX || 0) * Math.PI) / 180), 1, 0, 0);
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
        const y = (-fitHeight * scaleY) / 2 + fitHeight * scaleY * t;
        offscreenCtx.drawImage(image, sx, sy + sHeight * t, sWidth, sHeight / strips, -topWidth / 2 + (topWidth - bottomWidth) / 2 * t, y, topWidth - (topWidth - bottomWidth) * t, fitHeight / strips);
      }
    } else {
      offscreenCtx.drawImage(image, sx, sy, sWidth, sHeight, -dWidth / 2, -dHeight / 2, dWidth, dHeight);
    }
    offscreenCtx.restore();
  }
  ctx.save();
  clipPathFn(ctx, pathWidth, pathHeight);
  ctx.clip();
  ctx.globalCompositeOperation = settings.currentBlendMode || 'source-over';
  ctx.globalAlpha = settings.currentImageOpacity;
  ctx.drawImage(offscreenCanvas, 0, 0);
  ctx.globalCompositeOperation = 'source-over';
  ctx.globalAlpha = 1.0;
  ctx.restore();
}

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