// Drawing Functions
// Contains all canvas drawing logic for the folder icon generator
import { canvas, ctx } from './dom-elements.ts';
import { settings, loadedImage, TAB_HEIGHT, BACK_PANEL_INSET } from './state.ts';
import { setMessage, hexToRgba } from './utils.ts';
import { renderGradientStopsUI } from './gradients.ts';
import { drawTextOverlay } from './text-overlay.ts';
import { drawBadge } from './badge.ts';
import { effects } from './effects.ts';
import { shapeRegistry, ShapeDefinition } from './shapes.ts';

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
function drawSelectedShape(
  offCtx: CanvasRenderingContext2D,
  effW: number,
  effH: number,
  part: 'front' | 'back'
) {
  const selectedShape = shapeRegistry.get(settings.currentShapeId);
  if (!selectedShape) return;

  const shapeSettings = {
    ...selectedShape.defaultSettings,
    ...(settings.shapeSettings[selectedShape.id] || {}),
  };

  offCtx.save();

  if (part === 'back' && selectedShape.drawBack) {
    selectedShape.drawBack(offCtx, effW - BACK_PANEL_INSET, effH - BACK_PANEL_INSET, shapeSettings);
  } else {
    selectedShape.drawFront(offCtx, effW, effH, shapeSettings);
  }

  offCtx.restore();
}

// NEW: Advanced taper/warp methods
function applyImageWarp(
  offscreenCtx: CanvasRenderingContext2D,
  image: HTMLImageElement,
  sx: number,
  sy: number,
  sWidth: number,
  sHeight: number,
  dx: number,
  dy: number,
  dWidth: number,
  dHeight: number,
  scaleX: number,
  scaleY: number,
  taper: number,
  warpMode: string,
  folderAlignment: boolean,
  pathWidth: number,
  pathHeight: number
) {
  if (taper === 0 && !folderAlignment) {
    // No warping needed - use standard draw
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
    return;
  }

  const effectiveTaper = folderAlignment
    ? Math.max(taper, 15) // Auto-align uses minimum 15% taper for folder shape
    : taper;

  switch (warpMode) {
    case 'shape-fit':
      applyShapeFitWarp(
        offscreenCtx,
        image,
        sx,
        sy,
        sWidth,
        sHeight,
        dx,
        dy,
        dWidth,
        dHeight,
        scaleX,
        scaleY,
        effectiveTaper,
        pathWidth,
        pathHeight
      );
      break;

    case 'quad-warp':
      applyQuadWarp(
        offscreenCtx,
        image,
        sx,
        sy,
        sWidth,
        sHeight,
        dx,
        dy,
        dWidth,
        dHeight,
        scaleX,
        scaleY,
        effectiveTaper,
        pathWidth,
        pathHeight
      );
      break;

    default: // 'simple'
      applySimpleMatrixWarp(
        offscreenCtx,
        image,
        sx,
        sy,
        sWidth,
        sHeight,
        dx,
        dy,
        dWidth,
        dHeight,
        scaleX,
        scaleY,
        effectiveTaper
      );
      break;
  }
}

// Method 1: Simple Matrix Transform (eliminates striping)
function applySimpleMatrixWarp(
  ctx: CanvasRenderingContext2D,
  image: HTMLImageElement,
  sx: number,
  sy: number,
  sWidth: number,
  sHeight: number,
  dx: number,
  dy: number,
  dWidth: number,
  dHeight: number,
  scaleX: number,
  scaleY: number,
  taper: number
) {
  ctx.save();

  // Apply perspective-like transform matrix
  const taperFactor = (taper / 100) * 0.3; // Scale down for subtle effect

  // Create transform matrix for trapezoid perspective
  // [scaleX, skewY, skewX, scaleY, translateX, translateY]
  ctx.transform(
    1,
    0, // X scaling and Y skew
    taperFactor,
    1, // X skew (taper effect) and Y scaling
    0,
    0 // Translation
  );

  ctx.drawImage(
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

  ctx.restore();
}

// Method 5: Shape-Fit with Bezier Clipping (matches folder curve)
function applyShapeFitWarp(
  ctx: CanvasRenderingContext2D,
  image: HTMLImageElement,
  sx: number,
  sy: number,
  sWidth: number,
  sHeight: number,
  dx: number,
  dy: number,
  dWidth: number,
  dHeight: number,
  scaleX: number,
  scaleY: number,
  taper: number,
  pathWidth: number,
  pathHeight: number
) {
  ctx.save();

  // Create folder-matching bezier curve path
  const taperAmount = (taper / 100) * dWidth * 0.5;
  const curve = new Path2D();

  // Define trapezoid with curved edges matching folder aesthetic
  curve.moveTo(-dWidth / 2, -dHeight / 2);
  curve.bezierCurveTo(
    -dWidth / 2,
    -dHeight / 3,
    -dWidth / 2 + taperAmount / 3,
    dHeight / 3,
    -dWidth / 2 + taperAmount,
    dHeight / 2
  );
  curve.lineTo(dWidth / 2 - taperAmount, dHeight / 2);
  curve.bezierCurveTo(
    dWidth / 2 - taperAmount / 3,
    dHeight / 3,
    dWidth / 2,
    -dHeight / 3,
    dWidth / 2,
    -dHeight / 2
  );
  curve.closePath();

  // Clip to folder-like shape
  ctx.clip(curve);

  // Apply simple matrix transform within the clipped area
  const taperFactor = (taper / 100) * 0.2;
  ctx.transform(1, 0, taperFactor, 1, 0, 0);

  ctx.drawImage(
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

  ctx.restore();
}

// Method 3: Quad-based Warping (pixel-perfect folder alignment)
function applyQuadWarp(
  ctx: CanvasRenderingContext2D,
  image: HTMLImageElement,
  sx: number,
  sy: number,
  sWidth: number,
  sHeight: number,
  dx: number,
  dy: number,
  dWidth: number,
  dHeight: number,
  scaleX: number,
  scaleY: number,
  taper: number,
  pathWidth: number,
  pathHeight: number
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
      const sourceX = Math.max(
        0,
        Math.min(tempCanvas.width - 1, (x - rowOffset) * (tempCanvas.width / rowWidth))
      );

      if (sourceX >= 0 && sourceX < tempCanvas.width) {
        // Bilinear interpolation for smooth results
        const pixelIndex = (Math.floor(sourceX) + y * tempCanvas.width) * 4;
        const outputIndex = (x + y * tempCanvas.width) * 4;

        if (pixelIndex >= 0 && pixelIndex < imageData.data.length) {
          outputData.data[outputIndex] = imageData.data[pixelIndex]; // R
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
function getShapeClipPath(
  shape: ShapeDefinition,
  w: number,
  h: number,
  shapeSettings: any
): (ctx: CanvasRenderingContext2D) => void {
  return (ctx: CanvasRenderingContext2D) => {
    shape.drawFront(ctx, w, h, {
      ...shape.defaultSettings,
      ...shapeSettings[shape.id],
    });
  };
}
// Draw image clipped to a specific path
// Note: Image blending modes are applied when this is called
// The image is always drawn on top of folder backgrounds for proper layering
function drawClippedImage(
  ctx: CanvasRenderingContext2D,
  image: HTMLImageElement,
  pathWidth: number,
  pathHeight: number
) {
  if (!image || !settings.currentImageOpacity || settings.currentImageOpacity === 0) return;
  // Create offscreen canvas for applying filters
  const offscreenCanvas = document.createElement('canvas');
  offscreenCanvas.width = pathWidth;
  offscreenCanvas.height = pathHeight;
  const offscreenCtx = offscreenCanvas.getContext('2d')!;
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
      offscreenCtx,
      image,
      sx,
      sy,
      sWidth,
      sHeight,
      dx,
      dy,
      dWidth,
      dHeight,
      scaleX,
      scaleY,
      taper,
      settings.imageWarpMode || 'simple',
      settings.imageFolderAlignment || false,
      pathWidth,
      pathHeight
    );
    offscreenCtx.restore();
  }
  // Apply pre-effects
  if (settings.activePreEffect) {
    const effect = effects.find((e) => e.id === settings.activePreEffect);
    if (effect) {
      effect.apply(offscreenCtx, settings.effectSettings?.[effect.id] || {});
    }
  }
  // Draw the filtered image to the main canvas with clipping
  // The image is ALWAYS drawn on top of the folder background (not between layers)
  // This ensures blend modes work correctly with the complete folder beneath
  ctx.save();
  const selectedShape = shapeRegistry.get(settings.currentShapeId);
  if (selectedShape) {
    const clipPathFn = getShapeClipPath(
      selectedShape,
      pathWidth,
      pathHeight,
      settings.shapeSettings
    );
    clipPathFn(ctx);
    ctx.clip();
  }

  // Apply the selected blend mode - ensure it's a valid GlobalCompositeOperation and fall back to 'source-over'
  const maybeBlendMode = String(
    settings.currentBlendMode || 'source-over'
  ) as GlobalCompositeOperation;
  ctx.globalCompositeOperation = maybeBlendMode;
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
  const frontGradientAngleValue = document.getElementById(
    'frontGradientAngleValue'
  ) as HTMLElement | null;
  const frontGradientSpread = document.getElementById(
    'frontGradientSpread'
  ) as HTMLInputElement | null;
  const frontGradientSpreadValue = document.getElementById(
    'frontGradientSpreadValue'
  ) as HTMLElement | null;
  if (frontGradientAngle) {
    frontGradientAngle.value = String(settings.frontGradientAngle);
    if (frontGradientAngleValue)
      frontGradientAngleValue.textContent = String(settings.frontGradientAngle) + '°';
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
  if (imageOpacitySlider)
    (imageOpacitySlider as HTMLInputElement).value = String(settings.currentImageOpacity);
  if (imageOpacityValue)
    imageOpacityValue.textContent = Math.round(settings.currentImageOpacity * 100) + '%';
  if (imageFitSelect) (imageFitSelect as HTMLSelectElement).value = settings.imageFit;
  if (blendModeSelect) (blendModeSelect as HTMLSelectElement).value = settings.currentBlendMode;
  if (highlightStrengthSlider)
    (highlightStrengthSlider as HTMLInputElement).value = String(settings.highlightStrength);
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
  if (imageBrightnessSlider)
    (imageBrightnessSlider as HTMLInputElement).value = String(settings.imageBrightness);
  if (imageBrightnessValue) imageBrightnessValue.textContent = String(settings.imageBrightness) + '%';
  if (imageContrastSlider)
    (imageContrastSlider as HTMLInputElement).value = String(settings.imageContrast);
  if (imageContrastValue) imageContrastValue.textContent = String(settings.imageContrast) + '%';
  if (imageSaturationSlider)
    (imageSaturationSlider as HTMLInputElement).value = String(settings.imageSaturation);
  if (imageSaturationValue)
    imageSaturationValue.textContent = String(settings.imageSaturation) + '%';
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
  if (imageOffsetXSlider)
    (imageOffsetXSlider as HTMLInputElement).value = String(settings.imageOffsetX);
  if (imageOffsetXValue) imageOffsetXValue.textContent = String(settings.imageOffsetX) + 'px';
  if (imageOffsetYSlider)
    (imageOffsetYSlider as HTMLInputElement).value = String(settings.imageOffsetY);
  if (imageOffsetYValue) imageOffsetYValue.textContent = String(settings.imageOffsetY) + 'px';
  if (imageRotationSlider)
    (imageRotationSlider as HTMLInputElement).value = String(settings.imageRotation);
  if (imageRotationValue) imageRotationValue.textContent = String(settings.imageRotation) + '°';
  // Shadow controls
  const shadowToggle = document.getElementById('shadowToggle') as HTMLInputElement | null;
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

      // STEP 1: Draw fills on offscreen canvas (no shadows)
      drawSelectedShape(offCtx, effW, effH, 'back');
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

      drawSelectedShape(offCtx, effW, effH, 'front');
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
      drawClippedImage(offCtx, loadedImage, effW, effH);

      // STEP 3: Draw borders on offscreen canvas (included in shadow)
      // Back part border
      drawSelectedShape(offCtx, effW, effH, 'back');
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
        drawSelectedShape(offCtx, effW, effH, 'back');
        offCtx.lineWidth = Math.max(1, settings.borderWidth / 3);
        offCtx.strokeStyle = `rgba(255, 255, 255, ${settings.highlightStrength})`;
        offCtx.stroke();
      }

      // Front part border
      drawSelectedShape(offCtx, effW, effH, 'front');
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
        drawSelectedShape(offCtx, effW, effH, 'front');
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
        drawSelectedShape(ctx, effW, effH, 'back');
        ctx.fillStyle = 'rgba(0, 0, 0, 0.01)'; // Nearly transparent to create shadow
        ctx.fill();

        drawSelectedShape(ctx, effW, effH, 'front');
        ctx.fillStyle = 'rgba(0, 0, 0, 0.01)'; // Nearly transparent to create shadow
        ctx.fill();

        ctx.restore();
      }

      // Draw the offscreen canvas (with all the actual content) on top
      ctx.drawImage(offscreenCanvas, 0, 0);

      // Apply post-effects
      if (settings.activePostEffect) {
        const effect = effects.find((e) => e.id === settings.activePostEffect);
        if (effect) {
          effect.apply(ctx, settings.effectSettings?.[effect.id] || {});
        }
      }

      ctx.restore(); // Restore initial canvas state

      // Update download link
      const downloadLink = document.getElementById('downloadLink') as HTMLAnchorElement;
      if (downloadLink && canvas) {
        const dataURL = canvas.toDataURL('image/png');
        downloadLink.href = dataURL;
        // Provide a default filename
        downloadLink.download = 'folder-icon.png';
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