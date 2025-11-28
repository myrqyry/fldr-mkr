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

// folder shape
const folderShape: ShapeDefinition = {
  id: 'folder',
  name: '📂 Folder',
  category: 'basic',
  preview: '📂',
  drawFront: (ctx, w, h, settings) => {
    const halfBorder = settings.borderWidth / 2;
    const currentCornerRadius = settings.cornerRadius;
    const currentTaperAmount = settings.taperAmount;
    const currentFrontOffsetY = settings.frontPartOffsetY;
    const effLeftX = halfBorder;
    const effRightX = w - halfBorder;
    const effBottomY = h - halfBorder;
    const frontTopEdgeY = Math.max(halfBorder, currentFrontOffsetY + halfBorder);
    const effTopLimit = effBottomY - Math.max(currentCornerRadius, 1);
    const effTopY = Math.min(frontTopEdgeY, effTopLimit);
    const effWidth = effRightX - effLeftX;
    const actualTaperAmount = Math.min(currentTaperAmount, effWidth / 2 - currentCornerRadius);
    const bottomLeftX = effLeftX + actualTaperAmount;
    const bottomRightX = effRightX - actualTaperAmount;
    const topLeftX = effLeftX;
    const topRightX = effRightX;
    const frontHeight = Math.max(1, effBottomY - effTopY);
    const maxHeightRadius = Math.max(1, frontHeight / 2);
    const maxBottomRadius = Math.max(1, (bottomRightX - bottomLeftX) / 2);
    const bottomCornerRadius = Math.min(currentCornerRadius, maxBottomRadius, maxHeightRadius);
    const maxTopRadius = Math.max(1, (topRightX - topLeftX) / 2);
    const topCornerRadius = Math.min(currentCornerRadius, maxTopRadius, maxHeightRadius);

    ctx.beginPath();
    ctx.moveTo(bottomLeftX + bottomCornerRadius, effBottomY);
    ctx.lineTo(bottomRightX - bottomCornerRadius, effBottomY);
    ctx.quadraticCurveTo(bottomRightX, effBottomY, bottomRightX, effBottomY - bottomCornerRadius);
    ctx.lineTo(topRightX, effTopY + topCornerRadius);
    ctx.quadraticCurveTo(topRightX, effTopY, topRightX - topCornerRadius, effTopY);
    ctx.lineTo(topLeftX + topCornerRadius, effTopY);
    ctx.quadraticCurveTo(topLeftX, effTopY, topLeftX, effTopY + topCornerRadius);
    ctx.lineTo(bottomLeftX, effBottomY - bottomCornerRadius);
    ctx.quadraticCurveTo(bottomLeftX, effBottomY, bottomLeftX + bottomCornerRadius, effBottomY);
    ctx.closePath();
  },
  drawBack: (ctx, w, h, settings) => {
    const halfBorder = settings.borderWidth / 2;
    const currentCornerRadius = settings.cornerRadius;
    const currentTaperAmount = settings.taperAmount;
    const currentTabRadius = currentCornerRadius;
    const currentTabWidth = settings.dynamicTabWidth;
    const currentTabOffset = settings.dynamicTabOffset;
    const effLeftX = halfBorder + BACK_PANEL_INSET;
    const effRightX = w - halfBorder - BACK_PANEL_INSET;
    const effBottomY = h - halfBorder;
    const backBodyTopY = Math.max(halfBorder + currentTabRadius, TAB_HEIGHT);
    const effTopY = halfBorder;
    const effWidth = effRightX - effLeftX;
    const actualTaperAmount = Math.min(currentTaperAmount, effWidth / 2 - currentCornerRadius);
    const bottomLeftX = effLeftX + actualTaperAmount;
    const bottomRightX = effRightX - actualTaperAmount;
    const topBodyLeftX = effLeftX;
    const topBodyRightX = effRightX;
    const maxBottomRadius = Math.max(1, (bottomRightX - bottomLeftX) / 2);
    const bottomCornerRadius = Math.min(currentCornerRadius, maxBottomRadius);
    const maxTopBodyRadius = Math.max(1, (topBodyRightX - topBodyLeftX) / 2);
    const topBodyCornerRadius = Math.min(currentCornerRadius, maxTopBodyRadius);
    const effTabOffset = Math.max(effLeftX, halfBorder + currentTabOffset);
    const tabTopLeftX = effTabOffset;
    const maxTabWidth = effRightX - tabTopLeftX;
    const effTabWidth = Math.min(currentTabWidth, maxTabWidth);
    const tabTopRightX = tabTopLeftX + effTabWidth;
    const maxTabRadius = Math.min(
      Math.max(1, effTabWidth / 2),
      Math.max(1, (backBodyTopY - effTopY) / 2)
    );
    const actualTabRadius = Math.min(currentTabRadius, maxTabRadius);

    ctx.beginPath();
    ctx.moveTo(bottomLeftX + bottomCornerRadius, effBottomY);
    ctx.lineTo(bottomRightX - bottomCornerRadius, effBottomY);
    ctx.quadraticCurveTo(bottomRightX, effBottomY, bottomRightX, effBottomY - bottomCornerRadius);
    ctx.lineTo(topBodyRightX, backBodyTopY + topBodyCornerRadius);
    ctx.quadraticCurveTo(
      topBodyRightX,
      backBodyTopY,
      topBodyRightX - topBodyCornerRadius,
      backBodyTopY
    );
    ctx.lineTo(tabTopRightX, backBodyTopY);
    ctx.lineTo(tabTopRightX, effTopY + actualTabRadius);
    ctx.quadraticCurveTo(tabTopRightX, effTopY, tabTopRightX - actualTabRadius, effTopY);
    ctx.lineTo(tabTopLeftX + actualTabRadius, effTopY);
    ctx.quadraticCurveTo(tabTopLeftX, effTopY, tabTopLeftX, effTopY + actualTabRadius);
    ctx.lineTo(tabTopLeftX, backBodyTopY);
    ctx.lineTo(topBodyLeftX + topBodyCornerRadius, backBodyTopY);
    ctx.quadraticCurveTo(
      topBodyLeftX,
      backBodyTopY,
      topBodyLeftX,
      backBodyTopY + topBodyCornerRadius
    );
    ctx.lineTo(bottomLeftX, effBottomY - bottomCornerRadius);
    ctx.quadraticCurveTo(bottomLeftX, effBottomY, bottomLeftX + bottomCornerRadius, effBottomY);
    ctx.closePath();
  },
  controls: [
    { id: 'cornerRadius', name: 'Corner Radius', type: 'slider', min: 0, max: 40, default: 8 },
    {
      id: 'frontPartOffsetY',
      name: 'Front Offset Y',
      type: 'slider',
      min: 40,
      max: 120,
      default: 40,
    },
    { id: 'dynamicTabWidth', name: 'Tab Width', type: 'slider', min: 20, max: 200, default: 80 },
    { id: 'dynamicTabOffset', name: 'Tab Offset X', type: 'slider', min: 0, max: 150, default: 20 },
    { id: 'taperAmount', name: 'Taper', type: 'slider', min: 0, max: 50, default: 10 },
  ],
  defaultSettings: {
    cornerRadius: 8,
    frontPartOffsetY: 20,
    dynamicTabWidth: 80,
    dynamicTabOffset: 20,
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
    const spineWidth = settings.spineWidth;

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
    const spineWidth = settings.spineWidth;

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
  supportsTab: true, // The spine acts as a "tab" visually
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
    const flapHeight = settings.flapHeight;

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
    const flapHeight = settings.flapHeight;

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
  supportsTab: true, // The flap acts as a "tab" visually
  supportsGradients: true,
};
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

// Tech Shapes
const phoneShape: ShapeDefinition = {
  id: 'phone',
  name: '📱 Mobile App',
  category: 'tech',
  preview: '📱',
  drawFront: (ctx, w, h, settings) => {
    // Phone outline with notch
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
shapeRegistry.set(folderShape.id, folderShape);
shapeRegistry.set(rectangleShape.id, rectangleShape);
shapeRegistry.set(circleShape.id, circleShape);
shapeRegistry.set(hexagonShape.id, hexagonShape);
shapeRegistry.set(phoneShape.id, phoneShape);
shapeRegistry.set(bookShape.id, bookShape);
shapeRegistry.set(envelopeShape.id, envelopeShape);