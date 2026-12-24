// src/core/canvas/drawing-core.ts
import type { FolderIconSettings } from '../state/state-manager';
import { shapeRegistry } from '../../features/shapes/shapes';
import { setMessage, hexToRgba, toOpaqueColor } from '../../shared/utils';
import { drawTextOverlay as drawTextOverlayImpl } from '../../features/text-overlay/text-overlay';
import { drawBadge as drawBadgeImpl } from '../../features/badges/badge';
import { effects } from '../../features/effects/effects';

export const CANONICAL_DESIGN_WIDTH = 500;

export interface RenderState {
  settings: FolderIconSettings;
  loadedImage: HTMLImageElement | null;
}

export interface LayerDims {
  scale: number;
  logicalWidth: number;
  logicalHeight: number;
  effW: number;
  effH: number;
  translateX: number;
  translateY: number;
}

export interface RenderOptions {
  dpr?: number;
  clear?: boolean;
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

/**
 * Computes logical drawing dimensions from a pixel target size. The design
 * space is normalized to a fixed canonical width so settings (stroke widths,
 * radii, font sizes, shadows, etc.) scale proportionally at any resolution.
 */
export function getLayerDimensions(
  pixelWidth: number,
  pixelHeight: number,
  settings: FolderIconSettings
): LayerDims {
  const scale = Math.max(1, pixelWidth) / CANONICAL_DESIGN_WIDTH;
  const logicalWidth = CANONICAL_DESIGN_WIDTH;
  const logicalHeight = Math.max(1, pixelHeight) / scale;

  const basePadding = settings.borderWidth > 0 ? settings.borderWidth : 2;
  const shadowBlur = settings.dropShadowEnabled ? Math.max(0, settings.shadowBlur) : 0;
  const shadowOffsetX = settings.dropShadowEnabled ? settings.shadowOffsetX : 0;
  const shadowOffsetY = settings.dropShadowEnabled ? settings.shadowOffsetY : 0;
  const blurPadding = shadowBlur * 2;
  const leftPadding = basePadding + blurPadding + Math.max(0, -shadowOffsetX);
  const rightPadding = basePadding + blurPadding + Math.max(0, shadowOffsetX);
  const topPadding = basePadding + blurPadding + Math.max(0, -shadowOffsetY);
  const bottomPadding = basePadding + blurPadding + Math.max(0, shadowOffsetY);

  const effW = Math.max(10, logicalWidth - (leftPadding + rightPadding));
  const effH = Math.max(10, logicalHeight - (topPadding + bottomPadding));

  return {
    scale,
    logicalWidth,
    logicalHeight,
    effW,
    effH,
    translateX: leftPadding,
    translateY: topPadding,
  };
}

function applyLayerTransform(ctx: CanvasRenderingContext2D, dims: LayerDims): void {
  ctx.setTransform(dims.scale, 0, 0, dims.scale, 0, 0);
  ctx.translate(dims.translateX, dims.translateY);
}

// Helper to setup context for a layer
function setupLayerContext(
  ctx: CanvasRenderingContext2D,
  state: RenderState,
  precomputed?: LayerDims
): LayerDims {
  const dims =
    precomputed ?? getLayerDimensions(ctx.canvas.width, ctx.canvas.height, state.settings);
  applyLayerTransform(ctx, dims);
  return dims;
}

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
    offscreenCtx.drawImage(
      image,
      sx, sy, sWidth, sHeight,
      (-dWidth * scaleX) / 2, (-dHeight * scaleY) / 2,
      dWidth * scaleX, dHeight * scaleY
    );
    return;
  }

  const effectiveTaper = folderAlignment ?
    Math.max(taper, 15) :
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

function applySimpleMatrixWarp(
  ctx: CanvasRenderingContext2D,
  image: HTMLImageElement,
  sx: number, sy: number, sWidth: number, sHeight: number,
  _dx: number, _dy: number, dWidth: number, dHeight: number,
  scaleX: number, scaleY: number,
  taper: number
) {
  ctx.save();
  const taperFactor = (taper / 100) * 0.3;
  ctx.transform(
    1, 0,
    taperFactor, 1,
    0, 0
  );

  ctx.drawImage(
    image,
    sx, sy, sWidth, sHeight,
    (-dWidth * scaleX) / 2, (-dHeight * scaleY) / 2,
    dWidth * scaleX, dHeight * scaleY
  );

  ctx.restore();
}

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
  const taperAmount = (taper / 100) * dWidth * 0.5;
  const curve = new Path2D();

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

  ctx.clip(curve);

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

function applyQuadWarp(
  ctx: CanvasRenderingContext2D,
  image: HTMLImageElement,
  sx: number, sy: number, sWidth: number, sHeight: number,
  _dx: number, _dy: number, dWidth: number, dHeight: number,
  scaleX: number, scaleY: number,
  taper: number,
  _pathWidth: number, _pathHeight: number
) {
  const tempCanvas = document.createElement('canvas');
  tempCanvas.width = dWidth * scaleX;
  tempCanvas.height = dHeight * scaleY;
  const tempCtx = tempCanvas.getContext('2d')!;

  tempCtx.drawImage(image, sx, sy, sWidth, sHeight, 0, 0, tempCanvas.width, tempCanvas.height);

  const imageData = tempCtx.getImageData(0, 0, tempCanvas.width, tempCanvas.height);
  const outputData = ctx.createImageData(tempCanvas.width, tempCanvas.height);

  const taperAmount = (taper / 100) * tempCanvas.width * 0.5;

  for (let y = 0; y < tempCanvas.height; y++) {
    const progress = y / tempCanvas.height;
    const rowTaper = taperAmount * progress;
    const rowWidth = tempCanvas.width - rowTaper * 2;
    const rowOffset = rowTaper;

    for (let x = 0; x < tempCanvas.width; x++) {
      const sourceX = Math.max(0, Math.min(tempCanvas.width - 1,
        (x - rowOffset) * (tempCanvas.width / rowWidth)
      ));

      if (sourceX >= 0 && sourceX < tempCanvas.width) {
        const pixelIndex = (Math.floor(sourceX) + y * tempCanvas.width) * 4;
        const outputIndex = (x + y * tempCanvas.width) * 4;

        if (pixelIndex >= 0 && pixelIndex < imageData.data.length) {
          outputData.data[outputIndex] = imageData.data[pixelIndex];
          outputData.data[outputIndex + 1] = imageData.data[pixelIndex + 1];
          outputData.data[outputIndex + 2] = imageData.data[pixelIndex + 2];
          outputData.data[outputIndex + 3] = imageData.data[pixelIndex + 3];
        }
      }
    }
  }

  tempCtx.putImageData(outputData, 0, 0);
  ctx.drawImage(tempCanvas, (-dWidth * scaleX) / 2, (-dHeight * scaleY) / 2);
}

function drawClippedImage(
  ctx: CanvasRenderingContext2D,
  image: HTMLImageElement,
  pathWidth: number,
  pathHeight: number,
  clipPathFn: (ctx: CanvasRenderingContext2D, w: number, h: number, s: any) => void,
  settings: FolderIconSettings,
  renderScale: number
) {
  if (!image || !settings.currentImageOpacity || settings.currentImageOpacity === 0) return;
  const offscreenCanvas = document.createElement('canvas');
  const offscreenWidth = Math.max(1, Math.ceil(pathWidth * renderScale));
  const offscreenHeight = Math.max(1, Math.ceil(pathHeight * renderScale));
  offscreenCanvas.width = offscreenWidth;
  offscreenCanvas.height = offscreenHeight;
  const offscreenCtx = offscreenCanvas.getContext('2d')!;
  offscreenCtx.setTransform(
    offscreenWidth / pathWidth,
    0,
    0,
    offscreenHeight / pathHeight,
    0,
    0
  );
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
    const blur = settings.imageBlur || 0;
    const brightness = settings.imageBrightness || 100;
    const contrast = settings.imageContrast || 100;
    const saturation = settings.imageSaturation || 100;
    const highlight = settings.highlightStrength ? settings.highlightStrength * 100 : 0;
    let filterString = '';
    if (blur > 0) filterString += `blur(${blur * renderScale}px) `;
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
  if (settings.activePreEffect) {
    const effect = effects.find(e => e.id === settings.activePreEffect);
    if (effect) {
      effect.apply(offscreenCtx, settings.effectSettings?.[effect.id] || {});
    }
  }
  ctx.save();
  clipPathFn(ctx, pathWidth, pathHeight, settings);
  ctx.clip();

  const maybeBlendMode = String(settings.currentBlendMode || 'source-over') as GlobalCompositeOperation;
  ctx.globalCompositeOperation = maybeBlendMode;
  ctx.globalAlpha = settings.currentImageOpacity;

  ctx.drawImage(offscreenCanvas, 0, 0, pathWidth, pathHeight);

  ctx.globalCompositeOperation = 'source-over';
  ctx.globalAlpha = 1.0;
  ctx.restore();
}

/**
 * Renders a complete icon into any 2D canvas at native resolution.
 * The target size is normalized to a canonical design width so exports at
 * 256–2048px stay crisp without upscaling a screen-bitmap preview.
 */
export function renderIcon(
  ctx: CanvasRenderingContext2D,
  targetWidth: number,
  targetHeight: number,
  state: RenderState,
  options: RenderOptions = {}
): void {
  const dpr = options.dpr ?? 1;
  const pixelWidth = Math.max(1, Math.round(targetWidth * dpr));
  const pixelHeight = Math.max(1, Math.round(targetHeight * dpr));
  const dims = getLayerDimensions(pixelWidth, pixelHeight, state.settings);

  if (options.clear ?? true) {
    ctx.save();
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, ctx.canvas.width, ctx.canvas.height);
    ctx.restore();
  }

  if (state.settings.dropShadowEnabled) {
    drawShadowLayer(ctx, state, dims);
  }
  drawBackPanel(ctx, state, dims);
  drawFrontPanel(ctx, state, dims);
  drawBorder(ctx, state, dims);
  if (state.loadedImage) {
    drawImageLayer(ctx, state, dims);
  }
  if (state.settings.textOverlayEnabled) {
    drawTextOverlay(ctx, state, dims);
  }
  if (state.settings.badgeEnabled) {
    drawBadge(ctx, state, dims);
  }
}

export function drawBackPanel(
  ctx: CanvasRenderingContext2D,
  state: RenderState,
  precomputedDims?: LayerDims
) {
    const { settings, loadedImage } = state;
    const dims = setupLayerContext(ctx, state, precomputedDims);
    const selectedShape = shapeRegistry.get(settings.currentShapeId);

    if (!selectedShape) {
        const availableShapes = Array.from(shapeRegistry.keys()).join(', ');
        setMessage(
            `⚠️ Shape "${settings.currentShapeId}" not found. Available: ${availableShapes}`,
            'warning'
        );
        // Fallback to folder
        const fallback = shapeRegistry.get('folder');
        if (fallback) {
            return drawBackPanel(
                ctx,
                { ...state, settings: { ...settings, currentShapeId: 'folder' } },
                dims
            );
        }
        return;
    }

    if (!selectedShape.drawBack) return;

    const { effW, effH } = dims;

    ctx.save();
    selectedShape.drawBack(ctx, effW, effH, settings);
    if (selectedShape.supportsGradients) {
          const offsetY = ((settings.backGradientOffsetY || 0) * effH) / 100;
          const gradPoints = getGradientPoints(
            settings.backGradientAngle,
            effW,
            effH,
            settings.backGradientSpread,
            offsetY
          );
          const grad = ctx.createLinearGradient(gradPoints.x0, gradPoints.y0, gradPoints.x1, gradPoints.y1);
          settings.backGradientStops.forEach((color: string, idx: number, arr: string[]) =>
            grad.addColorStop(idx / (arr.length - 1 || 1), color)
          );
          ctx.fillStyle = grad;
    } else {
          ctx.fillStyle = settings.backGradientStops[0] || '#313244';
    }
    ctx.fill();

    ctx.save();
    ctx.globalCompositeOperation = 'destination-out';
    ctx.fillStyle = 'rgba(0,0,0,1)';
    selectedShape.drawFront(ctx, effW, effH, settings);
    ctx.fill();
    ctx.restore();

    if (loadedImage) {
          ctx.save();
          drawClippedImage(ctx, loadedImage, effW, effH, selectedShape.drawBack, settings, dims.scale);
          ctx.globalCompositeOperation = 'destination-out';
          ctx.fillStyle = 'rgba(0,0,0,1)';
          selectedShape.drawFront(ctx, effW, effH, settings);
          ctx.fill();
          ctx.restore();
    }

    if (selectedShape.supportsBorder && settings.borderWidth > 0) {
          selectedShape.drawBack(ctx, effW, effH, settings);
          ctx.lineWidth = settings.borderWidth;
          if (settings.borderGradientStops && settings.borderGradientStops.length > 0) {
            const borderOffsetY = ((settings.borderGradientOffsetY || 0) * effH) / 100;
            const borderGradPoints = getGradientPoints(
              settings.borderGradientAngle,
              effW,
              effH,
              settings.borderGradientSpread,
              borderOffsetY
            );
            const grad = ctx.createLinearGradient(
              borderGradPoints.x0,
              borderGradPoints.y0,
              borderGradPoints.x1,
              borderGradPoints.y1
            );
            settings.borderGradientStops.forEach((c: string, i: number, a: string[]) => grad.addColorStop(i / (a.length - 1 || 1), c));
            ctx.strokeStyle = grad;
          } else {
            ctx.strokeStyle = settings.borderGradientStops?.[0] || '#cba6f7';
          }
          ctx.stroke();
    }

    if (settings.highlightStrength > 0 && settings.borderWidth > 1) {
          selectedShape.drawBack(ctx, effW, effH, settings);
          ctx.lineWidth = Math.max(1, settings.borderWidth / 3);
          ctx.strokeStyle = `rgba(255, 255, 255, ${settings.highlightStrength})`;
          ctx.stroke();
    }
    ctx.restore();
}

export function drawFrontPanel(
  ctx: CanvasRenderingContext2D,
  state: RenderState,
  precomputedDims?: LayerDims
) {
    const { settings } = state;
    const dims = setupLayerContext(ctx, state, precomputedDims);
    const selectedShape = shapeRegistry.get(settings.currentShapeId);
    if (!selectedShape) return;
    const { effW, effH } = dims;

    ctx.save();
    selectedShape.drawFront(ctx, effW, effH, settings);
    ctx.clip();
      if (selectedShape.supportsGradients) {
        const offsetY = ((settings.frontGradientOffsetY || 0) * effH) / 100;
        const gradPoints = getGradientPoints(settings.frontGradientAngle, effW, effH, settings.frontGradientSpread, offsetY);
        const grad = ctx.createLinearGradient(gradPoints.x0, gradPoints.y0, gradPoints.x1, gradPoints.y1);
        settings.frontGradientStops.forEach((color: string, idx: number, arr: string[]) =>
          grad.addColorStop(idx / (arr.length - 1 || 1), toOpaqueColor(color))
        );
        ctx.fillStyle = grad;
      } else {
        ctx.fillStyle = toOpaqueColor(settings.frontGradientStops[0] || '#45475a');
      }
    ctx.fill();
    ctx.restore();
}

export function drawImageLayer(
  ctx: CanvasRenderingContext2D,
  state: RenderState,
  precomputedDims?: LayerDims
) {
    const { settings, loadedImage } = state;
    if (!loadedImage) return;
    const dims = setupLayerContext(ctx, state, precomputedDims);
    const selectedShape = shapeRegistry.get(settings.currentShapeId);
    if (!selectedShape) return;
    const { effW, effH } = dims;

    ctx.save();
    drawClippedImage(ctx, loadedImage, effW, effH, selectedShape.drawFront, settings, dims.scale);
    ctx.restore();
}

export function drawBorder(
  ctx: CanvasRenderingContext2D,
  state: RenderState,
  precomputedDims?: LayerDims
) {
    const { settings } = state;
    const dims = setupLayerContext(ctx, state, precomputedDims);
    const selectedShape = shapeRegistry.get(settings.currentShapeId);
    if (!selectedShape) return;
    const { effW, effH } = dims;

    ctx.save();
    if (selectedShape.supportsBorder && settings.borderWidth > 0) {
        selectedShape.drawFront(ctx, effW, effH, settings);
        ctx.lineWidth = settings.borderWidth;
        if (settings.borderGradientStops && settings.borderGradientStops.length > 1) {
          const offsetY = ((settings.borderGradientOffsetY || 0) * effH) / 100;
          const gradPoints = getGradientPoints(settings.borderGradientAngle, effW, effH, settings.borderGradientSpread, offsetY);
          const grad = ctx.createLinearGradient(gradPoints.x0, gradPoints.y0, gradPoints.x1, gradPoints.y1);
          settings.borderGradientStops.forEach((c: string, i: number, a: string[]) => grad.addColorStop(i / (a.length - 1 || 1), c));
          ctx.strokeStyle = grad;
        } else {
          ctx.strokeStyle = settings.borderGradientStops[0] || '#cba6f7';
        }
        ctx.stroke();
    }

    if (settings.highlightStrength > 0 && settings.borderWidth > 1) {
        selectedShape.drawFront(ctx, effW, effH, settings);
        ctx.lineWidth = Math.max(1, settings.borderWidth / 3);
        ctx.strokeStyle = `rgba(255, 255, 255, ${settings.highlightStrength})`;
        ctx.stroke();
    }
    ctx.restore();
}

export function drawTextOverlay(
  ctx: CanvasRenderingContext2D,
  state: RenderState,
  precomputedDims?: LayerDims
) {
    const { settings } = state;
    if (!settings.textOverlayEnabled) return;
    const dims = setupLayerContext(ctx, state, precomputedDims);
    const { effW, effH } = dims;

    ctx.save();
    drawTextOverlayImpl(ctx, effW, effH, settings, dims.scale);
    ctx.restore();
}

export function drawBadge(
  ctx: CanvasRenderingContext2D,
  state: RenderState,
  precomputedDims?: LayerDims
) {
    const { settings } = state;
    if (!settings.badgeEnabled) return;
    const dims = setupLayerContext(ctx, state, precomputedDims);
    const { effW, effH } = dims;

    ctx.save();
    drawBadgeImpl(ctx, effW, effH, settings, dims.scale);
    ctx.restore();
}

export function drawBorderLayer(
  ctx: CanvasRenderingContext2D,
  state: RenderState,
  precomputedDims?: LayerDims
) {
    drawBackPanel(ctx, state, precomputedDims);
    drawBorder(ctx, state, precomputedDims);
}

export function drawShadowLayer(
  ctx: CanvasRenderingContext2D,
  state: RenderState,
  precomputedDims?: LayerDims
) {
    const { settings } = state;
    const dims = setupLayerContext(ctx, state, precomputedDims);
    const selectedShape = shapeRegistry.get(settings.currentShapeId);
    if (!selectedShape) return;
    const { effW, effH } = dims;

    ctx.save();

    const shadowColor = hexToRgba(settings.shadowColor, settings.shadowOpacity);
    ctx.shadowColor = shadowColor;
    // Shadow blur/offset lengths are not affected by the context transform,
    // so scale them explicitly with the render scale.
    ctx.shadowBlur = settings.shadowBlur * dims.scale;
    ctx.shadowOffsetX = settings.shadowOffsetX * dims.scale;
    ctx.shadowOffsetY = settings.shadowOffsetY * dims.scale;

    if (selectedShape.drawBack) {
        selectedShape.drawBack(ctx, effW, effH, settings);
        ctx.fillStyle = toOpaqueColor(settings.backGradientStops[0] || '#313244');
        ctx.fill();
    }

    selectedShape.drawFront(ctx, effW, effH, settings);
    ctx.fillStyle = toOpaqueColor(settings.frontGradientStops[0] || '#45475a');
    ctx.fill();

    ctx.restore();
}
