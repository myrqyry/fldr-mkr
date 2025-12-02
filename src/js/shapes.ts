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

// folder shape - Simplified implementation as requested
const folderShape: ShapeDefinition = {
  id: 'folder',
  name: '📂 Folder',
  category: 'basic',
  preview: '📂',
  drawFront: (ctx, w, h, settings) => {
    // Simplified: Just draw a rounded rectangle for the front part
    // We adjust the height to simulate the "front pocket" look if desired,
    // or just fill the area. Based on "simple roundRect", we will draw
    // a rounded rect that covers the bottom ~80% or similar, or just the whole area
    // if it's meant to be a simple icon.
    // However, usually a folder has a front and back.
    // Let's implement a simple rounded rect that respects the "frontPartOffsetY"
    // to keep some semblance of the "folder" look, but without complex curves.

    const currentCornerRadius = settings.cornerRadius || 8;
    const currentFrontOffsetY = settings.frontPartOffsetY || 20;

    // Draw the front panel
    ctx.beginPath();
    // The front panel starts lower than the top of the canvas
    const topY = Math.min(h - 10, Math.max(0, currentFrontOffsetY));
    const height = Math.max(1, h - topY);

    ctx.roundRect(0, topY, w, height, currentCornerRadius);
    ctx.closePath();
  },
  drawBack: (ctx, w, h, settings) => {
    // Simplified: Draw a rounded rectangle for the back/tab
    const currentCornerRadius = settings.cornerRadius || 8;

    ctx.beginPath();
    // Draw the full height backing
    ctx.roundRect(0, 0, w, h, currentCornerRadius);
    ctx.closePath();
  },
  controls: [
    { id: 'cornerRadius', name: 'Corner Radius', type: 'slider', min: 0, max: 40, default: 8 },
    {
      id: 'frontPartOffsetY',
      name: 'Front Offset Y',
      type: 'slider',
      min: 0,
      max: 100,
      default: 20,
    },
    // Retain other controls but they might not be used in the simple version
    // keeping them prevents errors if state expects them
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
