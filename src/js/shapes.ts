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
  preview: string;

  drawFront: (ctx: CanvasRenderingContext2D, width: number, height: number, settings: any) => void;
  drawBack?: (ctx: CanvasRenderingContext2D, width: number, height: number, settings: any) => void;

  controls: ShapeControl[];
  defaultSettings: Record<string, any>;

  supportsBorder: boolean;
  supportsTab: boolean;
  supportsGradients: boolean;
}

export const shapeRegistry = new Map<string, ShapeDefinition>();

// Folder shape - PROPERLY FIXED with continuous tab path
const folderShape: ShapeDefinition = {
  id: 'folder',
  name: '📂 Folder',
  category: 'basic',
  preview: '📂',
  drawFront: (ctx, w, h, settings) => {
    const cornerRadius = settings.cornerRadius || 15;
    const frontOffsetY = settings.frontPartOffsetY || 40;
    const taperAmount = settings.taperAmount || 0;

    const topY = Math.max(0, frontOffsetY);
    const bottomY = h;
    
    ctx.save();
    const taperFactor = taperAmount / 100;
    ctx.transform(1, 0, taperFactor, 1, -w * taperFactor / 2, 0);
    
    const frontTop = Math.max(TAB_HEIGHT + 5, frontOffsetY);
    const frontHeight = h - frontTop;
    
    ctx.beginPath();
    ctx.roundRect(0, frontTop, w, frontHeight, cornerRadius);
    
    ctx.restore();
  },
  drawBack: (ctx, w, h, settings) => {
    const cornerRadius = settings.cornerRadius || 15;
    const frontOffsetY = settings.frontPartOffsetY || 40;
    const tabWidth = settings.dynamicTabWidth || 160;
    const tabOffset = settings.dynamicTabOffset || 30;
    const taperAmount = settings.taperAmount || 0;
    const inset = BACK_PANEL_INSET;
    
    ctx.save();
    const taperFactor = taperAmount / 100;
    ctx.transform(1, 0, taperFactor, 1, -w * taperFactor / 2, 0);
    
    const backPanelHeight = Math.max(TAB_HEIGHT + 5, frontOffsetY);
    const backPanelWidth = w - inset * 2;
    const backPanelLeft = inset;
    
    const tabLeft = Math.max(backPanelLeft, Math.min(tabOffset, w - tabWidth - inset));
    const tabRight = Math.min(tabLeft + tabWidth, w - inset);
    const actualTabWidth = tabRight - tabLeft;
    
    if (actualTabWidth > 20) {
      // Draw ONE CONTINUOUS PATH: Tab + Back Panel
      ctx.beginPath();
      
      // Start at tab top-left corner
      ctx.moveTo(tabLeft + cornerRadius, 0);
      
      // Tab top edge
      ctx.lineTo(tabRight - cornerRadius, 0);
      ctx.arcTo(tabRight, 0, tabRight, cornerRadius, cornerRadius);
      
      // Tab right edge
      ctx.lineTo(tabRight, TAB_HEIGHT - cornerRadius);
      ctx.arcTo(tabRight, TAB_HEIGHT, tabRight - cornerRadius, TAB_HEIGHT, cornerRadius);
      
      // Connection from tab to back panel right edge
      ctx.lineTo(backPanelLeft + backPanelWidth - cornerRadius, TAB_HEIGHT);
      ctx.arcTo(
        backPanelLeft + backPanelWidth,
        TAB_HEIGHT,
        backPanelLeft + backPanelWidth,
        TAB_HEIGHT + cornerRadius,
        cornerRadius
      );
      
      // Back panel right edge
      ctx.lineTo(backPanelLeft + backPanelWidth, backPanelHeight - cornerRadius);
      ctx.arcTo(
        backPanelLeft + backPanelWidth,
        backPanelHeight,
        backPanelLeft + backPanelWidth - cornerRadius,
        backPanelHeight,
        cornerRadius
      );
      
      // Back panel bottom edge
      ctx.lineTo(backPanelLeft + cornerRadius, backPanelHeight);
      ctx.arcTo(
        backPanelLeft,
        backPanelHeight,
        backPanelLeft,
        backPanelHeight - cornerRadius,
        cornerRadius
      );
      
      // Back panel left edge
      ctx.lineTo(backPanelLeft, TAB_HEIGHT + cornerRadius);
      ctx.arcTo(
        backPanelLeft,
        TAB_HEIGHT,
        backPanelLeft + cornerRadius,
        TAB_HEIGHT,
        cornerRadius
      );
      
      // Connection from back panel to tab left edge
      ctx.lineTo(tabLeft + cornerRadius, TAB_HEIGHT);
      ctx.arcTo(tabLeft, TAB_HEIGHT, tabLeft, TAB_HEIGHT - cornerRadius, cornerRadius);
      
      // Tab left edge
      ctx.lineTo(tabLeft, cornerRadius);
      ctx.arcTo(tabLeft, 0, tabLeft + cornerRadius, 0, cornerRadius);
      
      ctx.closePath();
    } else {
      // Fallback: Simple back panel without tab
      ctx.beginPath();
      ctx.roundRect(backPanelLeft, 0, backPanelWidth, backPanelHeight, cornerRadius);
    }

    ctx.closePath();
    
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
    { id: 'frontPartOffsetY', name: 'Front Offset Y', type: 'slider', min: 30, max: 100, default: 45 },
    { id: 'dynamicTabWidth', name: 'Tab Width', type: 'slider', min: 60, max: 200, default: 160 },
    { id: 'dynamicTabOffset', name: 'Tab Offset X', type: 'slider', min: 0, max: 150, default: 30 },
    { id: 'taperAmount', name: 'Taper', type: 'slider', min: 0, max: 50, default: 10 },
  ],
  defaultSettings: {
    cornerRadius: 15,
    frontPartOffsetY: 45,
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
