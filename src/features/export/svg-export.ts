// src/features/export/svg-export.ts

import { FolderIconSettings, stateManager } from '../../core/state/state-manager';
import { embedGoogleFontCss, effectiveTextFont, normalizeGoogleFontFamily } from '../text-overlay/google-font-picker';
import { shapeRegistry } from '../shapes/shapes';

/**
 * A helper class to build SVG path data strings from canvas-like drawing commands.
 */
class SvgPathBuilder {
    private d: string = '';

    // Mock canvas context methods
    beginPath() {
        this.d = '';
    }

    moveTo(x: number, y: number) {
        this.d += `M ${x} ${y} `;
    }

    lineTo(x: number, y: number) {
        this.d += `L ${x} ${y} `;
    }

    quadraticCurveTo(cpx: number, cpy: number, x: number, y: number) {
        this.d += `Q ${cpx} ${cpy} ${x} ${y} `;
    }

    arc(x: number, y: number, radius: number, startAngle: number, endAngle: number) {
        const start = {
            x: x + radius * Math.cos(startAngle),
            y: y + radius * Math.sin(startAngle)
        };
        const end = {
            x: x + radius * Math.cos(endAngle),
            y: y + radius * Math.sin(endAngle)
        };
        const largeArcFlag = endAngle - startAngle <= Math.PI ? '0' : '1';

        this.moveTo(start.x, start.y);
        this.d += `A ${radius} ${radius} 0 ${largeArcFlag} 1 ${end.x} ${end.y}`;
    }

    roundRect(x: number, y: number, w: number, h: number, r: number) {
        if (r < 0) r = 0;
        if (r > w / 2) r = w / 2;
        if (r > h / 2) r = h / 2;
        this.beginPath();
        this.moveTo(x + r, y);
        this.lineTo(x + w - r, y);
        this.quadraticCurveTo(x + w, y, x + w, y + r);
        this.lineTo(x + w, y + h - r);
        this.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
        this.lineTo(x + r, y + h);
        this.quadraticCurveTo(x, y + h, x, y + h - r);
        this.lineTo(x, y + r);
        this.quadraticCurveTo(x, y, x + r, y);
        this.closePath();
    }


    closePath() {
        this.d += 'Z';
    }

    /**
     * Returns the generated SVG path data.
     * @returns {string} The SVG path data.
     */
    getPathData(): string {
        return this.d.trim();
    }
}


function getGradientPoints(angle: number, spread = 100) {
    const radians = (angle * Math.PI) / 180;
    const cos = Math.cos(radians);
    const sin = Math.sin(radians);

    const length = (spread) / 100;

    const halfLength = length / 2;

    const x1 = 50 - cos * halfLength * 100;
    const y1 = 50 - sin * halfLength * 100;
    const x2 = 50 + cos * halfLength * 100;
    const y2 = 50 + sin * halfLength * 100;

    return { x1, y1, x2, y2 };
}


/**
 * Generates an SVG linear gradient definition.
 * @param {string} id - The ID for the gradient.
 * @param {string[]} stops - The color stops.
 * @param {number} angle - The gradient angle.
 * @returns {string} The SVG linearGradient element string.
 */
function createSvgGradient(id: string, stops: string[], angle: number, spread: number): string {
    const gradPoints = getGradientPoints(angle, spread);
    const stopElements = stops
        .map((color, index) => {
            const offset = (index / (stops.length - 1)) * 100;
            return `<stop offset="${offset}%" stop-color="${color}" />`;
        })
        .join('\n');

    return `
<linearGradient id="${id}" x1="${gradPoints.x1}%" y1="${gradPoints.y1}%" x2="${gradPoints.x2}%" y2="${gradPoints.y2}%">
  ${stopElements}
</linearGradient>
    `;
}

/**
 * Generates an SVG filter for the drop shadow.
 * @param {FolderIconSettings} settings - The current icon settings.
 * @returns {string} The SVG filter element string.
 */
function createDropShadowFilter(settings: FolderIconSettings): string {
    if (!settings.dropShadowEnabled) return '';

        // hexToRgba returns an rgba() string. For SVG filters we can supply the
        // shadow color directly and use the separate opacity value. This avoids
        // expecting hexToRgba to return an object with `.color` and `.opacity`.
        const floodColor = settings.shadowColor || '#000000';
        const floodOpacity = typeof settings.shadowOpacity === 'number' ? settings.shadowOpacity : 1;

        return `
<filter id="dropShadow" x="-50%" y="-50%" width="200%" height="200%">
    <feDropShadow dx="${settings.shadowOffsetX}" dy="${settings.shadowOffsetY}" stdDeviation="${settings.shadowBlur}" flood-color="${floodColor}" flood-opacity="${floodOpacity}" />
</filter>
        `;
}

/**
 * Generates an SVG string representation of the current icon design.
 * @param {FolderIconSettings} currentSettings - The current icon settings.
 * @returns {string} The generated SVG string.
 */
const escapeXml = (value:string):string => value.replace(/&/g,'&amp;')
  .replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;').replace(/'/g,'&apos;');

/** Generate a standalone SVG. Optional CSS must already contain embedded font bytes. */
export function exportToSvg(currentSettings: FolderIconSettings, embeddedFontCss = '', size = 512): string {
    const selectedShape = shapeRegistry.get(currentSettings.currentShapeId);
    if (!selectedShape) {
        console.error(`Shape with id "${currentSettings.currentShapeId}" not found.`);
        return '';
    }

    const canvasWidth = size;
    const canvasHeight = size;

    const maxShadowEffect = currentSettings.dropShadowEnabled ?
        currentSettings.shadowBlur + Math.max(Math.abs(currentSettings.shadowOffsetX), Math.abs(currentSettings.shadowOffsetY)) :
        0;
    const basePadding = currentSettings.borderWidth > 0 ? currentSettings.borderWidth : 2;
    const shadowPadding = Math.max(basePadding, maxShadowEffect + basePadding) * 1.5;
    const effW = canvasWidth - shadowPadding;
    const effH = canvasHeight - shadowPadding;
    const translateX = shadowPadding / 2;
    const translateY = shadowPadding / 2;

    const pathBuilder = new SvgPathBuilder();

    // Generate path for the back part
    let backPathData = '';
    if (selectedShape.drawBack) {
        pathBuilder.beginPath();
        selectedShape.drawBack(pathBuilder as any, effW, effH, currentSettings);
        backPathData = pathBuilder.getPathData();
    }

    // Generate path for the front part
    pathBuilder.beginPath();
    selectedShape.drawFront(pathBuilder as any, effW, effH, currentSettings);
    const frontPathData = pathBuilder.getPathData();

    const backGradientId = 'backGradient';
    const frontGradientId = 'frontGradient';
    const borderGradientId = 'borderGradient';

    const backGradient = createSvgGradient(backGradientId, currentSettings.backGradientStops, currentSettings.backGradientAngle, currentSettings.backGradientSpread);
    const frontGradient = createSvgGradient(frontGradientId, currentSettings.frontGradientStops, currentSettings.frontGradientAngle, currentSettings.frontGradientSpread);
    const borderGradient = createSvgGradient(borderGradientId, currentSettings.borderGradientStops, currentSettings.borderGradientAngle, currentSettings.borderGradientSpread);
    const shadowFilter = createDropShadowFilter(currentSettings);

    let borders = '';
    if (selectedShape.supportsBorder && currentSettings.borderWidth > 0) {
        if (backPathData) {
            borders += `<path d="${backPathData}" fill="none" stroke="url(#${borderGradientId})" stroke-width="${currentSettings.borderWidth}" />`;
        }
        borders += `<path d="${frontPathData}" fill="none" stroke="url(#${borderGradientId})" stroke-width="${currentSettings.borderWidth}" />`;
    }

    let highlights = '';
    if (currentSettings.highlightStrength > 0 && currentSettings.borderWidth > 1) {
        const highlightWidth = Math.max(1, currentSettings.borderWidth / 3);
        const highlightOpacity = currentSettings.highlightStrength;
        if (backPathData) {
            highlights += `<path d="${backPathData}" fill="none" stroke="rgba(255, 255, 255, ${highlightOpacity})" stroke-width="${highlightWidth}" />`;
        }
        highlights += `<path d="${frontPathData}" fill="none" stroke="rgba(255, 255, 255, ${highlightOpacity})" stroke-width="${highlightWidth}" />`;
    }

    let image = '';
    const { loadedImageBase64 } = stateManager.getState();
    if (loadedImageBase64 && currentSettings.currentImageOpacity > 0) {
        const imageClipPathId = 'imageClipPath';
        const imageTransform = `translate(${effW / 2}, ${effH / 2}) scale(${currentSettings.imageScaleX / 100}, ${currentSettings.imageScaleY / 100}) rotate(${currentSettings.imageRotation}) translate(${currentSettings.imageOffsetX}, ${currentSettings.imageOffsetY})`;
        image = `
<defs>
<clipPath id="${imageClipPathId}">
<path d="${frontPathData}" />
</clipPath>
</defs>
<image href="${loadedImageBase64}" width="${effW}" height="${effH}" clip-path="url(#${imageClipPathId})"
transform="${imageTransform}"
opacity="${currentSettings.currentImageOpacity}"
/>
`;
    }

    let textOverlay = '';
    if (currentSettings.textOverlayEnabled && currentSettings.textOverlayContent) {
        const x = (currentSettings.textOverlayX / 100) * effW;
        const y = (currentSettings.textOverlayY / 100) * effH;
        const fontWeight = currentSettings.textOverlayBold ? 'bold' : 'normal';
        const fontStyle = currentSettings.textOverlayItalic ? 'italic' : 'normal';
        const textShadow = currentSettings.textOverlayShadowEnabled ? `text-shadow: ${currentSettings.textOverlayShadowOffsetX}px ${currentSettings.textOverlayShadowOffsetY}px ${currentSettings.textOverlayShadowBlur}px ${currentSettings.textOverlayShadowColor};` : '';
        const stroke = currentSettings.textOverlayStrokeEnabled ? `stroke="${currentSettings.textOverlayStrokeColor}" stroke-width="${currentSettings.textOverlayStrokeWidth}"` : '';

        textOverlay = `
<text
  x="${x}"
  y="${y}"
  font-family="${escapeXml(effectiveTextFont(currentSettings))}"
  font-size="${currentSettings.textOverlaySize}"
  font-weight="${fontWeight}"
  font-style="${fontStyle}"
  fill="${currentSettings.textOverlayColor}"
  text-anchor="middle"
  dominant-baseline="middle"
  transform="rotate(${currentSettings.textOverlayRotation} ${x} ${y})"
  opacity="${currentSettings.textOverlayOpacity}"
  style="${textShadow}"
  ${stroke}
>
  ${escapeXml(currentSettings.textOverlayContent)}
</text>
`;
    }

    let badge = '';
    if (currentSettings.badgeEnabled) {
        const x = (currentSettings.badgeX / 100) * effW;
        const y = (currentSettings.badgeY / 100) * effH;
        // badge transform variable was unused — removed to satisfy TS no-unused-vars rule
        const shadowFilterId = 'badgeShadow';
        let badgeShadowFilter = '';
        if (currentSettings.badgeShadowEnabled) {
            badgeShadowFilter = `
<filter id="${shadowFilterId}" x="-50%" y="-50%" width="200%" height="200%">
  <feDropShadow dx="2" dy="2" stdDeviation="${currentSettings.badgeShadowBlur}" flood-color="${currentSettings.badgeShadowColor}" />
</filter>
`;
        }

        if (currentSettings.badgeType === 'emoji' && currentSettings.badgeEmoji) {
            badge = `
${badgeShadowFilter}
<text
  x="${x}"
  y="${y}"
  font-size="${currentSettings.badgeSize}"
  text-anchor="middle"
  dominant-baseline="middle"
  transform="rotate(${currentSettings.badgeRotation} ${x} ${y})"
  opacity="${currentSettings.badgeOpacity}"
  filter="${currentSettings.badgeShadowEnabled ? `url(#${shadowFilterId})` : ''}"
>
  ${currentSettings.badgeEmoji}
</text>
`;
        } else if (currentSettings.badgeType === 'svg' && currentSettings.badgeSvgPath) {
            badge = `
${badgeShadowFilter}
<image
  href="${currentSettings.badgeSvgPath}"
  x="${x - currentSettings.badgeSize / 2}"
  y="${y - currentSettings.badgeSize / 2}"
  width="${currentSettings.badgeSize}"
  height="${currentSettings.badgeSize}"
  transform="rotate(${currentSettings.badgeRotation} ${x} ${y})"
  opacity="${currentSettings.badgeOpacity}"
  filter="${currentSettings.badgeShadowEnabled ? `url(#${shadowFilterId})` : ''}"
/>
`;
        }
    }


    const mainGroupFilter = currentSettings.dropShadowEnabled ? 'filter="url(#dropShadow)"' : '';

    const svgString = `
<svg width="${canvasWidth}" height="${canvasHeight}" viewBox="0 0 ${canvasWidth} ${canvasHeight}" xmlns="http://www.w3.org/2000/svg">
<defs>
${backGradient}
${frontGradient}
${borderGradient}
${shadowFilter}
${embeddedFontCss ? `<style>${embeddedFontCss}</style>` : ''}
</defs>
  <g transform="translate(${translateX}, ${translateY})" ${mainGroupFilter}>
    ${backPathData ? `<path d="${backPathData}" fill="url(#${backGradientId})"/>` : ''}
    <path d="${frontPathData}" fill="url(#${frontGradientId})" />
    ${image}
    ${borders}
    ${highlights}
    ${textOverlay}
    ${badge}
    </g>
</svg>
    `;

    return svgString.trim();
}
/** Google Fonts require real font data in the export, not just a family name.
 * Fail closed if the chosen font cannot be downloaded or embedded.
 */
export async function exportToSvgWithFonts(
  settings:FolderIconSettings, fetcher:typeof fetch=fetch, size=512,
):Promise<string> {
  const family=normalizeGoogleFontFamily(settings.textOverlayGoogleFont);
  if (!settings.textOverlayEnabled || !settings.textOverlayContent || !family)
    return exportToSvg(settings,'',size);
  const css=await embedGoogleFontCss(family,settings.textOverlayContent,fetcher);
  return exportToSvg(settings,css,size);
}
