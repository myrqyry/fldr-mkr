import { afterEach, describe, expect, it, vi } from 'vitest';
import { initSettingsSectionNavigation, settingsCategoryLabel } from './section-navigation';

const sections = (category:string, inner:string) => {
  const wrapper=document.createElement('div');
  wrapper.className='settings-scrollable-content expressive-focused';
  wrapper.innerHTML=`<div class="collapsible-content settings-${category}-content expanded" aria-hidden="false">${inner}</div>`;
  document.body.append(wrapper);
  return { wrapper, content: wrapper.querySelector<HTMLElement>('.collapsible-content')! };
};

afterEach(()=>{
  document.body.replaceChildren();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

describe('Focused settings section navigation',()=>{
  it('builds a five-destination index from existing Colors DOM without requiring new IDs',()=>{
    const {wrapper,content}=sections('colors',
      ['Front Panel Gradient','Back Panel Gradient','Border Gradient','Color Generation','Harmony Tools']
        .map(label=>`<div class="panel-section"><div class="panel-header">${label}</div></div>`).join(''));
    const dispose=initSettingsSectionNavigation(wrapper);
    const select=content.querySelector<HTMLSelectElement>('.settings-section-jump')!;
    expect(select).not.toBeNull();
    expect([...select.options].map(opt=>opt.textContent)).toEqual([
      'Front gradient','Back gradient','Border gradient','Generate','Harmony',
    ]);
    expect(content.querySelectorAll('.panel-section[id]')).toHaveLength(0);
    expect(content.querySelector('.settings-section-count')?.textContent).toBe('1 / 5');
    dispose();
    expect(content.querySelector('.settings-section-nav')).toBeNull();
  });

  it('jumps inside the current panel, not the page, and syncs the position readout',()=>{
    const {wrapper,content}=sections('overlays',
      '<div class="panel-section" id="textOverlaySection">Text</div>'+
      '<div class="panel-section" id="badgeOverlaySection">Badge</div>');
    Object.defineProperties(content,{scrollHeight:{configurable:true,value:1200},
      clientHeight:{configurable:true,value:300}});
    const nav=initSettingsSectionNavigation(wrapper);
    const select=content.querySelector<HTMLSelectElement>('.settings-section-jump')!;
    const target=content.querySelector<HTMLElement>('#badgeOverlaySection')!;
    Object.defineProperty(content,'getBoundingClientRect',{value:()=>({top:150,bottom:600})});
    Object.defineProperty(target,'getBoundingClientRect',{value:()=>({top:770,bottom:900})});
    Object.defineProperty(content.querySelector('.settings-section-nav')!,
      'getBoundingClientRect',{value:()=>({top:150,bottom:193})});
    const pageScroll=vi.spyOn(window,'scrollTo');
    select.value='1';
    select.dispatchEvent(new Event('change',{bubbles:true}));
    expect(content.scrollTop).toBeGreaterThan(500);
    expect(pageScroll).not.toHaveBeenCalled();
    expect(content.querySelector('.settings-section-count')?.textContent).toBe('2 / 2');
    nav();
  });

  it('tracks the visible section while the user scrolls manually',()=>{
    const {wrapper,content}=sections('overlays',
      '<div class="panel-section">Text</div><div class="panel-section">Badge</div>');
    const dispose=initSettingsSectionNavigation(wrapper);
    const [first,second]=content.querySelectorAll<HTMLElement>('.panel-section');
    const toolbar=content.querySelector<HTMLElement>('.settings-section-nav')!;
    Object.defineProperty(toolbar,'getBoundingClientRect',{value:()=>({bottom:193})});
    Object.defineProperty(first,'getBoundingClientRect',{value:()=>({top:-200})});
    Object.defineProperty(second,'getBoundingClientRect',{value:()=>({top:200})});
    let queued:FrameRequestCallback|null=null;
    vi.stubGlobal('requestAnimationFrame',(callback:FrameRequestCallback)=>{
      queued=callback; return 1;
    });
    content.dispatchEvent(new Event('scroll'));
    expect(queued).not.toBeNull();
    (queued as FrameRequestCallback|null)?.(0);
    expect(content.querySelector('.settings-section-count')?.textContent).toBe('2 / 2');
    expect(content.querySelector<HTMLSelectElement>('.settings-section-jump')?.value).toBe('1');
    dispose();
  });

  it('exposes only the category tile title as its accessible name',()=>{
    const button=document.createElement('button');
    button.className='collapsible settings-colors';
    button.innerHTML='<span><span class="section-icon" aria-hidden="true">🎨</span> Colors</span>';
    expect(settingsCategoryLabel(button)).toBe('Colors');
    button.append(document.createElement('div'));
    button.lastElementChild!.textContent='A thousand unrelated controls';
    expect(settingsCategoryLabel(button)).toBe('Colors');
  });

  it('indexes Shape geometry and Shapes even if saved HTML IDs are absent',()=>{
    const {wrapper,content}=sections('shape',
      '<div class="control-grid"><div class="advanced-control">Geometry controls</div>'+
      '<div class="panel-section"><div class="panel-header">Shapes</div></div></div>');
    const dispose=initSettingsSectionNavigation(wrapper);
    const options=[...content.querySelectorAll<HTMLSelectElement>('.settings-section-jump option')];
    expect(options.map(el=>el.textContent)).toEqual(['Geometry','Shape library']);
    dispose();
  });

  it('leaves single-section Presets and Shadow panels alone, and does not duplicate tools',()=>{
    const wrapper=document.createElement('div');
    wrapper.innerHTML='<div class="collapsible-content settings-presets-content"><div>Presets</div></div>'+
      '<div class="collapsible-content settings-shadow-content"><div>Shadow</div></div>'+
      '<div class="collapsible-content settings-image-content">'+
        '<div class="advanced-control">Transform</div><div class="advanced-control">Effects</div></div>';
    document.body.append(wrapper);
    const dispose=initSettingsSectionNavigation(wrapper);
    expect(wrapper.querySelectorAll('.settings-section-nav')).toHaveLength(1);
    expect(wrapper.querySelectorAll('.settings-section-jump option')).toHaveLength(2);
    dispose();
    expect(wrapper.querySelectorAll('.settings-section-nav')).toHaveLength(0);
  });
});
