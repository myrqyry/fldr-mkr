// src/js/shapes.ts

import { BACK_PANEL_INSET, TAB_HEIGHT } from './state.ts';

// Core Shape Interface
export interface ShapeControl {
  id: string;
  name: string;
  type: 'slider' | 'color' | 'toggle' | 'select';
  min?: number;
  max?: number;
  default: any;
  options?: string[];
}
export interface ShapeDefinition {
  id: string;
  name: string;
  category: 'basic' | 'tech' | 'creative' | 'custom';
  preview: string; // SVG or emoji for UI

  // Shape drawing functions
  drawFront: (ctx: CanvasRenderingContext2D, width: number, height: number, settings: any) => void;
  drawBack?: (ctx: CanvasRenderingContext2D, width: number, height: number, settings: any) => void;

  // Shape-specific settings
  controls: ShapeControl[];
  defaultSettings: Record<string, any>;

  // Metadata
  supportsBorder: boolean;
  supportsTab: boolean;
  supportsGradients: boolean;
}

// Shape Registry
export const shapeRegistry = new Map<string, ShapeDefinition>();

// Helper to calculate tapered X offset
// At y=h (bottom), inset is 0.
// At y=0 (top), inset is maxInset.
function getTaperInset(y: number, h: number, w: number, taperAmount: number) {
  const maxInset = w * (taperAmount / 200); // Max taper (at 50) is 25% width per side
  const progress = Math.max(0, Math.min(1, (h - y) / h)); // 0 at bottom, 1 at top
  return maxInset * progress;
}

// Folder shape - PROPER implementation with trapezoidal taper
const folderShape: ShapeDefinition = {
  id: 'folder',
  name: '📂 Folder',
  category: 'basic',
  preview: '📂',
  drawFront: (ctx, w, h, settings) => {
    const cornerRadius = settings.cornerRadius || 8;
    const frontOffsetY = settings.frontPartOffsetY || 40;
    const taperAmount = settings.taperAmount || 0;

    const topY = Math.max(0, frontOffsetY);
    const bottomY = h;
    
    const topInset = getTaperInset(topY, h, w, taperAmount);
    const bottomInset = getTaperInset(bottomY, h, w, taperAmount); // Should be 0
    
    const tl = { x: topInset, y: topY };
    const tr = { x: w - topInset, y: topY };
    const br = { x: w - bottomInset, y: bottomY };
    const bl = { x: bottomInset, y: bottomY };
    
    ctx.beginPath();
    ctx.moveTo((bl.x + br.x) / 2, bl.y);
    ctx.arcTo(br.x, br.y, tr.x, tr.y, cornerRadius);
    ctx.arcTo(tr.x, tr.y, tl.x, tl.y, cornerRadius);
    ctx.arcTo(tl.x, tl.y, bl.x, bl.y, cornerRadius);
    ctx.arcTo(bl.x, bl.y, br.x, br.y, cornerRadius);
    ctx.closePath();
  },
  drawBack: (ctx, w, h, settings) => {
    const cornerRadius = settings.cornerRadius || 8;
    const frontOffsetY = settings.frontPartOffsetY || 40;
    const tabWidth = settings.dynamicTabWidth || 160;
    const tabOffset = settings.dynamicTabOffset || 30;
    const taperAmount = settings.taperAmount || 0;
    const inset = BACK_PANEL_INSET;
    
    // Back panel drawing area
    // It sits behind front panel. To avoid complexity, we draw the visible part
    // down to slightly below the front panel overlap point.
    const panelBottomY = frontOffsetY;
    const panelTopY = 0; // Or TAB_HEIGHT if we treat main rect separate from tab?
    // Let's assume back panel starts at 0 (top of canvas) effectively, but has a shape.

    // Actually, drawing-core expects drawBack to fill the shape.
    // We'll draw from y=0 to y=panelBottomY.

    // Calculate Taper Insets
    // Back panel sides should align with the Front Panel perspective lines.
    // We use the same getTaperInset function relative to the full height 'h'.
    
    const bottomInset = getTaperInset(panelBottomY, h, w, taperAmount);
    // Apply inset to back panel (inset constant)
    const effectiveBottomLeft = bottomInset + inset;
    const effectiveBottomRight = w - bottomInset - inset;
    
    // Shoulder Y (Where tab starts)
    const shoulderY = TAB_HEIGHT;
    const shoulderInset = getTaperInset(shoulderY, h, w, taperAmount);
    const shoulderLeftX = shoulderInset + inset;
    const shoulderRightX = w - shoulderInset - inset;

    // Tab Geometry
    // Tab sits on the shoulder line.
    // Clamp tab to available width
    const availableWidth = shoulderRightX - shoulderLeftX;
    const effectiveTabWidth = Math.min(tabWidth, availableWidth - 20); // Min space
    const maxTabOffset = availableWidth - effectiveTabWidth;
    const effectiveTabOffset = Math.min(tabOffset, maxTabOffset);

    const tabStartX = shoulderLeftX + effectiveTabOffset;
    const tabEndX = tabStartX + effectiveTabWidth;
    const tabTopY = 0; // Top of canvas

    // Draw Path
    ctx.beginPath();
    
    // 1. Start at Bottom Left (overlap with front)
    ctx.moveTo(effectiveBottomLeft, panelBottomY);

    // 2. Line to Bottom Right
    ctx.lineTo(effectiveBottomRight, panelBottomY);

    // 3. Right Edge Up to Shoulder
    // We use arcTo for the corner at the shoulder
    // The "Right Edge" goes from (effectiveBottomRight, panelBottomY) towards (shoulderRightX, shoulderY)
    // But we just lineTo the shoulder corner control point.

    // Right Shoulder Corner Handling
    if (tabEndX < shoulderRightX - 5) {
        // Tab is to the left of the right edge -> We have a shoulder
        ctx.lineTo(shoulderRightX, shoulderY + cornerRadius); // Stop before corner? No, arcTo handles it.
        ctx.arcTo(shoulderRightX, shoulderY, tabEndX, shoulderY, cornerRadius);
        
        // Inner corner up to Tab
        ctx.arcTo(tabEndX, shoulderY, tabEndX, tabTopY, cornerRadius);
    } else {
        // Tab extends to right edge -> No shoulder, just go up
        ctx.lineTo(shoulderRightX, shoulderY); // Slanted line continues?
        // Actually if tab is at edge, the side just goes up to tab top?
        // Let's simplify: Standard shoulder logic usually works if we clamp tab.
        // If tab is at very edge, radius might look weird.
        // Let's rely on arcTo.
        ctx.arcTo(shoulderRightX, shoulderY, tabEndX, tabTopY, cornerRadius);
    }
    
    // 4. Tab Top Right
    ctx.lineTo(tabEndX, tabTopY + cornerRadius);
    ctx.arcTo(tabEndX, tabTopY, tabStartX, tabTopY, cornerRadius);

    // 5. Tab Top Left
    ctx.lineTo(tabStartX + cornerRadius, tabTopY);
    ctx.arcTo(tabStartX, tabTopY, tabStartX, shoulderY, cornerRadius);

    // 6. Left Shoulder / Tab Connection
    if (tabStartX > shoulderLeftX + 5) {
        // We have a left shoulder
        // Tab Left Down -> Inner Corner to Shoulder
        ctx.arcTo(tabStartX, shoulderY, shoulderLeftX, shoulderY, cornerRadius);
        // Shoulder Left Corner
        ctx.arcTo(shoulderLeftX, shoulderY, effectiveBottomLeft, panelBottomY, cornerRadius);
    } else {
        // Tab is at left edge
         ctx.arcTo(shoulderLeftX, shoulderY, effectiveBottomLeft, panelBottomY, cornerRadius);
    }

    // 7. Close at Bottom Left
    ctx.lineTo(effectiveBottomLeft, panelBottomY);

    ctx.closePath();
  },
  controls: [
    { id: 'cornerRadius', name: 'Corner Radius', type: 'slider', min: 0, max: 40, default: 15 },
    { id: 'frontPartOffsetY', name: 'Front Offset Y', type: 'slider', min: 20, max: 100, default: 40 },
    { id: 'dynamicTabWidth', name: 'Tab Width', type: 'slider', min: 40, max: 200, default: 160 },
    { id: 'dynamicTabOffset', name: 'Tab Offset X', type: 'slider', min: 0, max: 150, default: 30 },
    { id: 'taperAmount', name: 'Taper', type: 'slider', min: 0, max: 50, default: 10 },
  ],
  defaultSettings: {
    cornerRadius: 15,
    frontPartOffsetY: 40,
    dynamicTabWidth: 160,
    dynamicTabOffset: 30,
    taperAmount: 10,
  },
  supportsBorder: true,
  supportsTab: true,
  supportsGradients: true,
};
shapeRegistry.set(folderShape.id, folderShape);

// Book shape
const bookShape: ShapeDefinition = {
  id: 'book',
  name: '📚 Book',
  category: 'creative',
  preview: '📚',
  drawFront: (ctx, w, h, settings) => {
    const halfBorder = settings.borderWidth / 2;
    const currentCornerRadius = settings.cornerRadius;
    const spineWidth = settings.spineWidth || 30;

    const effLeftX = halfBorder + spineWidth;
    const effRightX = w - halfBorder;
    const effTopY = halfBorder;
    const effBottomY = h - halfBorder;

    ctx.beginPath();
    ctx.moveTo(effLeftX + currentCornerRadius, effTopY);
    ctx.lineTo(effRightX - currentCornerRadius, effTopY);
    ctx.quadraticCurveTo(effRightX, effTopY, effRightX, effTopY + currentCornerRadius);
    ctx.lineTo(effRightX, effBottomY - currentCornerRadius);
    ctx.quadraticCurveTo(effRightX, effBottomY, effRightX - currentCornerRadius, effBottomY);
    ctx.lineTo(effLeftX + currentCornerRadius, effBottomY);
    ctx.quadraticCurveTo(effLeftX, effBottomY, effLeftX, effBottomY - currentCornerRadius);
    ctx.lineTo(effLeftX, effTopY + currentCornerRadius);
    ctx.closePath();
  },
  drawBack: (ctx, w, h, settings) => {
    const halfBorder = settings.borderWidth / 2;
    const currentCornerRadius = settings.cornerRadius;
    const spineWidth = settings.spineWidth || 30;

    const effLeftX = halfBorder;
    const effRightX = w - halfBorder - spineWidth;
    const effTopY = halfBorder;
    const effBottomY = h - halfBorder;

    ctx.beginPath();
    ctx.moveTo(effLeftX + currentCornerRadius, effTopY);
    ctx.lineTo(effRightX - currentCornerRadius, effTopY);
    ctx.quadraticCurveTo(effRightX, effTopY, effRightX, effTopY + currentCornerRadius);
    ctx.lineTo(effRightX, effBottomY - currentCornerRadius);
    ctx.quadraticCurveTo(effRightX, effBottomY, effRightX - currentCornerRadius, effBottomY);
    ctx.lineTo(effLeftX + currentCornerRadius, effBottomY);
    ctx.quadraticCurveTo(effLeftX, effBottomY, effLeftX, effBottomY - currentCornerRadius);
    ctx.lineTo(effLeftX, effTopY + currentCornerRadius);
    ctx.closePath();

    // Draw spine
    ctx.beginPath();
    ctx.rect(effRightX, effTopY, spineWidth, effBottomY - effTopY);
    ctx.closePath();
  },
  controls: [
    { id: 'cornerRadius', name: 'Corner Radius', type: 'slider', min: 0, max: 40, default: 8 },
    { id: 'spineWidth', name: 'Spine Width', type: 'slider', min: 10, max: 100, default: 30 }
  ],
  defaultSettings: {
    cornerRadius: 8,
    spineWidth: 30
  },
  supportsBorder: true,
  supportsTab: true,
  supportsGradients: true
};
shapeRegistry.set(bookShape.id, bookShape);

// Envelope shape
const envelopeShape: ShapeDefinition = {
  id: 'envelope',
  name: '✉️ Envelope',
  category: 'creative',
  preview: '✉️',
  drawFront: (ctx, w, h, settings) => {
    const halfBorder = settings.borderWidth / 2;
    const currentCornerRadius = settings.cornerRadius;
    const flapHeight = settings.flapHeight || 40;

    const effLeftX = halfBorder;
    const effRightX = w - halfBorder;
    const effTopY = halfBorder + flapHeight;
    const effBottomY = h - halfBorder;

    ctx.beginPath();
    ctx.moveTo(effLeftX + currentCornerRadius, effTopY);
    ctx.lineTo(effRightX - currentCornerRadius, effTopY);
    ctx.quadraticCurveTo(effRightX, effTopY, effRightX, effTopY + currentCornerRadius);
    ctx.lineTo(effRightX, effBottomY - currentCornerRadius);
    ctx.quadraticCurveTo(effRightX, effBottomY, effRightX - currentCornerRadius, effBottomY);
    ctx.lineTo(effLeftX + currentCornerRadius, effBottomY);
    ctx.quadraticCurveTo(effLeftX, effBottomY, effLeftX, effBottomY - currentCornerRadius);
    ctx.lineTo(effLeftX, effTopY + currentCornerRadius);
    ctx.closePath();
  },
  drawBack: (ctx, w, h, settings) => {
    const halfBorder = settings.borderWidth / 2;
    const currentCornerRadius = settings.cornerRadius;
    const flapHeight = settings.flapHeight || 40;

    const effLeftX = halfBorder;
    const effRightX = w - halfBorder;
    const effTopY = halfBorder;
    const effBottomY = h - halfBorder - flapHeight;

    ctx.beginPath();
    ctx.moveTo(effLeftX + currentCornerRadius, effTopY);
    ctx.lineTo(effRightX - currentCornerRadius, effTopY);
    ctx.quadraticCurveTo(effRightX, effTopY, effRightX, effTopY + currentCornerRadius);
    ctx.lineTo(effRightX, effBottomY - currentCornerRadius);
    ctx.quadraticCurveTo(effRightX, effBottomY, effRightX - currentCornerRadius, effBottomY);
    ctx.lineTo(effLeftX + currentCornerRadius, effBottomY);
    ctx.quadraticCurveTo(effLeftX, effBottomY, effLeftX, effBottomY - currentCornerRadius);
    ctx.lineTo(effLeftX, effTopY + currentCornerRadius);
    ctx.closePath();

    // Draw flap
    ctx.beginPath();
    ctx.moveTo(halfBorder, effBottomY);
    ctx.lineTo(w / 2, h - halfBorder);
    ctx.lineTo(w - halfBorder, effBottomY);
    ctx.closePath();
  },
  controls: [
    { id: 'cornerRadius', name: 'Corner Radius', type: 'slider', min: 0, max: 40, default: 8 },
    { id: 'flapHeight', name: 'Flap Height', type: 'slider', min: 10, max: 100, default: 40 },
  ],
  defaultSettings: {
    cornerRadius: 8,
    flapHeight: 40,
  },
  supportsBorder: true,
  supportsTab: true,
  supportsGradients: true,
};
shapeRegistry.set(envelopeShape.id, envelopeShape);

// Basic Shapes
const rectangleShape: ShapeDefinition = {
  id: 'rectangle',
  name: '📄 Document',
  category: 'basic',
  preview: '🗎',
  drawFront: (ctx, w, h, settings) => {
    ctx.beginPath();
    ctx.roundRect(0, 0, w, h, settings.cornerRadius);
  },
  controls: [{ id: 'cornerRadius', name: 'Corner Radius', type: 'slider', min: 0, max: 40, default: 8 }],
  defaultSettings: { cornerRadius: 8 },
  supportsBorder: true,
  supportsTab: false,
  supportsGradients: true,
};
shapeRegistry.set(rectangleShape.id, rectangleShape);

const circleShape: ShapeDefinition = {
  id: 'circle',
  name: '⭕ Badge',
  category: 'basic',
  preview: '⭕',
  drawFront: (ctx, w, h, _settings) => {
    const radius = Math.min(w, h) / 2;
    const centerX = w / 2;
    const centerY = h / 2;
    ctx.beginPath();
    ctx.arc(centerX, centerY, radius, 0, Math.PI * 2);
  },
  controls: [],
  defaultSettings: {},
  supportsBorder: true,
  supportsTab: false,
  supportsGradients: true,
};
shapeRegistry.set(circleShape.id, circleShape);

const hexagonShape: ShapeDefinition = {
  id: 'hexagon',
  name: '⬡ Hex Badge',
  category: 'tech',
  preview: '⬡',
  drawFront: (ctx, w, h, _settings) => {
    const centerX = w / 2;
    const centerY = h / 2;
    const radius = Math.min(w, h) / 2;

    ctx.beginPath();
    for (let i = 0; i < 6; i++) {
      const angle = (i * Math.PI) / 3;
      const x = centerX + radius * Math.cos(angle);
      const y = centerY + radius * Math.sin(angle);
      i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
    }
    ctx.closePath();
  },
  controls: [],
  defaultSettings: {},
  supportsBorder: true,
  supportsTab: false,
  supportsGradients: true,
};
shapeRegistry.set(hexagonShape.id, hexagonShape);

// Tech Shapes
const phoneShape: ShapeDefinition = {
  id: 'phone',
  name: '📱 Mobile App',
  category: 'tech',
  preview: '📱',
  drawFront: (ctx, w, h, settings) => {
    const notchWidth = w * 0.3;
    const notchHeight = h * 0.04;
    const cornerRadius = w * 0.08;

    ctx.beginPath();
    ctx.roundRect(0, 0, w, h, cornerRadius);

    // Notch
    if (settings.showNotch) {
      ctx.roundRect((w - notchWidth) / 2, 0, notchWidth, notchHeight, notchHeight / 2);
    }
  },
  controls: [{ id: 'showNotch', name: 'Show Notch', type: 'toggle', default: true }],
  defaultSettings: { showNotch: true },
  supportsBorder: true,
  supportsTab: false,
  supportsGradients: true,
};
shapeRegistry.set(phoneShape.id, phoneShape);
