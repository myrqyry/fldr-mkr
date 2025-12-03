
import { canvas, ctx } from '../../ui/dom/dom-elements';

export function showCanvas(): void {
  const canvasPlaceholder = document.getElementById('canvasPlaceholder') as HTMLElement | null;
  const canvasOverlay = document.getElementById('canvasOverlay') as HTMLElement | null;
  if (canvas) canvas.classList.remove('hidden');
  if (canvasPlaceholder) canvasPlaceholder.classList.add('hidden');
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
