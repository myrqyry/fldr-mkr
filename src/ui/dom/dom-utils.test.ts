import { beforeEach, describe, expect, it, vi } from 'vitest';

vi.mock('../../core/canvas/drawing', () => ({
  drawIcon: vi.fn(),
  debouncedDrawIcon: vi.fn(),
}));

import { stateManager } from '../../core/state/state-manager';

async function setupGrids(): Promise<void> {
  document.body.innerHTML = `
    <div id="preEffectsGrid"></div>
    <div id="postEffectsGrid"></div>
  `;
  // Fresh module registry so dom-elements re-queries the DOM.
  vi.resetModules();
}

describe('populateEffectGrids', () => {
  beforeEach(() => {
    document.body.innerHTML = '';
  });

  it('wires pre-effect clicks to activePreEffect and post-effect clicks to activePostEffect', async () => {
    await setupGrids();
    const { populateEffectGrids } = await import('./dom-utils');
    const { stateManager } = await import('../../core/state/state-manager');

    populateEffectGrids();

    const pre = document.getElementById('preEffectsGrid')!;
    const post = document.getElementById('postEffectsGrid')!;

    const preItem = pre.querySelector('.effect-item') as HTMLElement | null;
    expect(preItem).not.toBeNull();
    preItem!.click();
    expect(stateManager.getState().settings.activePreEffect).toBe(preItem!.dataset.effectId);

    const postItem = post.querySelector('.effect-item') as HTMLElement | null;
    expect(postItem).not.toBeNull();
    postItem!.click();
    expect(stateManager.getState().settings.activePostEffect).toBe(postItem!.dataset.effectId);
  });
});