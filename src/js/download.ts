import { animateCanvasIn } from './dom.js';
import { canvas, downloadLink, downloadSize, downloadFormat } from './dom-elements.ts';
import { setMessage } from './utils.js';
import { settings } from './state.ts';

const DEFAULT_DOWNLOAD_SIZE = 512;
const SUPER_SCALE_FACTOR = 2;
const ICO_SIZE = 256;

export function downloadIcon(): void {
    animateCanvasIn();

    if (!canvas || !downloadLink) {
        setMessage('❌ No icon to download. Please generate an icon first.', 'error');
        return;
    }

    const ctx = canvas.getContext('2d');
    if (!ctx) {
        setMessage('❌ Unable to access canvas context for download.', 'error');
        return;
    }

    const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
    const hasContent = imageData.data.some(pixel => pixel !== 0);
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
    }
}

function downloadAsPNG(sourceCanvas: HTMLCanvasElement, link: HTMLAnchorElement, baseSize: number): void {
    const { downloadWidth, downloadHeight } = getScaledDimensions(sourceCanvas, baseSize);
    const downloadCanvas = document.createElement('canvas');
    const scaleFactor = Math.max(downloadWidth / sourceCanvas.width, downloadHeight / sourceCanvas.height);

    if (scaleFactor <= 1) {
        resizeCanvas(downloadCanvas, downloadWidth, downloadHeight, sourceCanvas);
    } else {
        superScaleAndResize(downloadCanvas, sourceCanvas, downloadWidth, downloadHeight, scaleFactor);
    }

    downloadCanvas.toBlob((blob) => {
        if (!blob) {
            setMessage('❌ Failed to generate download file.', 'error');
            return;
        }
        triggerBlobDownload(blob, link, `folder-icon-${downloadWidth}x${downloadHeight}.png`);
        setMessage(`✅ Icon downloaded as ${downloadWidth}x${downloadHeight} PNG!`, 'success');
    }, 'image/png', 1.0);
}

function downloadAsWebP(sourceCanvas: HTMLCanvasElement, link: HTMLAnchorElement, baseSize: number): void {
    const { downloadWidth, downloadHeight } = getScaledDimensions(sourceCanvas, baseSize);
    const downloadCanvas = document.createElement('canvas');
    const scaleFactor = Math.max(downloadWidth / sourceCanvas.width, downloadHeight / sourceCanvas.height);

    if (scaleFactor <= 1) {
        resizeCanvas(downloadCanvas, downloadWidth, downloadHeight, sourceCanvas);
    } else {
        superScaleAndResize(downloadCanvas, sourceCanvas, downloadWidth, downloadHeight, scaleFactor);
    }

    downloadCanvas.toBlob((blob) => {
        if (!blob) {
            setMessage('❌ Failed to generate WebP file.', 'error');
            return;
        }
        triggerBlobDownload(blob, link, `folder-icon-${downloadWidth}x${downloadHeight}.webp`);
        setMessage(`✅ Icon downloaded as ${downloadWidth}x${downloadHeight} WebP!`, 'success');
    }, 'image/webp', 0.9);
}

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
    downloadCanvas.toBlob(async (blob) => {
        if (!blob) {
            setMessage('❌ Failed to generate ICO file.', 'error');
            return;
        }
        const arrayBuffer = await blob.arrayBuffer();
        const icoBlob = pngToIco([new Uint8Array(arrayBuffer)]);
        triggerBlobDownload(icoBlob, link, 'folder-icon.ico');
        setMessage('✅ Icon downloaded as ICO!', 'success');
    }, 'image/png', 1.0);
}

function downloadAsSVG(link: HTMLAnchorElement, baseSize: number): void {
    const svgContent = generateFolderIconSVG(baseSize, baseSize);
    const svgBlob = new Blob([svgContent], { type: 'image/svg+xml;charset=utf-8' });
    triggerBlobDownload(svgBlob, link, `folder-icon-${baseSize}.svg`);
    setMessage(`✅ Icon downloaded as ${baseSize}px SVG!`, 'success');
}

function getScaledDimensions(sourceCanvas: HTMLCanvasElement, baseSize: number): { downloadWidth: number; downloadHeight: number } {
    const aspectRatio = sourceCanvas.width / sourceCanvas.height;
    if (aspectRatio >= 1) {
        return {
            downloadWidth: baseSize,
            downloadHeight: Math.round(baseSize / aspectRatio)
        };
    }
    return {
        downloadHeight: baseSize,
        downloadWidth: Math.round(baseSize * aspectRatio)
    };
}

function resizeCanvas(targetCanvas: HTMLCanvasElement, width: number, height: number, sourceCanvas: HTMLCanvasElement): void {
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

function superScaleAndResize(targetCanvas: HTMLCanvasElement, sourceCanvas: HTMLCanvasElement, width: number, height: number, scaleFactor: number): void {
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

function triggerBlobDownload(blob: Blob, link: HTMLAnchorElement, filename: string): void {
    const url = URL.createObjectURL(blob);
    link.href = url;
    link.download = filename;
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 100);
}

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
      <stop offset="100%" stop-color="${settings.backGradientStops[settings.backGradientStops.length-1]}"/>
    </linearGradient>
    <linearGradient id="${gradIdFront}" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="${settings.frontGradientStops[0]}"/>
      <stop offset="100%" stop-color="${settings.frontGradientStops[settings.frontGradientStops.length-1]}"/>
    </linearGradient>
    <linearGradient id="${gradIdBorder}" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="${settings.borderGradientStops[0]}"/>
      <stop offset="100%" stop-color="${settings.borderGradientStops[settings.borderGradientStops.length-1]}"/>
    </linearGradient>
  </defs>
  <rect x="5" y="5" width="${width - 10}" height="${height - 10}" rx="${corner}" fill="url(#${gradIdBack})"/>
  <rect x="0" y="${frontY}" width="${width}" height="${height - frontY}" rx="${corner}" fill="url(#${gradIdFront})"/>
  <rect x="${tabO}" y="${frontY - tabH}" width="${tabW}" height="${tabH + corner}" rx="${Math.floor(corner / 2)}" fill="url(#${gradIdFront})"/>
  <rect x="0" y="${frontY}" width="${width}" height="${height - frontY}" rx="${corner}" fill="none" stroke="url(#${gradIdBorder})" stroke-width="${border}"/>
</svg>`;
}

function pngToIco(pngBuffers: Uint8Array[]): Blob {
    const png = pngBuffers[0];
    const header = new Uint8Array(6);
    header[0] = 0; header[1] = 0;
    header[2] = 1; header[3] = 0;
    header[4] = 1; header[5] = 0;

    const dir = new Uint8Array(16);
    dir[0] = 256 % 256;
    dir[1] = 256 % 256;
    dir[2] = 0;
    dir[3] = 0;
    dir[4] = 1; dir[5] = 0;
    dir[6] = 32; dir[7] = 0;
    const pngSize = png.length;
    dir[8] = pngSize & 0xFF;
    dir[9] = (pngSize >> 8) & 0xFF;
    dir[10] = (pngSize >> 16) & 0xFF;
    dir[11] = (pngSize >> 24) & 0xFF;
    dir[12] = 22; dir[13] = 0; dir[14] = 0; dir[15] = 0;

    const ico = new Uint8Array(6 + 16 + png.length);
    ico.set(header, 0);
    ico.set(dir, 6);
    ico.set(png, 22);
    return new Blob([ico], { type: 'image/x-icon' });
}
