import { animateCanvasIn } from '../../ui/dom/dom-utils';
import { canvas, downloadLink, downloadSize, downloadFormat } from '../../ui/dom/dom-elements';
import { setMessage } from '../../shared/utils';
import { stateManager, type AppState } from '../../core/state/state-manager';
import { renderIcon } from '../../core/canvas/drawing-core';
import { exportToSvgWithFonts } from './svg-export';
import { downloadGif } from './animation';

const DEFAULT_DOWNLOAD_SIZE = 512;
const ICO_SIZE = 256;

/**
 * Initiates the icon download process.
 * Renders the icon natively at the requested export resolution.
 */
export async function downloadIcon(): Promise<void> {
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
  const state = stateManager.getState();
  const aspect =
    canvas.width > 0 && canvas.height > 0 ? canvas.width / canvas.height : 5 / 4;

  try {
    switch (formatValue) {
      case 'png':
        await downloadAsPNG(state, aspect, downloadLink, baseSize);
        break;
      case 'webp':
        await downloadAsWebP(state, aspect, downloadLink, baseSize);
        break;
      case 'svg':
        await downloadAsSVG(downloadLink, baseSize);
        break;
      case 'ico':
        await downloadAsICO(state, aspect, downloadLink);
        break;
      case 'gif':
        downloadGif();
        break;
      default:
        setMessage('❌ Unsupported download format selected.', 'error');
    }
  } catch (error) {
    console.error('Download error:', error);
    const selected = state.settings;
    const unavailableFont = formatValue === 'svg' && selected.textOverlayEnabled
      && selected.textOverlayGoogleFont;
    setMessage(unavailableFont
      ? '❌ Could not embed the selected Google Font. SVG was not downloaded.'
      : '❌ Failed to download icon.', 'error');
  } finally {
    if (downloadButton) (downloadButton as HTMLButtonElement).disabled = false;
    if (downloadSpinner) downloadSpinner.style.display = 'none';
    if (downloadButtonText) downloadButtonText.style.display = 'block';
  }
}

function createRenderCanvas(
  state: AppState,
  width: number,
  height: number
): HTMLCanvasElement {
  const exportCanvas = document.createElement('canvas');
  exportCanvas.width = Math.max(1, Math.round(width));
  exportCanvas.height = Math.max(1, Math.round(height));
  const exportCtx = exportCanvas.getContext('2d');
  if (!exportCtx) {
    throw new Error('Failed to acquire export canvas context.');
  }
  renderIcon(exportCtx, exportCanvas.width, exportCanvas.height, state, {
    clear: true,
    dpr: 1,
  });
  return exportCanvas;
}

function canvasToBlob(
  sourceCanvas: HTMLCanvasElement,
  type: string,
  quality: number
): Promise<Blob> {
  return new Promise((resolve, reject) => {
    sourceCanvas.toBlob(
      (blob) => {
        if (!blob) {
          reject(new Error('Failed to generate download blob.'));
          return;
        }
        resolve(blob);
      },
      type,
      quality
    );
  });
}

async function downloadAsPNG(
  state: AppState,
  aspect: number,
  link: HTMLAnchorElement,
  baseSize: number
): Promise<void> {
  const { downloadWidth, downloadHeight } = getScaledDimensions(aspect, baseSize);
  const exportCanvas = createRenderCanvas(state, downloadWidth, downloadHeight);
  const blob = await canvasToBlob(exportCanvas, 'image/png', 1.0);
  triggerBlobDownload(blob, link, `folder-icon-${downloadWidth}x${downloadHeight}.png`);
  setMessage(`✅ Icon downloaded as ${downloadWidth}x${downloadHeight} PNG!`, 'success');
}

async function downloadAsWebP(
  state: AppState,
  aspect: number,
  link: HTMLAnchorElement,
  baseSize: number
): Promise<void> {
  const { downloadWidth, downloadHeight } = getScaledDimensions(aspect, baseSize);
  const exportCanvas = createRenderCanvas(state, downloadWidth, downloadHeight);
  const blob = await canvasToBlob(exportCanvas, 'image/webp', 0.9);
  triggerBlobDownload(blob, link, `folder-icon-${downloadWidth}x${downloadHeight}.webp`);
  setMessage(`✅ Icon downloaded as ${downloadWidth}x${downloadHeight} WebP!`, 'success');
}

async function downloadAsICO(
  state: AppState,
  aspect: number,
  link: HTMLAnchorElement
): Promise<void> {
  const { downloadWidth, downloadHeight } = getScaledDimensions(aspect, ICO_SIZE);
  const rendered = createRenderCanvas(state, downloadWidth, downloadHeight);

  const icoCanvas = document.createElement('canvas');
  icoCanvas.width = ICO_SIZE;
  icoCanvas.height = ICO_SIZE;
  const icoCtx = icoCanvas.getContext('2d');
  if (!icoCtx) {
    setMessage('❌ Failed to prepare ICO export.', 'error');
    return;
  }
  icoCtx.imageSmoothingEnabled = true;
  icoCtx.imageSmoothingQuality = 'high';
  icoCtx.drawImage(
    rendered,
    Math.round((ICO_SIZE - downloadWidth) / 2),
    Math.round((ICO_SIZE - downloadHeight) / 2)
  );

  const blob = await canvasToBlob(icoCanvas, 'image/png', 1.0);
  const arrayBuffer = await blob.arrayBuffer();
  const icoBlob = pngToIco([new Uint8Array(arrayBuffer)]);
  triggerBlobDownload(icoBlob, link, 'folder-icon.ico');
  setMessage('✅ Icon downloaded as ICO!', 'success');
}

/**
 * Handles the download process for SVG format.
 */
async function downloadAsSVG(link: HTMLAnchorElement, baseSize: number): Promise<void> {
  const svgContent = await exportToSvgWithFonts(stateManager.getState().settings, fetch, baseSize);
  const svgBlob = new Blob([svgContent], { type: 'image/svg+xml;charset=utf-8' });
  triggerBlobDownload(svgBlob, link, `folder-icon-${baseSize}.svg`);
  setMessage(`✅ Icon downloaded as ${baseSize}px SVG!`, 'success');
}

/**
 * Calculates the final dimensions for a downloaded image while maintaining aspect ratio.
 */
function getScaledDimensions(
  aspectRatio: number,
  baseSize: number
): { downloadWidth: number; downloadHeight: number } {
  const safeAspect = aspectRatio > 0 && Number.isFinite(aspectRatio) ? aspectRatio : 5 / 4;
  if (safeAspect >= 1) {
    return {
      downloadWidth: baseSize,
      downloadHeight: Math.max(1, Math.round(baseSize / safeAspect)),
    };
  }
  return {
    downloadHeight: baseSize,
    downloadWidth: Math.max(1, Math.round(baseSize * safeAspect)),
  };
}

function triggerBlobDownload(blob: Blob, link: HTMLAnchorElement, filename: string): void {
  const url = URL.createObjectURL(blob);
  link.href = url;
  link.download = filename;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 100);
}

/**
 * Converts a PNG buffer into a basic ICO file format.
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
