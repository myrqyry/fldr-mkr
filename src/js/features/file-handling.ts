import {
  canvas,
  canvasOverlay,
  downloadButton,
  dropZone,
  imageInput,
  fileNameDisplay,
} from '../dom-elements';
import { handleFile, setMessage } from '../dom';
import { hideCanvas } from '../drawing';
import { resetLoadedImage, loadedImageBase64 } from '../state';
import { isGeminiApiKeyConfigured } from '../gemini-api';

/**
 * Sets up event listeners for file input and drag-and-drop functionality.
 * Handles file selection, drag events, and updates the UI accordingly.
 */
export function setupFileHandling() {
  if (imageInput) {
    imageInput.addEventListener('change', async (event) => {
      const target = event.target as HTMLInputElement;
      const file = target?.files?.[0];

      if (!file) {
        fileNameDisplay.textContent = 'No file chosen';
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
    ['dragenter', 'dragover', 'dragleave', 'drop'].forEach((eventName) => {
      dropZone.addEventListener(
        eventName,
        (e) => {
          e.preventDefault();
          e.stopPropagation();
        },
        false
      );
    });
    ['dragenter', 'dragover'].forEach((eventName) => {
      dropZone.addEventListener(
        eventName,
        () => {
          dropZone.classList.add('dragover');
          if (canvasOverlay && !canvas.classList.contains('hidden')) {
            canvasOverlay.style.opacity = '1';
          }
        },
        false
      );
    });
    ['dragleave', 'drop'].forEach((eventName) => {
      dropZone.addEventListener(
        eventName,
        () => {
          dropZone.classList.remove('dragover');
          if (canvasOverlay) {
            canvasOverlay.style.opacity = '0';
          }
        },
        false
      );
    });
    dropZone.addEventListener(
      'drop',
      (event) => {
        setMessage('');
        resetLoadedImage();
        downloadButton.disabled = true;
        hideCanvas();
        const files = (event as DragEvent).dataTransfer?.files;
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
      },
      false
    );
    dropZone.addEventListener('click', (e) => {
      if (e.target !== imageInput && !(e.target as HTMLElement).closest('button')) {
        if (imageInput) imageInput.click();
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
