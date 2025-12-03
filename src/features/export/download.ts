import { animateCanvasIn } from '../../ui/dom/dom-utils';
import { canvas, downloadLink, downloadSize, downloadFormat } from '../../ui/dom/dom-elements';
import { setMessage } from '../../shared/utils';
import { settings } from '../../core/state/state-manager';

const DEFAULT_DOWNLOAD_SIZE = 512;
const SUPER_SCALE_FACTOR = 2;
const ICO_SIZE = 256;

/**
 * Initiates the icon download process.
 * This function serves as the main entry point for downloading the generated icon.
 * It checks for the existence of the canvas and its content, then delegates
 * the download to a specific function based on the selected format (PNG, WebP, SVG, ICO).
 */
export function downloadIcon(): void {
  animateCanvasIn();

  if (!canvas || !downloadLink) {
    setMessage('❌ No icon to download. Please generate an icon first.', 'error');
    return;
  }

  const downloadButton = document.getElementById('downloadButton');
  const downloadSpinner = document.getElementById('downloadSpinner');
  const downloadButtonText = document.getElementById('downloadButtonText');

  if (downloadButton) (downloadButton as HTMLButtonElement).disabled = true;
  if (downloadSpinner) downloadSpinner.style.display = 'block';
  if (downloadButtonText) downloadButtonText.style.display = 'none';

  const ctx = canvas.getContext('2d');
  if (!ctx) {
    setMessage('❌ Unable to access canvas context for download.', 'error');
    return;
  }

  const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
  const hasContent = imageData.data.some((pixel) => pixel !== 0);
  if (!hasContent) {
    setMessage('❌ No icon to download. Please generate an icon first.', 'error');
    return;
  }

  const sizeValue = downloadSize?.value ?? DEFAULT_DOWNLOAD_SIZE.toString();
  const baseSize = parseInt(sizeValue, 10) || DEFAULT_DOWNLOAD_SIZE;
  const formatValue = downloadFormat?.value ?? 'png';

  try {
    switch (formatValue) {
      case 'png':
        downloadAsPNG(canvas, downloadLink, baseSize);
        break;
      case 'webp':
        downloadAsWebP(canvas, downloadLink, baseSize);
        break;
      case 'svg':
        downloadAsSVG(downloadLink, baseSize);
        break;
      case 'ico':
        downloadAsICO(canvas, downloadLink);
        break;
      default:
        setMessage('❌ Unsupported download format selected.', 'error');
    }
  } catch (error) {
    console.error('Download error:', error);
    setMessage('❌ Failed to download icon.', 'error');
  } finally {
    if (downloadButton) (downloadButton as HTMLButtonElement).disabled = false;
    if (downloadSpinner) downloadSpinner.style.display = 'none';
    if (downloadButtonText) downloadButtonText.style.display = 'block';
  }
}

/**
 * Handles the download process for PNG format.
 * It scales the canvas to the desired size, using a high-quality resizing
 * algorithm (super-scaling if necessary), and triggers the download.
 * @param {HTMLCanvasElement} sourceCanvas - The original canvas element with the icon.
 * @param {HTMLAnchorElement} link - The anchor element to trigger the download.
 * @param {number} baseSize - The target size (width or height) for the download.
 */
function downloadAsPNG(
  sourceCanvas: HTMLCanvasElement,
  link: HTMLAnchorElement,
  baseSize: number
): void {
  const { downloadWidth, downloadHeight } = getScaledDimensions(sourceCanvas, baseSize);
  const downloadCanvas = document.createElement('canvas');
  const scaleFactor = Math.max(
    downloadWidth / sourceCanvas.width,
    downloadHeight / sourceCanvas.height
  );

  if (scaleFactor <= 1) {
    resizeCanvas(downloadCanvas, downloadWidth, downloadHeight, sourceCanvas);
  } else {
    superScaleAndResize(downloadCanvas, sourceCanvas, downloadWidth, downloadHeight, scaleFactor);
  }

  downloadCanvas.toBlob(
    (blob) => {
      if (!blob) {
        setMessage('❌ Failed to generate download file.', 'error');
        return;
      }
      triggerBlobDownload(blob, link, `folder-icon-${downloadWidth}x${downloadHeight}.png`);
      setMessage(`✅ Icon downloaded as ${downloadWidth}x${downloadHeight} PNG!`, 'success');
    },
    'image/png',
    1.0
  );
}

/**
 * Handles the download process for WebP format.
 * Similar to PNG download, it scales the canvas and triggers the download,
 * but encodes the image as WebP.
 * @param {HTMLCanvasElement} sourceCanvas - The original canvas element with the icon.
 * @param {HTMLAnchorElement} link - The anchor element to trigger the download.
 * @param {number} baseSize - The target size (width or height) for the download.
 */
function downloadAsWebP(
  sourceCanvas: HTMLCanvasElement,
  link: HTMLAnchorElement,
  baseSize: number
): void {
  const { downloadWidth, downloadHeight } = getScaledDimensions(sourceCanvas, baseSize);
  const downloadCanvas = document.createElement('canvas');
  const scaleFactor = Math.max(
    downloadWidth / sourceCanvas.width,
    downloadHeight / sourceCanvas.height
  );

  if (scaleFactor <= 1) {
    resizeCanvas(downloadCanvas, downloadWidth, downloadHeight, sourceCanvas);
  } else {
    superScaleAndResize(downloadCanvas, sourceCanvas, downloadWidth, downloadHeight, scaleFactor);
  }

  downloadCanvas.toBlob(
    (blob) => {
      if (!blob) {
        setMessage('❌ Failed to generate WebP file.', 'error');
        return;
      }
      triggerBlobDownload(blob, link, `folder-icon-${downloadWidth}x${downloadHeight}.webp`);
      setMessage(`✅ Icon downloaded as ${downloadWidth}x${downloadHeight} WebP!`, 'success');
    },
    'image/webp',
    0.9
  );
}

/**
 * Handles the download process for ICO format.
 * It resizes the canvas to the standard ICO size (256x256), converts the
 * PNG data to an ICO file structure, and triggers the download.
 * @param {HTMLCanvasElement} sourceCanvas - The original canvas element with the icon.
 * @param {HTMLAnchorElement} link - The anchor element to trigger the download.
 */
function downloadAsICO(sourceCanvas: HTMLCanvasElement, link: HTMLAnchorElement): void {
  const downloadCanvas = document.createElement('canvas');
  downloadCanvas.width = ICO_SIZE;
  downloadCanvas.height = ICO_SIZE;
  const downloadCtx = downloadCanvas.getContext('2d');
  if (!downloadCtx) {
    setMessage('❌ Failed to prepare ICO export.', 'error');
    return;
  }
  downloadCtx.imageSmoothingEnabled = true;
  downloadCtx.imageSmoothingQuality = 'high';
  downloadCtx.drawImage(sourceCanvas, 0, 0, ICO_SIZE, ICO_SIZE);
  downloadCanvas.toBlob(
    async (blob) => {
      if (!blob) {
        setMessage('❌ Failed to generate ICO file.', 'error');
        return;
      }
      const arrayBuffer = await blob.arrayBuffer();
      const icoBlob = pngToIco([new Uint8Array(arrayBuffer)]);
      triggerBlobDownload(icoBlob, link, 'folder-icon.ico');
      setMessage('✅ Icon downloaded as ICO!', 'success');
    },
    'image/png',
    1.0
  );
}

/**
 * Handles the download process for SVG format.
 * It generates an SVG string representing the icon based on current settings
 * and triggers the download.
 * @param {HTMLAnchorElement} link - The anchor element to trigger the download.
 * @param {number} baseSize - The target size for the SVG's width and height.
 */
function downloadAsSVG(link: HTMLAnchorElement, baseSize: number): void {
  const svgContent = generateFolderIconSVG(baseSize, baseSize);
  const svgBlob = new Blob([svgContent], { type: 'image/svg+xml;charset=utf-8' });
  triggerBlobDownload(svgBlob, link, `folder-icon-${baseSize}.svg`);
  setMessage(`✅ Icon downloaded as ${baseSize}px SVG!`, 'success');
}

/**
 * Calculates the final dimensions for a downloaded image while maintaining aspect ratio.
 * @param {HTMLCanvasElement} sourceCanvas - The source canvas to get the original aspect ratio from.
 * @param {number} baseSize - The target size for the longest edge of the image.
 * @returns {{downloadWidth: number, downloadHeight: number}} The calculated width and height.
 */
function getScaledDimensions(
  sourceCanvas: HTMLCanvasElement,
  baseSize: number
): { downloadWidth: number; downloadHeight: number } {
  const aspectRatio = sourceCanvas.width / sourceCanvas.height;
  if (aspectRatio >= 1) {
    return {
      downloadWidth: baseSize,
      downloadHeight: Math.round(baseSize / aspectRatio),
    };
  }
  return {
    downloadHeight: baseSize,
    downloadWidth: Math.round(baseSize * aspectRatio),
  };
}

/**
 * Resizes a canvas to a specific width and height and draws a source canvas onto it.
 * This is used for simple downscaling.
 * @param {HTMLCanvasElement} targetCanvas - The canvas to resize and draw into.
 * @param {number} width - The target width.
 * @param {number} height - The target height.
 * @param {HTMLCanvasElement} sourceCanvas - The canvas to draw from.
 */
function resizeCanvas(
  targetCanvas: HTMLCanvasElement,
  width: number,
  height: number,
  sourceCanvas: HTMLCanvasElement
): void {
  targetCanvas.width = width;
  targetCanvas.height = height;
  const targetCtx = targetCanvas.getContext('2d');
  if (!targetCtx) {
    throw new Error('Failed to acquire canvas context while resizing.');
  }
  targetCtx.imageSmoothingEnabled = true;
  targetCtx.imageSmoothingQuality = 'high';
  targetCtx.drawImage(sourceCanvas, 0, 0, width, height);
}

/**
 * A high-quality image resizing function for upscaling.
 * It first scales the image up to a much larger size in a temporary canvas,
 * and then scales it down to the final target size. This two-step process
 * results in a smoother, higher-quality image than a direct upscale.
 * @param {HTMLCanvasElement} targetCanvas - The final canvas to draw the result to.
 * @param {HTMLCanvasElement} sourceCanvas - The original, smaller canvas.
 * @param {number} width - The final target width.
 * @param {number} height - The final target height.
 * @param {number} scaleFactor - The amount of upscaling required.
 */
function superScaleAndResize(
  targetCanvas: HTMLCanvasElement,
  sourceCanvas: HTMLCanvasElement,
  width: number,
  height: number,
  scaleFactor: number
): void {
  const superScale = Math.ceil(scaleFactor * SUPER_SCALE_FACTOR);
  const superWidth = sourceCanvas.width * superScale;
  const superHeight = sourceCanvas.height * superScale;
  const superCanvas = document.createElement('canvas');
  superCanvas.width = superWidth;
  superCanvas.height = superHeight;
  const superCtx = superCanvas.getContext('2d');
  if (!superCtx) {
    throw new Error('Failed to acquire superscale context.');
  }
  superCtx.imageSmoothingEnabled = true;
  superCtx.imageSmoothingQuality = 'high';
  superCtx.scale(superScale, superScale);
  superCtx.drawImage(sourceCanvas, 0, 0);

  targetCanvas.width = width;
  targetCanvas.height = height;
  const targetCtx = targetCanvas.getContext('2d');
  if (!targetCtx) {
    throw new Error('Failed to acquire target context after superscaling.');
  }
  targetCtx.imageSmoothingEnabled = true;
  targetCtx.imageSmoothingQuality = 'high';
  targetCtx.drawImage(superCanvas, 0, 0, width, height);
}

/**
 * Triggers a file download in the browser.
 * @param {Blob} blob - The Blob object containing the file data.
 * @param {HTMLAnchorElement} link - The anchor element to use for the download.
 * @param {string} filename - The desired filename for the downloaded file.
 */
function triggerBlobDownload(blob: Blob, link: HTMLAnchorElement, filename: string): void {
  const url = URL.createObjectURL(blob);
  link.href = url;
  link.download = filename;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 100);
}

/**
 * Generates an SVG string representation of the folder icon.
 * This is a simplified representation and may not capture all visual details
 * from the canvas version, but provides a scalable vector alternative.
 * @param {number} width - The width of the SVG.
 * @param {number} height - The height of the SVG.
 * @returns {string} The SVG content as a string.
 */
function generateFolderIconSVG(width: number, height: number): string {
  const border = settings.borderWidth;
  const corner = settings.cornerRadius;
  const tabW = settings.dynamicTabWidth;
  const tabO = settings.dynamicTabOffset;
  const tabH = 45;
  const frontY = settings.frontPartOffsetY;
  const gradIdFront = 'frontGrad';
  const gradIdBack = 'backGrad';
  const gradIdBorder = 'borderGrad';

  return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">
  <defs>
    <linearGradient id="${gradIdBack}" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="${settings.backGradientStops[0]}"/>
      <stop offset="100%" stop-color="${settings.backGradientStops[settings.backGradientStops.length - 1]}"/>
    </linearGradient>
    <linearGradient id="${gradIdFront}" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="${settings.frontGradientStops[0]}"/>
      <stop offset="100%" stop-color="${settings.frontGradientStops[settings.frontGradientStops.length - 1]}"/>
    </linearGradient>
    <linearGradient id="${gradIdBorder}" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="${settings.borderGradientStops[0]}"/>
      <stop offset="100%" stop-color="${settings.borderGradientStops[settings.borderGradientStops.length - 1]}"/>
    </linearGradient>
  </defs>
  <rect x="5" y="5" width="${width - 10}" height="${height - 10}" rx="${corner}" fill="url(#${gradIdBack})"/>
  <rect x="0" y="${frontY}" width="${width}" height="${height - frontY}" rx="${corner}" fill="url(#${gradIdFront})"/>
  <rect x="${tabO}" y="${frontY - tabH}" width="${tabW}" height="${tabH + corner}" rx="${Math.floor(corner / 2)}" fill="url(#${gradIdFront})"/>
  <rect x="0" y="${frontY}" width="${width}" height="${height - frontY}" rx="${corner}" fill="none" stroke="url(#${gradIdBorder})" stroke-width="${border}"/>
</svg>`;
}

/**
 * Converts a PNG buffer into a basic ICO file format.
 * This function creates the necessary headers for a single-image ICO file.
 * @param {Uint8Array[]} pngBuffers - An array containing the PNG data as a Uint8Array.
 * @returns {Blob} A Blob representing the ICO file.
 */
function pngToIco(pngBuffers: Uint8Array[]): Blob {
  const png = pngBuffers[0];
  const header = new Uint8Array(6);
  header[0] = 0;
  header[1] = 0;
  header[2] = 1;
  header[3] = 0;
  header[4] = 1;
  header[5] = 0;

  const dir = new Uint8Array(16);
  dir[0] = 256 % 256;
  dir[1] = 256 % 256;
  dir[2] = 0;
  dir[3] = 0;
  dir[4] = 1;
  dir[5] = 0;
  dir[6] = 32;
  dir[7] = 0;
  const pngSize = png.length;
  dir[8] = pngSize & 0xff;
  dir[9] = (pngSize >> 8) & 0xff;
  dir[10] = (pngSize >> 16) & 0xff;
  dir[11] = (pngSize >> 24) & 0xff;
  dir[12] = 22;
  dir[13] = 0;
  dir[14] = 0;
  dir[15] = 0;

  const ico = new Uint8Array(6 + 16 + png.length);
  ico.set(header, 0);
  ico.set(dir, 6);
  ico.set(png, 22);
  return new Blob([ico], { type: 'image/x-icon' });
}
