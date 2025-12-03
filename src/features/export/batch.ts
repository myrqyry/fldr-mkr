
import { settings } from '../../core/state/state-manager';
import { drawIcon } from '../../core/canvas/drawing';

declare var JSZip: any;

export async function batchGenerate() {
    const variations = (document.getElementById('batchVariations') as HTMLTextAreaElement).value.split('\n');
    const zip = new JSZip();

    const canvas = document.getElementById('outputCanvas') as HTMLCanvasElement;

    const promises = variations.map((variation, index) => {
        return new Promise<void>((resolve) => {
            const colors = variation.split(',');
            if (colors.length >= 2) {
                settings.frontGradientStops = [colors[0], colors[1]];
                settings.backGradientStops = [colors[0], colors[1]];
                settings.borderGradientStops = [colors[0], colors[1]];
                drawIcon();
                canvas.toBlob((blob) => {
                    if (blob) {
                        zip.file(`icon-${index}.png`, blob);
                    }
                    resolve();
                });
            } else {
                resolve();
            }
        });
    });

    await Promise.all(promises);

    zip.generateAsync({ type: 'blob' }).then((content: Blob) => {
        const url = URL.createObjectURL(content);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'icons.zip';
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
    });
}
