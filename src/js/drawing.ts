// Drawing Functions
// Contains all canvas drawing logic for the folder icon generator
import { canvas, ctx } from './dom-elements.ts';
import { stateManager } from './state.ts';
import { shapeRegistry } from './shapes.ts';
import { setMessage, hexToRgba, toOpaqueColor } from './utils.ts';
import { renderGradientStopsUI } from './gradients.ts';
import { drawTextOverlay } from './text-overlay.ts';
import { drawBadge } from './badge.ts';
import { effects } from './effects.ts';

// Canvas control functions
export function showCanvas(): void {
  const canvasPlaceholder = document.getElementById('canvasPlaceholder') as HTMLElement | null;
  const canvasOverlay = document.getElementById('canvasOverlay') as HTMLElement | null;
  if (canvas) canvas.classList.remove('hidden');
  if (canvasPlaceholder) canvasPlaceholder.classList.add('hidden');
  // Make overlay available for drag feedback but keep it transparent
  if (canvasOverlay) {
    canvasOverlay.classList.remove('hidden');
    canvasOverlay.style.opacity = '0';
  }
}
export function hideCanvas(): void {
  const canvasPlaceholder = document.getElementById('canvasPlaceholder') as HTMLElement | null;
  const canvasOverlay = document.getElementById('canvasOverlay') as HTMLElement | null;
  if (canvas) canvas.classList.add('hidden');
  if (canvasPlaceholder) canvasPlaceholder.classList.remove('hidden');
  if (canvasOverlay) {
    canvasOverlay.classList.add('hidden');
    canvasOverlay.style.opacity = '0';
  }
}
// Download button state management
export function showDownloadLoading(): void {
  const downloadButton = document.getElementById('downloadButton') as HTMLButtonElement | null;
  const downloadButtonText = document.getElementById('downloadButtonText') as HTMLElement | null;
  const downloadSpinner = document.getElementById('downloadSpinner') as HTMLElement | null;
  if (downloadButton) downloadButton.disabled = true;
  if (downloadButtonText) downloadButtonText.style.opacity = '0';
  if (downloadSpinner) downloadSpinner.classList.add('active');
}
export function hideDownloadLoading(): void {
  const downloadButton = document.getElementById('downloadButton') as HTMLButtonElement | null;
  const downloadButtonText = document.getElementById('downloadButtonText') as HTMLElement | null;
  const downloadSpinner = document.getElementById('downloadSpinner') as HTMLElement | null;
  if (downloadButton) downloadButton.disabled = false;
  if (downloadButtonText) downloadButtonText.style.opacity = '1';
  if (downloadSpinner) downloadSpinner.classList.remove('active');
}

export function getCanvasImageBase64(): string | null {
  if (!canvas) return null;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;

  const { width, height } = canvas;
  if (width === 0 || height === 0) return null;

  const imageData = ctx.getImageData(0, 0, width, height);
  let hasContent = false;
  for (let i = 3; i < imageData.data.length; i += 4) {
    if (imageData.data[i] !== 0) {
      hasContent = true;
      break;
    }
  }
  if (!hasContent) return null;

  try {
    return canvas.toDataURL('image/png');
  } catch (error) {
    console.error('Failed to get canvas data URL', error);
    return null;
  }
}
// Helper function to get gradient points based on angle, spread, and offset
function getGradientPoints(angle: number, width: number, height: number, spread = 100, offsetY = 0) {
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
// NEW: Advanced taper/warp methods
function applyImageWarp(
  offscreenCtx: CanvasRenderingContext2D,
  image: HTMLImageElement,
  sx: number, sy: number, sWidth: number, sHeight: number,
  _dx: number, _dy: number, dWidth: number, dHeight: number,
  scaleX: number, scaleY: number,
  taper: number,
  warpMode: string,
  folderAlignment: boolean,
  _pathWidth: number, _pathHeight: number
) {
  if (taper === 0 && !folderAlignment) {
    // No warping needed - use standard draw
    offscreenCtx.drawImage(
      image,
      sx, sy, sWidth, sHeight,
      (-dWidth * scaleX) / 2, (-dHeight * scaleY) / 2,
      dWidth * scaleX, dHeight * scaleY
    );
    return;
  }

  const effectiveTaper = folderAlignment ?
    Math.max(taper, 15) : // Auto-align uses minimum 15% taper for folder shape
    taper;

  switch (warpMode) {
    case 'shape-fit':
      applyShapeFitWarp(offscreenCtx, image, sx, sy, sWidth, sHeight,
                       _dx, _dy, dWidth, dHeight, scaleX, scaleY,
                       effectiveTaper, _pathWidth, _pathHeight);
      break;

    case 'quad-warp':
      applyQuadWarp(offscreenCtx, image, sx, sy, sWidth, sHeight,
                   _dx, _dy, dWidth, dHeight, scaleX, scaleY,
                   effectiveTaper, _pathWidth, _pathHeight);
      break;

    default: // 'simple'
      applySimpleMatrixWarp(offscreenCtx, image, sx, sy, sWidth, sHeight,
                           _dx, _dy, dWidth, dHeight, scaleX, scaleY, effectiveTaper);
      break;
  }
}

// Method 1: Simple Matrix Transform (eliminates striping)
function applySimpleMatrixWarp(
  ctx: CanvasRenderingContext2D,
  image: HTMLImageElement,
  sx: number, sy: number, sWidth: number, sHeight: number,
  _dx: number, _dy: number, dWidth: number, dHeight: number,
  scaleX: number, scaleY: number,
  taper: number
) {
  ctx.save();

  // Apply perspective-like transform matrix
  const taperFactor = (taper / 100) * 0.3; // Scale down for subtle effect

  // Create transform matrix for trapezoid perspective
  // [scaleX, skewY, skewX, scaleY, translateX, translateY]
  ctx.transform(
    1, 0,                    // X scaling and Y skew
    taperFactor, 1,          // X skew (taper effect) and Y scaling
    0, 0                     // Translation
  );

  ctx.drawImage(
    image,
    sx, sy, sWidth, sHeight,
    (-dWidth * scaleX) / 2, (-dHeight * scaleY) / 2,
    dWidth * scaleX, dHeight * scaleY
  );

  ctx.restore();
}

// Method 5: Shape-Fit with Bezier Clipping (matches folder curve)
function applyShapeFitWarp(
  ctx: CanvasRenderingContext2D,
  image: HTMLImageElement,
  sx: number, sy: number, sWidth: number, sHeight: number,
  _dx: number, _dy: number, dWidth: number, dHeight: number,
  scaleX: number, scaleY: number,
  taper: number,
  _pathWidth: number, _pathHeight: number
) {
  ctx.save();

  // Create folder-matching bezier curve path
  const taperAmount = (taper / 100) * dWidth * 0.5;
  const curve = new Path2D();

  // Define trapezoid with curved edges matching folder aesthetic
  curve.moveTo(-dWidth/2, -dHeight/2);
  curve.bezierCurveTo(
    -dWidth/2, -dHeight/3,
    -dWidth/2 + taperAmount/3, dHeight/3,
    -dWidth/2 + taperAmount, dHeight/2
  );
  curve.lineTo(dWidth/2 - taperAmount, dHeight/2);
  curve.bezierCurveTo(
    dWidth/2 - taperAmount/3, dHeight/3,
    dWidth/2, -dHeight/3,
    dWidth/2, -dHeight/2
  );
  curve.closePath();

  // Clip to folder-like shape
  ctx.clip(curve);

  // Apply simple matrix transform within the clipped area
  const taperFactor = (taper / 100) * 0.2;
  ctx.transform(1, 0, taperFactor, 1, 0, 0);

  ctx.drawImage(
    image,
    sx, sy, sWidth, sHeight,
    (-dWidth * scaleX) / 2, (-dHeight * scaleY) / 2,
    dWidth * scaleX, dHeight * scaleY
  );

  ctx.restore();
}

// Method 3: Quad-based Warping (pixel-perfect folder alignment)
function applyQuadWarp(
  ctx: CanvasRenderingContext2D,
  image: HTMLImageElement,
  sx: number, sy: number, sWidth: number, sHeight: number,
  _dx: number, _dy: number, dWidth: number, dHeight: number,
  scaleX: number, scaleY: number,
  taper: number,
  _pathWidth: number, _pathHeight: number
) {
  // Create temporary canvas for pixel manipulation
  const tempCanvas = document.createElement('canvas');
  tempCanvas.width = dWidth * scaleX;
  tempCanvas.height = dHeight * scaleY;
  const tempCtx = tempCanvas.getContext('2d')!;

  // Draw source image to temp canvas
  tempCtx.drawImage(image, sx, sy, sWidth, sHeight, 0, 0, tempCanvas.width, tempCanvas.height);

  // Get image data for manipulation
  const imageData = tempCtx.getImageData(0, 0, tempCanvas.width, tempCanvas.height);
  const outputData = ctx.createImageData(tempCanvas.width, tempCanvas.height);

  const taperAmount = (taper / 100) * tempCanvas.width * 0.5;

  // Apply quadrilateral warping
  for (let y = 0; y < tempCanvas.height; y++) {
    const progress = y / tempCanvas.height;

    // Calculate taper for this row (linear interpolation)
    const rowTaper = taperAmount * progress;
    const rowWidth = tempCanvas.width - rowTaper * 2;
    const rowOffset = rowTaper;

    for (let x = 0; x < tempCanvas.width; x++) {
      // Map output pixel to source pixel
      const sourceX = Math.max(0, Math.min(tempCanvas.width - 1,
        (x - rowOffset) * (tempCanvas.width / rowWidth)
      ));

      if (sourceX >= 0 && sourceX < tempCanvas.width) {
        // Bilinear interpolation for smooth results
        const pixelIndex = (Math.floor(sourceX) + y * tempCanvas.width) * 4;
        const outputIndex = (x + y * tempCanvas.width) * 4;

        if (pixelIndex >= 0 && pixelIndex < imageData.data.length) {
          outputData.data[outputIndex] = imageData.data[pixelIndex];         // R
          outputData.data[outputIndex + 1] = imageData.data[pixelIndex + 1]; // G
          outputData.data[outputIndex + 2] = imageData.data[pixelIndex + 2]; // B
          outputData.data[outputIndex + 3] = imageData.data[pixelIndex + 3]; // A
        }
      }
    }
  }

  // Draw warped result
  tempCtx.putImageData(outputData, 0, 0);
  ctx.drawImage(tempCanvas, (-dWidth * scaleX) / 2, (-dHeight * scaleY) / 2);
}

// Draw image clipped to a specific path
// Note: Image blending modes are applied when this is called
// The image is always drawn on top of folder backgrounds for proper layering
function drawClippedImage(
  ctx: CanvasRenderingContext2D,
  image: HTMLImageElement,
  pathWidth: number,
  pathHeight: number,
  clipPathFn: (ctx: CanvasRenderingContext2D, w: number, h: number, s: any) => void
) {
  const { settings } = stateManager.getState();
  if (!image || !settings.currentImageOpacity || settings.currentImageOpacity === 0) return;
  // Create offscreen canvas for applying filters
  const dpr = window.devicePixelRatio || 1;
  const offscreenCanvas = document.createElement('canvas');
  offscreenCanvas.width = Math.floor(pathWidth * dpr);
  offscreenCanvas.height = Math.floor(pathHeight * dpr);
  const offscreenCtx = offscreenCanvas.getContext('2d')!;
  // Scale so drawing uses CSS pixels
  offscreenCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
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
    applyImageWarp(
      offscreenCtx, image,
      sx, sy, sWidth, sHeight,
      dx, dy, dWidth, dHeight,
      scaleX, scaleY,
      taper,
      settings.imageWarpMode || 'simple',
      settings.imageFolderAlignment || false,
      pathWidth, pathHeight
    );
    offscreenCtx.restore();
  }
  // Apply pre-effects
    if (settings.activePreEffect) {
        const effect = effects.find(e => e.id === settings.activePreEffect);
        if (effect) {
            effect.apply(offscreenCtx, settings.effectSettings?.[effect.id] || {});
        }
    }
  // Draw the filtered image to the main canvas with clipping
  // The image is ALWAYS drawn on top of the folder background (not between layers)
  // This ensures blend modes work correctly with the complete folder beneath
  ctx.save();
  clipPathFn(ctx, pathWidth, pathHeight, settings);
  ctx.clip();

  // Apply the selected blend mode - ensure it's a valid GlobalCompositeOperation and fall back to 'source-over'
  const maybeBlendMode = String(settings.currentBlendMode || 'source-over') as GlobalCompositeOperation;
  ctx.globalCompositeOperation = maybeBlendMode;
  ctx.globalAlpha = settings.currentImageOpacity;

  // Draw offscreen canvas into the provided context. The provided ctx is expected to be
  // scaled for DPR (so we draw using CSS size as destination). Use drawImage with
  // destination width/height in CSS pixels so scaling lines up.
  ctx.drawImage(offscreenCanvas, 0, 0, pathWidth, pathHeight);

  // Reset to default composition for subsequent drawing
  ctx.globalCompositeOperation = 'source-over';
  ctx.globalAlpha = 1.0;
  ctx.restore();
}
// Update UI controls from current state
export function updateControlsFromState() {
  const { settings } = stateManager.getState();
  // Shape controls - with null checks
  const strokeWidthSlider = document.getElementById('strokeWidthSlider') as HTMLInputElement | null;
  const strokeWidthValue = document.getElementById('strokeWidthValue') as HTMLElement | null;
  const cornerRadiusSlider = document.getElementById('cornerRadiusSlider') as HTMLInputElement | null;
  const cornerRadiusValue = document.getElementById('cornerRadiusValue') as HTMLElement | null;
  const taperAmountSlider = document.getElementById('taperAmountSlider') as HTMLInputElement | null;
  const taperAmountValue = document.getElementById('taperAmountValue') as HTMLElement | null;
  const frontOffsetYSlider = document.getElementById('frontOffsetYSlider') as HTMLInputElement | null;
  const frontOffsetYValue = document.getElementById('frontOffsetYValue') as HTMLElement | null;
  const tabWidthSlider = document.getElementById('tabWidthSlider') as HTMLInputElement | null;
  const tabWidthValue = document.getElementById('tabWidthValue') as HTMLElement | null;
  const tabOffsetSlider = document.getElementById('tabOffsetSlider') as HTMLInputElement | null;
  const tabOffsetValue = document.getElementById('tabOffsetValue') as HTMLElement | null;
  if (strokeWidthSlider) strokeWidthSlider.value = String(settings.borderWidth);
  if (strokeWidthValue) strokeWidthValue.textContent = String(settings.borderWidth);
  if (cornerRadiusSlider) cornerRadiusSlider.value = String(settings.cornerRadius);
  if (cornerRadiusValue) cornerRadiusValue.textContent = String(settings.cornerRadius);
  if (taperAmountSlider) taperAmountSlider.value = String(settings.taperAmount);
  if (taperAmountValue) taperAmountValue.textContent = String(settings.taperAmount);
  if (frontOffsetYSlider) frontOffsetYSlider.value = String(settings.frontPartOffsetY);
  if (frontOffsetYValue) frontOffsetYValue.textContent = String(settings.frontPartOffsetY);
  if (tabWidthSlider) tabWidthSlider.value = String(settings.dynamicTabWidth);
  if (tabWidthValue) tabWidthValue.textContent = String(settings.dynamicTabWidth);
  if (tabOffsetSlider) tabOffsetSlider.value = String(settings.dynamicTabOffset);
  if (tabOffsetValue) tabOffsetValue.textContent = String(settings.dynamicTabOffset);
  // Colors - Render dynamic UI
  renderGradientStopsUI('front');
  renderGradientStopsUI('back');
  renderGradientStopsUI('border');
  // Gradient controls
  const frontGradientAngle = document.getElementById('frontGradientAngle') as HTMLInputElement | null;
  const frontGradientAngleValue = document.getElementById('frontGradientAngleValue') as HTMLElement | null;
  const frontGradientSpread = document.getElementById('frontGradientSpread') as HTMLInputElement | null;
  const frontGradientSpreadValue = document.getElementById('frontGradientSpreadValue') as HTMLElement | null;
  if (frontGradientAngle) {
    frontGradientAngle.value = String(settings.frontGradientAngle);
    if (frontGradientAngleValue) frontGradientAngleValue.textContent = String(settings.frontGradientAngle) + '°';
  }
  if (frontGradientSpread) {
    frontGradientSpread.value = String(settings.frontGradientSpread);
    if (frontGradientSpreadValue)
      frontGradientSpreadValue.textContent = String(settings.frontGradientSpread) + '%';
  }
  // Image & Effects controls
  const imageOpacitySlider = document.getElementById('imageOpacitySlider');
  const imageOpacityValue = document.getElementById('imageOpacityValue');
  const imageFitSelect = document.getElementById('imageFitSelect');
  const blendModeSelect = document.getElementById('blendModeSelect');
  const highlightStrengthSlider = document.getElementById('highlightStrengthSlider');
  const highlightStrengthValue = document.getElementById('highlightStrengthValue');
  if (imageOpacitySlider) (imageOpacitySlider as HTMLInputElement).value = String(settings.currentImageOpacity);
  if (imageOpacityValue)
    imageOpacityValue.textContent = Math.round(settings.currentImageOpacity * 100) + '%';
  if (imageFitSelect) (imageFitSelect as HTMLSelectElement).value = settings.imageFit;
  if (blendModeSelect) (blendModeSelect as HTMLSelectElement).value = settings.currentBlendMode;
  if (highlightStrengthSlider) (highlightStrengthSlider as HTMLInputElement).value = String(settings.highlightStrength);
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
  if (imageBlurSlider) (imageBlurSlider as HTMLInputElement).value = String(settings.imageBlur);
  if (imageBlurValue) imageBlurValue.textContent = String(settings.imageBlur) + 'px';
  if (imageBrightnessSlider) (imageBrightnessSlider as HTMLInputElement).value = String(settings.imageBrightness);
  if (imageBrightnessValue) imageBrightnessValue.textContent = String(settings.imageBrightness) + '%';
  if (imageContrastSlider) (imageContrastSlider as HTMLInputElement).value = String(settings.imageContrast);
  if (imageContrastValue) imageContrastValue.textContent = String(settings.imageContrast) + '%';
  if (imageSaturationSlider) (imageSaturationSlider as HTMLInputElement).value = String(settings.imageSaturation);
  if (imageSaturationValue) imageSaturationValue.textContent = String(settings.imageSaturation) + '%';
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
  if (imageScaleXSlider) (imageScaleXSlider as HTMLInputElement).value = String(settings.imageScaleX);
  if (imageScaleXValue) imageScaleXValue.textContent = String(settings.imageScaleX) + '%';
  if (imageScaleYSlider) (imageScaleYSlider as HTMLInputElement).value = String(settings.imageScaleY);
  if (imageScaleYValue) imageScaleYValue.textContent = String(settings.imageScaleY) + '%';
  if (imageOffsetXSlider) (imageOffsetXSlider as HTMLInputElement).value = String(settings.imageOffsetX);
  if (imageOffsetXValue) imageOffsetXValue.textContent = String(settings.imageOffsetX) + 'px';
  if (imageOffsetYSlider) (imageOffsetYSlider as HTMLInputElement).value = String(settings.imageOffsetY);
  if (imageOffsetYValue) imageOffsetYValue.textContent = String(settings.imageOffsetY) + 'px';
  if (imageRotationSlider) (imageRotationSlider as HTMLInputElement).value = String(settings.imageRotation);
  if (imageRotationValue) imageRotationValue.textContent = String(settings.imageRotation) + '°';
  // Shadow controls
  const shadowToggle = document.getElementById('shadowToggle') as HTMLInputElement | null;
  if (shadowToggle) shadowToggle.checked = settings.dropShadowEnabled;
}
export function drawIcon() {
  if (!ctx || !canvas) {
    console.error('Canvas or context not available');
    return;
  }
  const { settings, loadedImage } = stateManager.getState();
  const selectedShape = shapeRegistry.get(settings.currentShapeId);
  if (!selectedShape) {
    console.error(`Shape with id "${settings.currentShapeId}" not found.`);
    setMessage(`❌ Shape "${settings.currentShapeId}" not found`, 'error');
    return;
  }

  showDownloadLoading();
  showCanvas();

  setTimeout(() => {
    try {
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = 'high';
      const dpr = window.devicePixelRatio || 1;
      // css sizes in user (CSS) pixels
      const cssWidth = canvas.width / dpr;
      const cssHeight = canvas.height / dpr;
      const basePadding = settings.borderWidth > 0 ? settings.borderWidth : 2;
      const shadowBlur = settings.dropShadowEnabled ? Math.max(0, settings.shadowBlur) : 0;
      const shadowOffsetX = settings.dropShadowEnabled ? settings.shadowOffsetX : 0;
      const shadowOffsetY = settings.dropShadowEnabled ? settings.shadowOffsetY : 0;
      const blurPadding = shadowBlur * 2;
      const leftPadding = basePadding + blurPadding + Math.max(0, -shadowOffsetX);
      const rightPadding = basePadding + blurPadding + Math.max(0, shadowOffsetX);
      const topPadding = basePadding + blurPadding + Math.max(0, -shadowOffsetY);
      const bottomPadding = basePadding + blurPadding + Math.max(0, shadowOffsetY);
      // Use CSS pixel dimensions for layout calculations (we'll scale contexts for DPR)
      const effW = Math.max(10, cssWidth - (leftPadding + rightPadding));
      const effH = Math.max(10, cssHeight - (topPadding + bottomPadding));
      const translateX = leftPadding;
      const translateY = topPadding;

      // Clear the full pixel-backed canvas
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      // Set up high-DPI aware transform so drawing uses CSS pixels
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.save();
      ctx.lineJoin = 'round';
      ctx.lineCap = 'round';

      const offscreenCanvas = document.createElement('canvas');
      // offscreen canvas must match pixel backing
      offscreenCanvas.width = Math.floor(cssWidth * dpr);
      offscreenCanvas.height = Math.floor(cssHeight * dpr);
      const offCtx = offscreenCanvas.getContext('2d')!;
      // Scale offscreen context so coordinates are in CSS pixels
      offCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
      offCtx.lineJoin = 'round';
      offCtx.lineCap = 'round';
      offCtx.translate(translateX, translateY);

      // Draw back panel first and clip out the overlapping front area to keep outlines authentic
      if (selectedShape.drawBack) {
        offCtx.save();
        selectedShape.drawBack(offCtx, effW, effH, settings);
        if (selectedShape.supportsGradients) {
          const offsetY = ((settings.backGradientOffsetY || 0) * effH) / 100;
          const gradPoints = getGradientPoints(
            settings.backGradientAngle,
            effW,
            effH,
            settings.backGradientSpread,
            offsetY
          );
          const grad = offCtx.createLinearGradient(gradPoints.x0, gradPoints.y0, gradPoints.x1, gradPoints.y1);
          settings.backGradientStops.forEach((color, idx, arr) =>
            grad.addColorStop(idx / (arr.length - 1 || 1), color)
          );
          offCtx.fillStyle = grad;
        } else {
          offCtx.fillStyle = settings.backGradientStops[0] || '#313244';
        }
        offCtx.fill();
        // Remove the area where the front panel will sit so back outlines do not bleed through
        offCtx.save();
        offCtx.globalCompositeOperation = 'destination-out';
        offCtx.fillStyle = 'rgba(0,0,0,1)';
        selectedShape.drawFront(offCtx, effW, effH, settings);
        offCtx.fill();
        offCtx.restore();

        // Show the clipped image within the back panel interior without touching its border
        if (loadedImage) {
          offCtx.save();
          drawClippedImage(offCtx, loadedImage, effW, effH, selectedShape.drawBack);
          offCtx.globalCompositeOperation = 'destination-out';
          offCtx.fillStyle = 'rgba(0,0,0,1)';
          selectedShape.drawFront(offCtx, effW, effH, settings);
          offCtx.fill();
          offCtx.restore();
        }

        // Restore default composition and redraw outlines on top
        if (selectedShape.supportsBorder && settings.borderWidth > 0) {
          selectedShape.drawBack(offCtx, effW, effH, settings);
          offCtx.lineWidth = settings.borderWidth;
          if (settings.borderGradientStops && settings.borderGradientStops.length > 0) {
            const borderOffsetY = ((settings.borderGradientOffsetY || 0) * effH) / 100;
            const borderGradPoints = getGradientPoints(
              settings.borderGradientAngle,
              effW,
              effH,
              settings.borderGradientSpread,
              borderOffsetY
            );
            const grad = offCtx.createLinearGradient(
              borderGradPoints.x0,
              borderGradPoints.y0,
              borderGradPoints.x1,
              borderGradPoints.y1
            );
            settings.borderGradientStops.forEach((c, i, a) => grad.addColorStop(i / (a.length - 1 || 1), c));
            offCtx.strokeStyle = grad;
          } else {
            offCtx.strokeStyle = settings.borderGradientStops?.[0] || '#cba6f7';
          }
          offCtx.stroke();
        }

        if (settings.highlightStrength > 0 && settings.borderWidth > 1) {
          selectedShape.drawBack(offCtx, effW, effH, settings);
          offCtx.lineWidth = Math.max(1, settings.borderWidth / 3);
          offCtx.strokeStyle = `rgba(255, 255, 255, ${settings.highlightStrength})`;
          offCtx.stroke();
        }
        offCtx.restore();
      }

      // Draw front panel fill
      offCtx.save();
      selectedShape.drawFront(offCtx, effW, effH, settings);
      offCtx.clip();
      if (selectedShape.supportsGradients) {
        const offsetY = ((settings.frontGradientOffsetY || 0) * effH) / 100;
        const gradPoints = getGradientPoints(settings.frontGradientAngle, effW, effH, settings.frontGradientSpread, offsetY);
        const grad = offCtx.createLinearGradient(gradPoints.x0, gradPoints.y0, gradPoints.x1, gradPoints.y1);
        settings.frontGradientStops.forEach((color, idx, arr) =>
          grad.addColorStop(idx / (arr.length - 1 || 1), toOpaqueColor(color))
        );
        offCtx.fillStyle = grad;
      } else {
        offCtx.fillStyle = toOpaqueColor(settings.frontGradientStops[0] || '#45475a');
      }
      offCtx.fill();
      offCtx.restore();

      // Draw image
      if (loadedImage) {
        drawClippedImage(offCtx, loadedImage, effW, effH, selectedShape.drawFront);
      }

      // Draw front border
      if (selectedShape.supportsBorder && settings.borderWidth > 0) {
        selectedShape.drawFront(offCtx, effW, effH, settings);
        offCtx.lineWidth = settings.borderWidth;
        if (settings.borderGradientStops && settings.borderGradientStops.length > 1) {
          const offsetY = ((settings.borderGradientOffsetY || 0) * effH) / 100;
          const gradPoints = getGradientPoints(settings.borderGradientAngle, effW, effH, settings.borderGradientSpread, offsetY);
          const grad = offCtx.createLinearGradient(gradPoints.x0, gradPoints.y0, gradPoints.x1, gradPoints.y1);
          settings.borderGradientStops.forEach((c, i, a) => grad.addColorStop(i / (a.length - 1 || 1), c));
          offCtx.strokeStyle = grad;
        } else {
          offCtx.strokeStyle = settings.borderGradientStops[0] || '#cba6f7';
        }
        offCtx.stroke();
      }

      // Draw front highlight on top if enabled
      if (settings.highlightStrength > 0 && settings.borderWidth > 1) {
        offCtx.save();
        selectedShape.drawFront(offCtx, effW, effH, settings);
        offCtx.lineWidth = Math.max(1, settings.borderWidth / 3);
        offCtx.strokeStyle = `rgba(255, 255, 255, ${settings.highlightStrength})`;
        offCtx.stroke();
        offCtx.restore();
      }

      // Draw overlays
      drawTextOverlay(offCtx, effW, effH);
      drawBadge(offCtx, effW, effH);

      // Composite offscreen content back to the main canvas, optionally with a drop shadow
      if (settings.dropShadowEnabled) {
        ctx.save();
        ctx.shadowColor = hexToRgba(settings.shadowColor, settings.shadowOpacity);
        ctx.shadowBlur = settings.shadowBlur;
        ctx.shadowOffsetX = settings.shadowOffsetX;
        ctx.shadowOffsetY = settings.shadowOffsetY;
        ctx.drawImage(offscreenCanvas, 0, 0, cssWidth, cssHeight);
        ctx.restore();
      } else {
        ctx.drawImage(offscreenCanvas, 0, 0, cssWidth, cssHeight);
      }

      // Post-effects
      if (settings.activePostEffect) {
        const effect = effects.find(e => e.id === settings.activePostEffect);
        if (effect) {
          effect.apply(ctx, settings.effectSettings?.[effect.id] || {});
        }
      }

      ctx.restore();

      const downloadLink = document.getElementById('downloadLink') as HTMLAnchorElement;
      if (downloadLink && canvas) {
        const dataURL = canvas.toDataURL('image/png');
        downloadLink.href = dataURL;
        downloadLink.download = `${settings.currentShapeId}-icon.png`;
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