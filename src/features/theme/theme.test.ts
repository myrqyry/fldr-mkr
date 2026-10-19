import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

beforeEach(()=>{localStorage.clear();vi.resetModules();document.body.replaceChildren();document.body.removeAttribute('data-theme');});
afterEach(()=>{vi.restoreAllMocks();});

describe('Remembered FLDR presentation',()=>{
  it('restores the Workbench layout instead of coercing it to Expressive',async()=>{
    document.body.innerHTML='<select id="themeSelector"><option value="expressive">Expressive</option><option value="workbench">Workbench</option></select>';
    localStorage.setItem('folder-icon-generator-theme','workbench');
    const {initTheme}=await import('./theme');
    initTheme();
    expect(document.body.dataset.theme).toBe('workbench');
    expect((document.querySelector('#themeSelector') as HTMLSelectElement).value).toBe('workbench');
    expect(localStorage.getItem('folder-icon-generator-theme')).toBe('workbench');
  });

  it('stores the selected presentation and restores it across a fresh initializer',async()=>{
    document.body.innerHTML='<select id="themeSelector"><option value="expressive">Expressive</option><option value="workbench">Workbench</option></select>';
    const {initTheme}=await import('./theme');
    initTheme();
    const select=document.querySelector<HTMLSelectElement>('#themeSelector')!;
    select.value='workbench';
    select.dispatchEvent(new Event('change',{bubbles:true}));
    expect(document.body.dataset.theme).toBe('workbench');
    document.body.dataset.theme='expressive';
    vi.resetModules();
    (await import('./theme')).initTheme();
    expect(document.body.dataset.theme).toBe('workbench');
  });

  it('keeps other existing named palette preferences as before',async()=>{
    document.body.innerHTML='<select id="themeSelector"><option value="expressive">Expressive</option><option value="catppuccin-mocha">Mocha</option></select>';
    localStorage.setItem('folder-icon-generator-theme','catppuccin-mocha');
    (await import('./theme')).initTheme();
    expect(document.body.dataset.theme).toBe('catppuccin-mocha');
  });
});
