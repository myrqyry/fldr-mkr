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

// Folder shape - PROPER implementation with tab and taper
const folderShape: ShapeDefinition = {
  id: 'folder',
  name: '📂 Folder',
  category: 'basic',
  preview: '📂',
  drawFront: (ctx, w, h, settings) => {
    const cornerRadius = settings.cornerRadius || 8;
    const frontOffsetY = settings.frontPartOffsetY || 40;
    const taperAmount = settings.taperAmount || 10;
    
    // Apply taper transform
    ctx.save();
    const taperFactor = taperAmount / 100;
    ctx.transform(1, 0, taperFactor, 1, -w * taperFactor / 2, 0);
    
    // Draw front panel (main body)
    const frontTop = Math.max(0, frontOffsetY);
    const frontHeight = h - frontTop;
    
    ctx.beginPath();
    ctx.roundRect(0, frontTop, w, frontHeight, cornerRadius);
    ctx.closePath();
    
    ctx.restore();
  },
  drawBack: (ctx, w, h, settings) => {
    const cornerRadius = settings.cornerRadius || 8;
    const frontOffsetY = settings.frontPartOffsetY || 40;
    const tabWidth = settings.dynamicTabWidth || 160;
    const tabOffset = settings.dynamicTabOffset || 30;
    const taperAmount = settings.taperAmount || 10;
    const inset = BACK_PANEL_INSET;
    
    // Apply taper transform
    ctx.save();
    const taperFactor = taperAmount / 100;
    ctx.transform(1, 0, taperFactor, 1, -w * taperFactor / 2, 0);
    
    // Calculate back panel dimensions (behind the front panel)
    const backPanelTop = 0;
    const backPanelHeight = Math.max(0, frontOffsetY - inset);
    const backPanelWidth = w - inset * 2;
    const backPanelLeft = inset;
    
    // Calculate tab geometry
    const tabLeft = Math.max(inset, Math.min(tabOffset, w - tabWidth - inset));
    const tabRight = Math.min(tabLeft + tabWidth, w - inset);
    const actualTabWidth = tabRight - tabLeft;

    // Draw continuous path for back panel + tab
    ctx.beginPath();

    // 1. Start at bottom-left corner of the back panel
    const bottomY = backPanelTop + backPanelHeight;
    ctx.moveTo(backPanelLeft + cornerRadius, bottomY);

    // 2. Bottom edge
    ctx.lineTo(backPanelLeft + backPanelWidth - cornerRadius, bottomY);
    ctx.arcTo(backPanelLeft + backPanelWidth, bottomY, backPanelLeft + backPanelWidth, bottomY - cornerRadius, cornerRadius);

    // 3. Right edge up to "shoulder" (where tab starts/ends vertically)
    // If tab is present, the back panel has "shoulders" at TAB_HEIGHT
    const shoulderY = TAB_HEIGHT;
    
    if (backPanelHeight > TAB_HEIGHT && actualTabWidth > 20) {
      // Up to right shoulder
      ctx.lineTo(backPanelLeft + backPanelWidth, shoulderY + cornerRadius);
      ctx.arcTo(backPanelLeft + backPanelWidth, shoulderY, backPanelLeft + backPanelWidth - cornerRadius, shoulderY, cornerRadius);

      // Right shoulder top
      // Connect to tab right
      // Ideally we curve up to the tab, but for standard folder, it's often a straight connection or slight curve
      // User requested "Connection to back panel"
      // We'll draw line to tab right
      ctx.lineTo(tabRight + cornerRadius, shoulderY); // Line to start of tab curve

      // Curve UP to tab right edge
      // This is the "inner corner" between shoulder and tab
      // Using quadratic for smooth transition or arcTo if we can define tangent
      // Let's use arcTo to go UP
      ctx.arcTo(tabRight, shoulderY, tabRight, shoulderY - cornerRadius, cornerRadius);

      // Tab right edge UP
      ctx.lineTo(tabRight, backPanelTop + cornerRadius);

      // Tab top right corner
      ctx.arcTo(tabRight, backPanelTop, tabRight - cornerRadius, backPanelTop, cornerRadius);
      
      // Tab top edge
      ctx.lineTo(tabLeft + cornerRadius, backPanelTop);

      // Tab top left corner
      ctx.arcTo(tabLeft, backPanelTop, tabLeft, backPanelTop + cornerRadius, cornerRadius);

      // Tab left edge DOWN
      ctx.lineTo(tabLeft, shoulderY - cornerRadius);

      // Curve from Tab Left to Left Shoulder
      ctx.arcTo(tabLeft, shoulderY, tabLeft - cornerRadius, shoulderY, cornerRadius);

      // Left Shoulder
      ctx.lineTo(backPanelLeft + cornerRadius, shoulderY);

      // Left edge DOWN to start
      ctx.arcTo(backPanelLeft, shoulderY, backPanelLeft, shoulderY + cornerRadius, cornerRadius);
      ctx.lineTo(backPanelLeft, bottomY - cornerRadius);

      // Bottom left corner
      ctx.arcTo(backPanelLeft, bottomY, backPanelLeft + cornerRadius, bottomY, cornerRadius);

    } else {
      // Fallback: Just a rounded rect if tab is too small or hidden
      // We already started at bottom-left
      // Right edge up to top
      ctx.lineTo(backPanelLeft + backPanelWidth, backPanelTop + cornerRadius);
      ctx.arcTo(backPanelLeft + backPanelWidth, backPanelTop, backPanelLeft + backPanelWidth - cornerRadius, backPanelTop, cornerRadius);
      // Top edge
      ctx.lineTo(backPanelLeft + cornerRadius, backPanelTop);
      ctx.arcTo(backPanelLeft, backPanelTop, backPanelLeft, backPanelTop + cornerRadius, cornerRadius);
      // Left edge down
      ctx.lineTo(backPanelLeft, bottomY - cornerRadius);
      ctx.arcTo(backPanelLeft, bottomY, backPanelLeft + cornerRadius, bottomY, cornerRadius);
    }

    ctx.closePath();
    
    ctx.restore();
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
