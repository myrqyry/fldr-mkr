// Drawing Functions
// Contains all canvas drawing logic for the folder icon generator
import { drawingOptimizer } from './drawing-optimizer';

// Re-export specific drawing functions from core if needed by legacy,
// though ideally everything goes through drawingOptimizer.
// But we still need to provide the public `drawIcon` that calls the optimizer.

export function drawIcon(region?: string) {
    drawingOptimizer.requestDraw(region);
}

// Re-export other utilities if they were public and used elsewhere
export { showCanvas, hideCanvas, showDownloadLoading, hideDownloadLoading, getCanvasImageBase64 } from './drawing-utils';
