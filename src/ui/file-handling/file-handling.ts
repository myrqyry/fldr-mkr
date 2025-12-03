import {
  canvasOverlay,
  downloadButton,
  dropZone,
  imageInput,
  fileNameDisplay,
  canvas
} from '../dom/dom-elements';
import { handleFile, setMessage } from '../dom/dom-utils';
import { hideCanvas } from '../../core/canvas/drawing';
import { resetLoadedImage, loadedImageBase64 } from '../../core/state/state-manager';
import { isGeminiApiKeyConfigured } from '../../features/ai/gemini-api';
import { eventManager } from '../../core/events/event-manager';

/**
 * Sets up event listeners for file input and drag-and-drop functionality.
 * Handles file selection, drag events, and updates the UI accordingly.
 */
export function setupFileHandling() {
  if (imageInput) {
    eventManager.on(imageInput, 'change', async (event: Event) => {
      const target = event.target as HTMLInputElement;
      const file = target?.files?.[0];

      if (!file) {
        if (fileNameDisplay) fileNameDisplay.textContent = 'No file chosen';
        updateAIColorsButtonState();
        return;
      }

      setMessage('⏳ Loading image...', 'info');
      resetLoadedImage();
      if (downloadButton) downloadButton.disabled = true;
      hideCanvas();

      if (canvas) canvas.classList.add('loading');

      try {
        await handleFile(file);
        setMessage('✅ Image loaded successfully!', 'success');
        // Update AI Colors button state after image processing
        setTimeout(() => updateAIColorsButtonState(), 100);
      } catch (error) {
        setMessage('❌ Failed to load image', 'error');
        console.error('File handling error:', error);
      } finally {
        if (canvas) canvas.classList.remove('loading');
      }
    });
  }

  if (dropZone) {
    // Enhanced Drag & Drop Feedback
    eventManager.on(dropZone, 'dragenter', (e: Event) => {
        e.preventDefault();
        e.stopPropagation();
        dropZone.classList.add('dragover', 'ring-4', 'ring-[var(--blue)]', 'bg-[var(--blue)]/10');
        if (canvasOverlay && canvas && !canvas.classList.contains('hidden')) {
             canvasOverlay.style.opacity = '1';
        }
    });

    eventManager.on(dropZone, 'dragover', (e: Event) => {
        e.preventDefault();
        e.stopPropagation();
        // Ensure class is present (sometimes dragenter might miss if moving fast)
        if (!dropZone.classList.contains('dragover')) {
            dropZone.classList.add('dragover', 'ring-4', 'ring-[var(--blue)]', 'bg-[var(--blue)]/10');
        }
    });

    eventManager.on(dropZone, 'dragleave', (e: Event) => {
        e.preventDefault();
        e.stopPropagation();
        // Check if leaving to a child element or actually leaving the dropzone
        const relatedTarget = (e as DragEvent).relatedTarget as HTMLElement;
        if (dropZone.contains(relatedTarget)) return;

        dropZone.classList.remove('dragover', 'ring-4', 'ring-[var(--blue)]', 'bg-[var(--blue)]/10');
        if (canvasOverlay) {
             canvasOverlay.style.opacity = '0';
        }
    });

    eventManager.on(dropZone, 'drop', (e: Event) => {
        e.preventDefault();
        e.stopPropagation();
        const event = e as DragEvent;

        dropZone.classList.remove('dragover', 'ring-4', 'ring-[var(--blue)]', 'bg-[var(--blue)]/10');

        // Success feedback animation
        dropZone.classList.add('drop-success', 'ring-4', 'ring-[var(--green)]');
        setTimeout(() => {
          dropZone.classList.remove('drop-success', 'ring-4', 'ring-[var(--green)]');
        }, 1000);

        if (canvasOverlay) {
            canvasOverlay.style.opacity = '0';
        }

        setMessage('');
        resetLoadedImage();
        if (downloadButton) downloadButton.disabled = true;
        hideCanvas();

        const files = event.dataTransfer?.files;
        if (files && files.length > 0) {
          handleFile(files[0]);
          // Update AI Colors button state after image processing
          setTimeout(() => updateAIColorsButtonState(), 100);
          try {
            if (imageInput) imageInput.files = files;
          } catch (e) {
            console.warn('Could not set input files property directly for drag and drop.');
          }
        } else {
          if (fileNameDisplay) fileNameDisplay.textContent = 'No file chosen';
          updateAIColorsButtonState();
        }
    });

    eventManager.on(dropZone, 'click', (e: Event) => {
      if (imageInput && e.target !== imageInput && !(e.target as HTMLElement).closest('button')) {
        imageInput.click();
      }
    });
  }
}

/**
 * Updates the AI Colors button state based on image availability and API key configuration.
 * Disables button and sets appropriate tooltips when requirements aren't met.
 */
export function updateAIColorsButtonState() {
  const suggestColorsBtn = document.getElementById('suggestColorsFromImageButton');
  if (!suggestColorsBtn) return;

  const hasImage = !!loadedImageBase64;
  const hasApiKey = isGeminiApiKeyConfigured();

  if (hasImage && hasApiKey) {
    (suggestColorsBtn as HTMLButtonElement).disabled = false;
    suggestColorsBtn.title = 'Get AI-powered color suggestions from your image';
  } else if (!hasImage && !hasApiKey) {
    (suggestColorsBtn as HTMLButtonElement).disabled = true;
    suggestColorsBtn.title =
      'Load an image and configure Gemini API key to enable AI color suggestions';
  } else if (!hasImage) {
    (suggestColorsBtn as HTMLButtonElement).disabled = true;
    suggestColorsBtn.title = 'Load an image to enable AI color suggestions';
  } else if (!hasApiKey) {
    (suggestColorsBtn as HTMLButtonElement).disabled = true;
    suggestColorsBtn.title =
      'Configure Gemini API key in Advanced section to enable AI color suggestions';
  }
}
