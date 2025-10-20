/**
 * @file Handles the downloading of the generated folder icon in various formats.
 * @module download
 * @description This module provides functions to export the canvas content as PNG, WebP, SVG, or ICO files.
 * It includes logic for high-quality image scaling, format-specific conversions, and triggering the browser download.
 */

import { animateCanvasIn } from './dom.js';
import { canvas, downloadLink, downloadSize, downloadFormat } from './dom-elements.ts';
import { setMessage } from './utils.js';
import { settings } from './state.ts';

/**
 * The default size for downloaded icons if not specified.
 * @type {number}
 */
const DEFAULT_DOWNLOAD_SIZE = 512;

/**
 * A factor used for super-sampling to improve image quality when upscaling.
 * @type {number}
 */
const SUPER_SCALE_FACTOR = 2;

/**
 * The standard size for ICO file generation.
 * @type {number}
 */
const ICO_SIZE = 256;

/**
 * Initiates the icon download process based on user-selected format and size.
 * It validates the canvas content and delegates to the appropriate format-specific download function.
 * @returns {void}
 */
export function downloadIcon(): void {
  animateCanvasIn();

  if (!canvas || !downloadLink) {
    setMessage('❌ No icon to download. Please generate an icon first.', 'error');
    return;
  }
  const ctx = canvas.getContext('2d');
  if (!ctx || !ctx.getImageData(0, 0, 1, 1).data.some(p => p !== 0)) {
    setMessage('❌ No icon to download. Please generate an icon first.', 'error');
    return;
  }

  const baseSize = parseInt(downloadSize?.value ?? String(DEFAULT_DOWNLOAD_SIZE), 10);
  const format = downloadFormat?.value ?? 'png';

  try {
    switch (format) {
      case 'png': downloadAsPNG(canvas, downloadLink, baseSize); break;
      case 'webp': downloadAsWebP(canvas, downloadLink, baseSize); break;
      case 'svg': downloadAsSVG(downloadLink, baseSize); break;
      case 'ico': downloadAsICO(canvas, downloadLink); break;
      default: setMessage('❌ Unsupported download format.', 'error');
    }
  } catch (error) {
    console.error('Download error:', error);
    setMessage('❌ Failed to download icon.', 'error');
  }
}

/**
 * Generates and triggers the download of the icon as a PNG file.
 * It uses a high-quality scaling algorithm to resize the canvas to the desired dimensions.
 * @private
 * @param {HTMLCanvasElement} sourceCanvas - The original canvas containing the icon.
 * @param {HTMLAnchorElement} link - The `<a>` element used to trigger the download.
 * @param {number} baseSize - The target size for the longest edge of the image.
 * @returns {void}
 */
function downloadAsPNG(sourceCanvas: HTMLCanvasElement, link: HTMLAnchorElement, baseSize: number): void {
  const { downloadWidth, downloadHeight } = getScaledDimensions(sourceCanvas, baseSize);
  const downloadCanvas = document.createElement('canvas');
  const scaleFactor = downloadWidth / sourceCanvas.width;

  if (scaleFactor <= 1) {
    resizeCanvas(downloadCanvas, downloadWidth, downloadHeight, sourceCanvas);
  } else {
    superScaleAndResize(downloadCanvas, sourceCanvas, downloadWidth, downloadHeight, scaleFactor);
  }

  downloadCanvas.toBlob(blob => {
    if (!blob) {
      setMessage('❌ Failed to generate PNG file.', 'error');
      return;
    }
    triggerBlobDownload(blob, link, `folder-icon-${downloadWidth}x${downloadHeight}.png`);
    setMessage(`✅ Downloaded ${downloadWidth}x${downloadHeight} PNG!`, 'success');
  }, 'image/png', 1.0);
}

/**
 * Generates and triggers the download of the icon as a WebP file.
 * @private
 * @param {HTMLCanvasElement} sourceCanvas - The original canvas.
 * @param {HTMLAnchorElement} link - The download link element.
 * @param {number} baseSize - The target size.
 * @returns {void}
 */
function downloadAsWebP(sourceCanvas: HTMLCanvasElement, link: HTMLAnchorElement, baseSize: number): void {
  const { downloadWidth, downloadHeight } = getScaledDimensions(sourceCanvas, baseSize);
  const downloadCanvas = document.createElement('canvas');
  const scaleFactor = downloadWidth / sourceCanvas.width;

  if (scaleFactor <= 1) {
    resizeCanvas(downloadCanvas, downloadWidth, downloadHeight, sourceCanvas);
  } else {
    superScaleAndResize(downloadCanvas, sourceCanvas, downloadWidth, downloadHeight, scaleFactor);
  }

  downloadCanvas.toBlob(blob => {
    if (!blob) {
      setMessage('❌ Failed to generate WebP file.', 'error');
      return;
    }
    triggerBlobDownload(blob, link, `folder-icon-${downloadWidth}x${downloadHeight}.webp`);
    setMessage(`✅ Downloaded ${downloadWidth}x${downloadHeight} WebP!`, 'success');
  }, 'image/webp', 0.9);
}

/**
 * Generates and triggers the download of the icon as an ICO file.
 * @private
 * @param {HTMLCanvasElement} sourceCanvas - The original canvas.
 * @param {HTMLAnchorElement} link - The download link element.
 * @returns {void}
 */
function downloadAsICO(sourceCanvas: HTMLCanvasElement, link: HTMLAnchorElement): void {
  const downloadCanvas = document.createElement('canvas');
  resizeCanvas(downloadCanvas, ICO_SIZE, ICO_SIZE, sourceCanvas);

  downloadCanvas.toBlob(async (blob) => {
    if (!blob) {
      setMessage('❌ Failed to generate ICO file.', 'error');
      return;
    }
    const arrayBuffer = await blob.arrayBuffer();
    const icoBlob = pngToIco(new Uint8Array(arrayBuffer));
    triggerBlobDownload(icoBlob, link, 'folder-icon.ico');
    setMessage('✅ Downloaded ICO!', 'success');
  }, 'image/png', 1.0);
}

/**
 * Generates and triggers the download of the icon as an SVG file.
 * @private
 * @param {HTMLAnchorElement} link - The download link element.
 * @param {number} baseSize - The target size.
 * @returns {void}
 */
function downloadAsSVG(link: HTMLAnchorElement, baseSize: number): void {
  const svgContent = generateFolderIconSVG(baseSize, baseSize);
  const svgBlob = new Blob([svgContent], { type: 'image/svg+xml;charset=utf-8' });
  triggerBlobDownload(svgBlob, link, `folder-icon-${baseSize}.svg`);
  setMessage(`✅ Downloaded ${baseSize}px SVG!`, 'success');
}

/**
 * Calculates scaled dimensions while maintaining aspect ratio.
 * @private
 * @param {HTMLCanvasElement} sourceCanvas - The source canvas.
 * @param {number} baseSize - The target size for the longest edge.
 * @returns {{downloadWidth: number, downloadHeight: number}} The new dimensions.
 */
function getScaledDimensions(sourceCanvas: HTMLCanvasElement, baseSize: number): { downloadWidth: number; downloadHeight: number } {
  const aspectRatio = sourceCanvas.width / sourceCanvas.height;
  return aspectRatio >= 1
    ? { downloadWidth: baseSize, downloadHeight: Math.round(baseSize / aspectRatio) }
    : { downloadHeight: baseSize, downloadWidth: Math.round(baseSize * aspectRatio) };
}

/**
 * Resizes a canvas using a simple `drawImage` operation.
 * @private
 * @param {HTMLCanvasElement} targetCanvas - The canvas to resize.
 * @param {number} width - The target width.
 * @param {number} height - The target height.
 * @param {HTMLCanvasElement} sourceCanvas - The source canvas.
 * @returns {void}
 */
function resizeCanvas(targetCanvas: HTMLCanvasElement, width: number, height: number, sourceCanvas: HTMLCanvasElement): void {
  targetCanvas.width = width;
  targetCanvas.height = height;
  const ctx = targetCanvas.getContext('2d');
  if (!ctx) throw new Error('Failed to get context for resizing.');
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(sourceCanvas, 0, 0, width, height);
}

/**
 * Upscales a canvas using a two-step super-sampling method for better quality.
 * @private
 * @param {HTMLCanvasElement} targetCanvas - The final canvas.
 * @param {HTMLCanvasElement} sourceCanvas - The original canvas.
 * @param {number} width - The final target width.
 * @param {number} height - The final target height.
 * @param {number} scaleFactor - The upscaling factor.
 * @returns {void}
 */
function superScaleAndResize(targetCanvas: HTMLCanvasElement, sourceCanvas: HTMLCanvasElement, width: number, height: number, scaleFactor: number): void {
  const superScale = Math.ceil(scaleFactor * SUPER_SCALE_FACTOR);
  const superCanvas = document.createElement('canvas');
  superCanvas.width = sourceCanvas.width * superScale;
  superCanvas.height = sourceCanvas.height * superScale;
  const superCtx = superCanvas.getContext('2d');
  if (!superCtx) throw new Error('Failed to get superscale context.');
  superCtx.imageSmoothingEnabled = true;
  superCtx.imageSmoothingQuality = 'high';
  superCtx.scale(superScale, superScale);
  superCtx.drawImage(sourceCanvas, 0, 0);
  resizeCanvas(targetCanvas, width, height, superCanvas);
}

/**
 * Creates a blob URL and triggers a browser download via an anchor link.
 * @private
 * @param {Blob} blob - The file content as a Blob.
 * @param {HTMLAnchorElement} link - The `<a>` element to use.
 * @param {string} filename - The desired download filename.
 * @returns {void}
 */
function triggerBlobDownload(blob: Blob, link: HTMLAnchorElement, filename: string): void {
  const url = URL.createObjectURL(blob);
  link.href = url;
  link.download = filename;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 100);
}

/**
 * Generates a simplified SVG string representation of the folder icon.
 * @private
 * @param {number} width - The SVG width.
 * @param {number} height - The SVG height.
 * @returns {string} The SVG content as a string.
 */
function generateFolderIconSVG(width: number, height: number): string {
  const { borderWidth, cornerRadius, dynamicTabWidth, dynamicTabOffset, frontPartOffsetY } = settings;
  const gradId = (name: string) => `${name}Grad`;
  const stops = (name: 'front' | 'back' | 'border') =>
    settings[`${name}GradientStops`].map((color, i, arr) => `<stop offset="${(i / (arr.length - 1)) * 100}%" stop-color="${color}"/>`).join('');

  return `
<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">
  <defs>
    <linearGradient id="${gradId('back')}" x1="0" y1="0" x2="1" y2="1">${stops('back')}</linearGradient>
    <linearGradient id="${gradId('front')}" x1="0" y1="0" x2="1" y2="1">${stops('front')}</linearGradient>
    <linearGradient id="${gradId('border')}" x1="0" y1="0" x2="1" y2="1">${stops('border')}</linearGradient>
  </defs>
  <rect x="5" y="5" width="${width - 10}" height="${height - 10}" rx="${cornerRadius}" fill="url(#${gradId('back')})"/>
  <rect x="0" y="${frontPartOffsetY}" width="${width}" height="${height - frontPartOffsetY}" rx="${cornerRadius}" fill="url(#${gradId('front')})"/>
  <rect x="${dynamicTabOffset}" y="${frontPartOffsetY - 45}" width="${dynamicTabWidth}" height="${45 + cornerRadius}" rx="${cornerRadius / 2}" fill="url(#${gradId('front')})"/>
  <rect x="0" y="${frontPartOffsetY}" width="${width}" height="${height - frontPartOffsetY}" rx="${cornerRadius}" fill="none" stroke="url(#${gradId('border')})" stroke-width="${borderWidth}"/>
</svg>`;
}

/**
 * Converts a PNG data buffer into a valid ICO file format blob.
 * @private
 * @param {Uint8Array} pngBuffer - The PNG data.
 * @returns {Blob} A Blob representing the ICO file.
 */
function pngToIco(pngBuffer: Uint8Array): Blob {
  const header = Uint8Array.from([0, 0, 1, 0, 1, 0]);
  const dir = new Uint8Array(16);
  dir[0] = 256 % 256; // Width
  dir[1] = 256 % 256; // Height
  dir[6] = 32; // Color depth
  const pngSize = pngBuffer.length;
  dir.set([pngSize & 0xff, (pngSize >> 8) & 0xff, (pngSize >> 16) & 0xff, (pngSize >> 24) & 0xff], 8);
  dir.set([22, 0, 0, 0], 12); // Offset
  return new Blob([header, dir, pngBuffer], { type: 'image/x-icon' });
}
