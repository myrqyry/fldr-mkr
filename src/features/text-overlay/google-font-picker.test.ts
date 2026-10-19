import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { defaultSettings } from '../../core/state/state-manager';
import { exportToSvg, exportToSvgWithFonts } from '../export/svg-export';
import { createFontPicker, effectiveTextFont, normalizeGoogleFontFamily, embedGoogleFontCss } from './google-font-picker';

const settings = {...defaultSettings,textOverlayEnabled:true,textOverlayContent:'Hello & <world>',
  textOverlayGoogleFont:'Space Grotesk'};

describe('fldr-mkr portable Google Font picker',()=>{
  afterEach(()=>{vi.unstubAllGlobals();document.body.replaceChildren();});
  it('validates names and keeps existing system fallback in Canvas typography',()=>{
    expect(normalizeGoogleFontFamily(' Space Grotesk ')).toBe('Space Grotesk');
    expect(normalizeGoogleFontFamily('x);color:red;')).toBe('');
    expect(effectiveTextFont({...settings,textOverlayGoogleFont:''})).toBe(settings.textOverlayFont);
    expect(effectiveTextFont(settings)).toContain('"Space Grotesk"');
    expect(effectiveTextFont(settings)).toContain(settings.textOverlayFont);
  });
  it('selects a real catalog family with searchable and keyboard-accessible controls', async()=>{
    const catalog={fonts:[{family:'Space Grotesk',category:'Sans Serif'},
      {family:'Dancing Script',category:'Handwriting'}]};
    const fetchFont=vi.fn(async()=>catalog.fonts);
    const activate=vi.fn(async()=>{});
    const change=vi.fn();
    const picker=createFontPicker({listFamilies:fetchFont,activateFamily:activate,onSelect:change});
    document.body.append(picker.element);
    const field=picker.input;
    field.focus();
    await vi.waitFor(()=>expect(picker.element.querySelectorAll('[role=option]')).toHaveLength(2));
    field.value='Dancing';
    field.dispatchEvent(new Event('input',{bubbles:true}));
    const options=picker.element.querySelectorAll<HTMLButtonElement>('[role=option]');
    expect(options).toHaveLength(1);
    options[0]!.click();
    await vi.waitFor(()=>expect(change).toHaveBeenCalledWith('Dancing Script'));
    expect(picker.element.querySelector('.font-specimen')?.getAttribute('style')).toContain('Dancing Script');
    picker.setValue('Space Grotesk');
    expect(field.value).toBe('Space Grotesk');
    picker.dispose();
    expect(picker.element.isConnected).toBe(false);
  });
  it('does not persist an unavailable font or claim it loaded',async()=>{
    const change=vi.fn();
    const picker=createFontPicker({
      listFamilies:async()=>[{family:'Space Grotesk',category:'Sans Serif'}],
      activateFamily:async()=>{throw Error('Font unavailable');},
      onSelect:change,
    });
    document.body.append(picker.element);
    picker.input.dispatchEvent(new Event('focus'));
    await vi.waitFor(()=>expect(picker.element.querySelector('[role=option]')).not.toBeNull());
    picker.element.querySelector<HTMLButtonElement>('[role=option]')!.click();
    await vi.waitFor(()=>expect(picker.element.querySelector('[role=status]')?.textContent).toContain('Font unavailable'));
    expect(change).not.toHaveBeenCalled();
    picker.dispose();
  });
});

describe('SVG font export contract',()=>{
  it('escapes text and font attributes in the regular vector export',()=>{
    const svg=exportToSvg({...settings,textOverlayGoogleFont:''});
    expect(svg).toContain('Hello &amp; &lt;world&gt;');
  });
  it('inlines the real downloaded font data and font face in exported SVG',async()=>{
    const css="@font-face { font-family: 'Space Grotesk'; src: url(https://fonts.gstatic.com/s/spacegrotesk/sample.woff2) format('woff2'); }";
    const binary=new Uint8Array([0x77,0x4f,0x46,0x32,9,4]);
    const fetcher=vi.fn(async(input:RequestInfo|URL)=>{
      const url=String(input);
      if(url.startsWith('https://fonts.googleapis.com/'))return new Response(css,{status:200});
      if(url.startsWith('https://fonts.gstatic.com/'))return new Response(binary,{status:200,headers:{'content-type':'font/woff2'}});
      throw Error('Untrusted host');
    });
    const result=await embedGoogleFontCss('Space Grotesk','Hello & <world>',fetcher);
    expect(result).toContain('data:font/woff2;base64,d09GMgkE');
    expect(result).not.toContain('https://fonts.gstatic.com/');
    const svg=await exportToSvgWithFonts(settings,fetcher);
    expect(svg).toContain('<style>');
    expect(svg).toContain('data:font/woff2;base64,');
    expect(svg).toContain('font-family="&quot;Space Grotesk&quot;');
    expect(svg).toContain('Hello &amp; &lt;world&gt;');
  });
  it('refuses a silent font substitution when export cannot embed the font',async()=>{
    const fetcher=vi.fn(async()=>{throw Error('Network unavailable')});
    await expect(exportToSvgWithFonts(settings,fetcher)).rejects.toThrow(/Network unavailable/);
    await expect(embedGoogleFontCss('Space Grotesk','Hello',async()=>new Response('bad CSS'))).rejects.toThrow();
  });
});
