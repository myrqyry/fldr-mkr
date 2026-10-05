import { describe, expect, it } from 'vitest';
import { defaultSettings } from '../../core/state/state-manager';
import { shapeRegistry } from './shapes';

type PathCommand =
  | ['beginPath']
  | ['moveTo', number, number]
  | ['lineTo', number, number]
  | ['quadraticCurveTo', number, number, number, number]
  | ['closePath'];

function createPathRecorder() {
  const commands: PathCommand[] = [];

  const ctx = {
    beginPath: () => commands.push(['beginPath']),
    moveTo: (x: number, y: number) => commands.push(['moveTo', x, y]),
    lineTo: (x: number, y: number) => commands.push(['lineTo', x, y]),
    quadraticCurveTo: (cpx: number, cpy: number, x: number, y: number) =>
      commands.push(['quadraticCurveTo', cpx, cpy, x, y]),
    closePath: () => commands.push(['closePath']),
    save: () => {
      throw new Error('Canonical folder geometry must not depend on context save/restore transforms.');
    },
    restore: () => {
      throw new Error('Canonical folder geometry must not depend on context save/restore transforms.');
    },
    transform: () => {
      throw new Error('Folder taper must be geometric width convergence, not a canvas shear transform.');
    },
    roundRect: () => {
      throw new Error('Canonical folder geometry must remain the explicit polygon path from 8d8fbcd9.');
    },
    arcTo: () => {
      throw new Error('Canonical folder geometry uses quadratic corners, not arcTo reconstruction.');
    },
  } as unknown as CanvasRenderingContext2D;

  return { ctx, commands };
}

const canonicalSettings = {
  ...defaultSettings,
  borderWidth: 6,
  cornerRadius: 15,
  frontPartOffsetY: 40,
  dynamicTabWidth: 160,
  dynamicTabOffset: 30,
  taperAmount: 10,
};

describe('canonical folder geometry', () => {
  const folder = shapeRegistry.get('folder');

  it('keeps the deployed 8d8fbcd9 front-panel path exactly', () => {
    expect(folder).toBeDefined();

    const { ctx, commands } = createPathRecorder();
    folder!.drawFront(ctx, 500, 400, canonicalSettings);

    expect(commands).toEqual([
      ['beginPath'],
      ['moveTo', 28, 397],
      ['lineTo', 472, 397],
      ['quadraticCurveTo', 487, 397, 487, 382],
      ['lineTo', 497, 58],
      ['quadraticCurveTo', 497, 43, 482, 43],
      ['lineTo', 18, 43],
      ['quadraticCurveTo', 3, 43, 3, 58],
      ['lineTo', 13, 382],
      ['quadraticCurveTo', 13, 397, 28, 397],
      ['closePath'],
    ]);
  });

  it('keeps the tab integrated into the full-height rear-panel path', () => {
    expect(folder?.drawBack).toBeDefined();

    const { ctx, commands } = createPathRecorder();
    folder!.drawBack!(ctx, 500, 400, canonicalSettings);

    expect(commands).toEqual([
      ['beginPath'],
      ['moveTo', 33, 397],
      ['lineTo', 467, 397],
      ['quadraticCurveTo', 482, 397, 482, 382],
      ['lineTo', 492, 60],
      ['quadraticCurveTo', 492, 45, 477, 45],
      ['lineTo', 193, 45],
      ['lineTo', 193, 18],
      ['quadraticCurveTo', 193, 3, 178, 3],
      ['lineTo', 48, 3],
      ['quadraticCurveTo', 33, 3, 33, 18],
      ['lineTo', 33, 45],
      ['lineTo', 23, 45],
      ['quadraticCurveTo', 8, 45, 8, 60],
      ['lineTo', 18, 382],
      ['quadraticCurveTo', 18, 397, 33, 397],
      ['closePath'],
    ]);
  });

  it('narrows the bottom edges without moving the top edges', () => {
    expect(folder).toBeDefined();

    const zero = createPathRecorder();
    folder!.drawFront(zero.ctx, 500, 400, { ...canonicalSettings, taperAmount: 0 });

    const tapered = createPathRecorder();
    folder!.drawFront(tapered.ctx, 500, 400, { ...canonicalSettings, taperAmount: 40 });

    expect(zero.commands[1]).toEqual(['moveTo', 18, 397]);
    expect(tapered.commands[1]).toEqual(['moveTo', 58, 397]);

    expect(zero.commands[4]).toEqual(['lineTo', 497, 58]);
    expect(tapered.commands[4]).toEqual(['lineTo', 497, 58]);
    expect(zero.commands[6]).toEqual(['lineTo', 18, 43]);
    expect(tapered.commands[6]).toEqual(['lineTo', 18, 43]);
  });
});
