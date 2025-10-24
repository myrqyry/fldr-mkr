
import { settings } from './state';
import { drawIcon } from './drawing';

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

    for (let i = 0; i < frames; i++) {
        settings.frontGradientAngle = (originalAngle + i * angleStep) % 360;
        drawIcon();
        const frameCtx = document.createElement('canvas').getContext('2d');
        if (frameCtx) {
            frameCtx.canvas.width = canvas.width;
            frameCtx.canvas.height = canvas.height;
            frameCtx.drawImage(canvas, 0, 0);
            gif.addFrame(frameCtx, { copy: true, delay: delay });
        }
    }

    gif.on('finished', function (blob: Blob) {
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'folder-icon.gif';
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
    });

    gif.render();

    settings.frontGradientAngle = originalAngle;
    drawIcon();
}
