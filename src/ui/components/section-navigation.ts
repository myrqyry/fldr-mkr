/** Compact intra-category navigation for the established docked settings workspace.
 * Targets use structural selectors so pending HTML section-ID edits are optional,
 * and the component does not mutate or persist the editor's configuration.
 */
type Section = { title:string; selector:string };
type Category = { content:string; sections:readonly Section[] };
const categories:readonly Category[]=[
  {content:'.settings-shape-content',sections:[
    {title:'Geometry',selector:':scope > .control-grid'},
    {title:'Shape library',selector:':scope > .control-grid > .panel-section'},
  ]},
  {content:'.settings-colors-content',sections:[
    {title:'Front gradient',selector:':scope > .panel-section:nth-child(1)'},
    {title:'Back gradient',selector:':scope > .panel-section:nth-child(2)'},
    {title:'Border gradient',selector:':scope > .panel-section:nth-child(3)'},
    {title:'Generate',selector:':scope > .panel-section:nth-child(4)'},
    {title:'Harmony',selector:':scope > .panel-section:nth-child(5)'},
  ]},
  {content:'.settings-image-content',sections:[
    {title:'Transform',selector:':scope > .advanced-control:nth-child(1)'},
    {title:'Visual effects',selector:':scope > .advanced-control:nth-child(2)'},
  ]},
  {content:'.settings-effects-content',sections:[
    {title:'Pre-effects',selector:':scope > .panel-section:nth-child(1)'},
    {title:'Post-effects',selector:':scope > .panel-section:nth-child(2)'},
  ]},
  {content:'.settings-overlays-content',sections:[
    {title:'Text overlay',selector:':scope > .panel-section:nth-child(1)'},
    {title:'Badge overlay',selector:':scope > .panel-section:nth-child(2)'},
  ]},
  {content:'.settings-advanced-content',sections:[
    {title:'Theme',selector:':scope > .panel-section:nth-child(1)'},
    {title:'Debug console',selector:':scope > .panel-section:nth-child(2)'},
  ]},
];
/** Avoid auto-generated labels accidentally reading entire hidden control panels. */
export function settingsCategoryLabel(button: HTMLElement): string {
  const heading=button.querySelector<HTMLElement>(':scope > span:not(.expressive-back)');
  if(!heading)return '';
  const text=heading.cloneNode(true) as HTMLElement;
  text.querySelectorAll('[aria-hidden="true"], .section-icon').forEach(node=>node.remove());
  return (text.textContent||'').replace(/\s+/g,' ').trim();
}

/** Returns cleanup for event listeners, queued frames, and inserted navigation. */
export function initSettingsSectionNavigation(root:HTMLElement):()=>void {
  const disposers:(()=>void)[]=[];
  for(const category of categories) {
    const content=root.querySelector<HTMLElement>(category.content);
    if(!content || content.querySelector('.settings-section-nav')) continue;
    const targets=category.sections.map(entry=>({
      title:entry.title,
      element:content.querySelector<HTMLElement>(entry.selector),
    })).filter((entry):entry is {title:string;element:HTMLElement}=>!!entry.element);
    if(targets.length<2)continue;
    const toolbar=document.createElement('nav');
    toolbar.className='settings-section-nav';
    toolbar.setAttribute('aria-label','Settings sections');
    const label=document.createElement('label');
    label.className='settings-section-label';
    const input=document.createElement('select');
    input.className='settings-section-jump';
    const id='settings-section-jump-'+
      Array.from(root.querySelectorAll('.collapsible-content')).indexOf(content);
    input.id=id;
    label.htmlFor=id;
    label.textContent='Jump to';
    input.setAttribute('aria-label','Jump to settings section');
    targets.forEach(({title},index)=>{
      const option=document.createElement('option');
      option.value=String(index);
      option.textContent=title;
      input.append(option);
    });
    const readout=document.createElement('span');
    readout.className='settings-section-count';
    readout.setAttribute('aria-live','off');
    const setCurrent=(index:number)=>{
      input.value=String(index);
      readout.textContent=`${index+1} / ${targets.length}`;
    };
    toolbar.append(label,input,readout);
    content.prepend(toolbar);
    setCurrent(0);

    const onChange=()=>{
      const index=Number(input.value);
      const target=targets[index]?.element;
      if(!target)return;
      const view=content.getBoundingClientRect();
      const item=target.getBoundingClientRect();
      const toolbarBottom=toolbar.getBoundingClientRect().bottom;
      const spacing=Math.max(4,toolbarBottom-view.top+8);
      content.scrollTop=Math.max(0,content.scrollTop+item.top-view.top-spacing);
      setCurrent(index);
    };
    let frame=0;
    const syncPosition=()=>{
      frame=0;
      const toolbarBottom=toolbar.getBoundingClientRect().bottom;
      const atEnd=content.scrollHeight>content.clientHeight &&
        content.scrollTop+content.clientHeight>=content.scrollHeight-4;
      let current=0;
      targets.forEach(({element},index)=>{
        if(element.getBoundingClientRect().top<=toolbarBottom+18)current=index;
      });
      if(atEnd)current=targets.length-1;
      setCurrent(current);
    };
    const onScroll=()=>{
      if(!frame)frame=requestAnimationFrame(syncPosition);
    };
    input.addEventListener('change',onChange);
    content.addEventListener('scroll',onScroll,{passive:true});
    disposers.push(()=>{
      input.removeEventListener('change',onChange);
      content.removeEventListener('scroll',onScroll);
      if(frame)cancelAnimationFrame(frame);
      toolbar.remove();
    });
  }
  return ()=>disposers.forEach(dispose=>dispose());
}
