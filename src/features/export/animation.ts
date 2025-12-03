
import { settings } from '../../core/state/state-manager';
import { drawIcon } from '../../core/canvas/drawing';

declare var GIF: any;

export function downloadGif() {
    const frames = parseInt((document.getElementById('animationFrames') as HTMLInputElement).value, 10);
    const delay = parseInt((document.getElementById('animationDelay') as HTMLInputElement).value, 10);

    const gif = new GIF({
        workers: 2,
        quality: 10,
    });

    const canvas = document.getElementById('outputCanvas') as HTMLCanvasElement;
    const ctx = canvas.getContext('2d');

    if (!ctx) {
        return;
    }

    const originalAngle = settings.frontGradientAngle;
    const angleStep = 360 / frames;

    const processFrame = (i: number) => {
        // When all frames are added, render the GIF
        if (i >= frames) {
            gif.render();
            return;
        }

        // Update angle and draw the icon for the current frame
        settings.frontGradientAngle = (originalAngle + i * angleStep) % 360;
        drawIcon();

        // Add the current canvas state as a frame
        const frameCtx = document.createElement('canvas').getContext('2d');
        if (frameCtx) {
            frameCtx.canvas.width = canvas.width;
            frameCtx.canvas.height = canvas.height;
            frameCtx.drawImage(canvas, 0, 0);
            gif.addFrame(frameCtx, { copy: true, delay: delay });
        }

        // Schedule the next frame to be processed, yielding the main thread
        setTimeout(() => processFrame(i + 1), 0);
    };

    gif.on('finished', (blob: Blob) => {
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'folder-icon.gif';
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);

        // Restore the original angle and redraw the icon only after generation is complete
        settings.frontGradientAngle = originalAngle;
        drawIcon();
    });

    // Start processing the first frame
    processFrame(0);
}
