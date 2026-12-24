/** Reused from Overlay Kit's catalog/search/specimen mechanics.
 * Host services own catalog transport, font activation and persisted state.
 */
import type { FolderIconSettings } from '../../core/state/state-manager';

export interface FontFamily { family: string; category: string }
export interface FontPickerHost {
  listFamilies(): Promise<readonly FontFamily[]>;
  activateFamily(family: string): Promise<void>;
  onSelect(family: string): void;
  selectedFamily?: string;
}
const SAFE_FAMILY = /^[A-Za-z0-9][A-Za-z0-9 &'()+.,!_-]{0,99}$/;
export function normalizeGoogleFontFamily(input:unknown):string {
  return typeof input === 'string' && SAFE_FAMILY.test(input.trim()) ? input.trim() : '';
}
export function effectiveTextFont(settings:Pick<FolderIconSettings,'textOverlayFont'|'textOverlayGoogleFont'>):string {
  const google = normalizeGoogleFontFamily(settings.textOverlayGoogleFont);
  return google ? JSON.stringify(google) + ', ' + settings.textOverlayFont : settings.textOverlayFont;
}
export function searchFamilies(fonts:readonly FontFamily[], input:string,category:string,limit=35):FontFamily[] {
  const q=input.trim().toLowerCase();
  const matches=fonts.filter(font=>(!category||font.category===category)&&
    font.family.toLowerCase().includes(q));
  if(q)matches.sort((a,b)=>Number(!a.family.toLowerCase().startsWith(q))-
    Number(!b.family.toLowerCase().startsWith(q)));
  return matches.slice(0,Math.max(0,Math.min(100,limit)));
}

let catalogPromise:Promise<readonly FontFamily[]>|null=null;
/** The snapshot is browsable offline. Actual font files are fetched only for the selected family. */
export function listBundledGoogleFonts():Promise<readonly FontFamily[]> {
  if(!catalogPromise) catalogPromise=fetch(new URL('google-fonts.json', document.baseURI)).then(async response=>{
    if(!response.ok)throw Error('Font catalog unavailable (HTTP '+response.status+')');
    const raw:unknown=await response.json();
    if(!raw || typeof raw!=='object'||!('fonts' in raw)||!
      Array.isArray(raw.fonts)||raw.fonts.length<1000)
      throw Error('Font catalog invalid');
    return raw.fonts as FontFamily[];
  }).catch(error=>{catalogPromise=null;throw error});
  return catalogPromise;
}

export async function activateGoogleFont(family:string, doc:Document=document):Promise<void> {
  const safe=normalizeGoogleFontFamily(family);
  if(!family){doc.querySelector('link[data-fldr-google-font]')?.remove();return;}
  if(!safe)throw Error('Invalid font family');
  const href='https://fonts.googleapis.com/css2?'+new URLSearchParams({family:safe,display:'swap'});
  const old=doc.querySelector<HTMLLinkElement>('link[data-fldr-google-font]');
  if(old?.href===href && doc.fonts.check('16px '+JSON.stringify(safe))) return;
  const link=doc.createElement('link');
  link.rel='stylesheet';
  link.dataset.fldrGoogleFont='true';
  link.href=href;
  const loaded=new Promise<void>((resolve,reject)=>{
    link.onload=()=>resolve();
    link.onerror=()=>reject(Error('Google Font stylesheet unavailable'));
  });
  doc.head.append(link);
  try {
    await loaded;
    await doc.fonts.load('16px '+JSON.stringify(safe), 'Folder');
    if(!doc.fonts.check('16px '+JSON.stringify(safe),'Folder'))
      throw Error('Font not ready');
    old?.remove();
  } catch(error) {
    link.remove();
    throw error;
  }
}

/** Accessible, bounded and disposable picker. No app-specific routes or state coupling. */
export function createFontPicker(host:FontPickerHost) {
  const root=document.createElement('div');root.className='fldr-font-picker';
  const filters=document.createElement('div');filters.className='fldr-font-filters';
  const field=document.createElement('input');
  field.type='search';field.placeholder='Search Google Fonts…';field.autocomplete='off';
  field.setAttribute('aria-label','Search Google Fonts');field.setAttribute('role','combobox');
  field.setAttribute('aria-autocomplete','list');field.setAttribute('aria-expanded','false');
  const categories=document.createElement('select');categories.setAttribute('aria-label','Font category');
  for(const name of ['All categories','Sans Serif','Serif','Display','Handwriting','Monospace']){
    const option=document.createElement('option');option.value=name==='All categories'?'':name;
    option.textContent=name;categories.append(option);
  }
  filters.append(field,categories);
  const list=document.createElement('div');
  list.className='fldr-font-results';list.setAttribute('role','listbox');
  list.hidden=true;
  const id='fldr-font-results-'+Math.random().toString(36).slice(2);
  list.id=id;field.setAttribute('aria-controls',id);
  const status=document.createElement('div');status.className='fldr-font-status';status.setAttribute('role','status');
  const row=document.createElement('div');row.className='fldr-font-selection';
  const selected=document.createElement('span');
  const clear=document.createElement('button');
  clear.type='button';clear.textContent='Use system font';clear.setAttribute('aria-label','Use system font');
  row.append(selected,clear);
  const specimen=document.createElement('div');specimen.className='font-specimen';
  specimen.textContent='The quick brown fox 0123456789';
  root.append(filters,list,status,row,specimen);
  let data:readonly FontFamily[]|null=null;
  let current='';
  let request=0;
  let disposed=false;
  const close=()=>{list.hidden=true;field.setAttribute('aria-expanded','false')};
  const setValue=(value:string)=>{
    current=normalizeGoogleFontFamily(value);
    field.value=current;selected.textContent=current||'System font';
    clear.hidden=!current;
    specimen.style.fontFamily=current?JSON.stringify(current)+',sans-serif':'system-ui,sans-serif';
    close();
  };
  const choose=async(name:string)=>{
    const family=normalizeGoogleFontFamily(name);
    const token=++request;
    status.textContent=family?'Loading '+family+'…':'Using system font';
    try {
      await host.activateFamily(family);
      if(disposed||token!==request)return;
      setValue(family);host.onSelect(family);
      status.textContent=family?'Font ready':'Using system font';
    }catch(error){
      if(disposed||token!==request)return;
      status.textContent=error instanceof Error?error.message:'Font unavailable';
      field.value=current;
    }
  };
  const render=()=>{
    if(!data||disposed)return;
    list.replaceChildren();
    const matches=searchFamilies(data,field.value,categories.value);
    if(!matches.length){
      const empty=document.createElement('p');empty.textContent='No matching fonts';list.append(empty);
    } else for(const font of matches) {
      const button=document.createElement('button');button.type='button';button.className='fldr-font-result';
      button.setAttribute('role','option');button.setAttribute('aria-selected',String(font.family===current));
      const name=document.createElement('span');name.textContent=font.family;
      const category=document.createElement('small');category.textContent=font.category;
      button.append(name,category);
      button.addEventListener('click',()=>void choose(font.family));
      list.append(button);
    }
    list.hidden=false;field.setAttribute('aria-expanded','true');
    status.textContent=matches.length+' results · '+data.length.toLocaleString()+' fonts';
  };
  const open=async()=>{
    if(!data){
      status.textContent='Loading font catalog…';
      try{data=await host.listFamilies();}
      catch(error){if(!disposed)status.textContent=error instanceof Error?error.message:'Catalog unavailable';return;}
    }
    render();
  };
  field.addEventListener('focus',()=>void open());
  field.addEventListener('input',()=>void open());
  categories.addEventListener('change',()=>void open());
  field.addEventListener('keydown',event=>{
    if(event.key==='Escape'){close();field.value=current;return;}
    if(event.key==='ArrowDown'&&!list.hidden){event.preventDefault();list.querySelector<HTMLButtonElement>('button')?.focus();}
    if(event.key==='Enter'&&data){
      event.preventDefault();
      const exact=data.find(f=>f.family.toLowerCase()===field.value.trim().toLowerCase());
      if(exact)void choose(exact.family);
      else list.querySelector<HTMLButtonElement>('button')?.click();
    }
  });
  list.addEventListener('keydown',event=>{
    if(!(event.target instanceof HTMLButtonElement))return;
    const buttons=Array.from(list.querySelectorAll<HTMLButtonElement>('button'));
    const index=buttons.indexOf(event.target);
    if(event.key==='Escape'){close();field.focus();}
    if(event.key==='ArrowUp'){event.preventDefault();if(index===0)field.focus();else buttons[index-1]?.focus();}
    if(event.key==='ArrowDown'){event.preventDefault();buttons[Math.min(index+1,buttons.length-1)]?.focus();}
  });
  clear.addEventListener('click',()=>void choose(''));
  const onDocumentPointer=(event:PointerEvent)=>{
    if(!root.contains(event.target as Node))close();
  };
  document.addEventListener('pointerdown',onDocumentPointer);
  setValue(host.selectedFamily||'');
  return {element:root,input:field,setValue,
    dispose(){disposed=true;request++;document.removeEventListener('pointerdown',onDocumentPointer);root.remove();}};
}

/** Export a complete font face as embedded WOFF2/TTF data. Fail closed on external failures. */
export async function embedGoogleFontCss(
  family:string, text:string, fetcher:typeof fetch=fetch,
):Promise<string> {
  const safe=normalizeGoogleFontFamily(family);
  if(!safe)throw Error('Invalid font family for export');
  const url='https://fonts.googleapis.com/css2?'+
    new URLSearchParams({family:safe,display:'swap',text:text.slice(0,2048)});
  const cssResponse=await fetcher(url);
  if(!cssResponse.ok)throw Error('Font CSS download failed (HTTP '+cssResponse.status+')');
  let css=await cssResponse.text();
  if(css.length>180000)throw Error('Font stylesheet too large');
  const fontUrls=[...css.matchAll(/url\(\s*['"]?(https:\/\/fonts\.gstatic\.com\/[^'")\s]+)['"]?\s*\)/g)]
    .map(match=>match[1]!);
  if(!css.includes('@font-face') || !fontUrls.length)throw Error('Google Font CSS did not provide downloadable font data');
  const distinct=[...new Set(fontUrls)];
  for(const fontUrl of distinct){
    const response=await fetcher(fontUrl);
    if(!response.ok)throw Error('Font file download failed (HTTP '+response.status+')');
    const bytes=new Uint8Array(await response.arrayBuffer());
    if(bytes.length===0 || bytes.length>4_000_000)throw Error('Unexpected font file size');
    const contentType=response.headers.get('content-type')||'';
    const mimetype=/woff2/.test(contentType)||fontUrl.includes('.woff2')?'font/woff2'
      :/woff/.test(contentType)||fontUrl.includes('.woff')?'font/woff'
      :'font/ttf';
    let binary='';
    for(let i=0;i<bytes.length;i+=8192)binary+=String.fromCharCode(...bytes.subarray(i,i+8192));
    css=css.split(fontUrl).join('data:'+mimetype+';base64,'+btoa(binary));
  }
  if(css.includes('https://fonts.gstatic.com/')||css.includes(']]>'))
    throw Error('Font embedding incomplete');
  return css;
}
