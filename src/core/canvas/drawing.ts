// Drawing Functions
// Contains all canvas drawing logic for the folder icon generator
import { drawingOptimizer } from './drawing-optimizer';
import { debounce } from '../../shared/utils';
import { errorHandler, ErrorSeverity } from '../error-handling/error-handler';
import { setMessage } from '../../shared/utils';

// Re-export specific drawing functions from core if needed by legacy,
// though ideally everything goes through drawingOptimizer.
// But we still need to provide the public `drawIcon` that calls the optimizer.

export function drawIcon(region?: string) {
  try {
    drawingOptimizer.requestDraw(region);
  } catch (error) {
    errorHandler.handle(
      error as Error,
      ErrorSeverity.ERROR,
      { operation: 'drawIcon', region }
    );
    setMessage('❌ Failed to update icon preview.', 'error');
  }
}

// Debounced version for frequent updates (e.g., sliders)
export const debouncedDrawIcon = debounce((region?: string) => {
    drawIcon(region);
}, 50);

// Re-export other utilities if they were public and used elsewhere
export { showCanvas, hideCanvas, showDownloadLoading, hideDownloadLoading, getCanvasImageBase64 } from './drawing-utils';
