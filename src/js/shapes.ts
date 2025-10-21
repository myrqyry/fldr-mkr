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
  drawFront: (ctx: CanvasRenderingContext2D, width: number, height: number, settings: Record<string, any>) => void;
  drawBack?: (ctx: CanvasRenderingContext2D, width: number, height: number, settings: Record<string, any>) => void;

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
    const frontHeight = h - settings.frontPartOffsetY;
    const cornerRadius = Math.min(settings.cornerRadius, w / 4, frontHeight / 4);
    const tabWidth = Math.min(settings.dynamicTabWidth, w * 0.8);
    const tabOffset = Math.min(settings.dynamicTabOffset, w - tabWidth);
    ctx.beginPath();
    // Main body of the folder (rounded rectangle)
    ctx.roundRect(0, settings.frontPartOffsetY, w, frontHeight, cornerRadius);
    // Tab on the front part
    const tabX = tabOffset;
    const tabY = settings.frontPartOffsetY - TAB_HEIGHT;
    const tabCornerRadius = Math.min(cornerRadius / 2, TAB_HEIGHT / 2);
    // Only draw tab if it fits within bounds
    if (tabY >= 0 && tabX + tabWidth <= w) {
      ctx.roundRect(tabX, tabY, tabWidth, TAB_HEIGHT + cornerRadius, [
        tabCornerRadius,
        tabCornerRadius,
        0,
        0,
      ]);
    }
  },
  drawBack: (ctx, w, h, settings) => {
    const backWidth = w - BACK_PANEL_INSET;
    const backHeight = h - BACK_PANEL_INSET;
    const cornerRadius = Math.min(settings.cornerRadius, backWidth / 4, backHeight / 4);
    ctx.beginPath();
    ctx.roundRect(BACK_PANEL_INSET, BACK_PANEL_INSET, backWidth, backHeight, cornerRadius);
  },
  controls: [
    { id: 'cornerRadius', name: 'Corner Radius', type: 'slider', min: 0, max: 40, default: 8 },
    {
      id: 'frontPartOffsetY',
      name: 'Front Offset Y',
      type: 'slider',
      min: 0,
      max: 50,
      default: 20,
    },
    { id: 'dynamicTabWidth', name: 'Tab Width', type: 'slider', min: 20, max: 200, default: 80 },
    { id: 'dynamicTabOffset', name: 'Tab Offset X', type: 'slider', min: 0, max: 150, default: 20 },
  ],
  defaultSettings: {
    cornerRadius: 8,
    frontPartOffsetY: 20,
    dynamicTabWidth: 80,
    dynamicTabOffset: 20,
  },
  supportsBorder: true,
  supportsTab: true,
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