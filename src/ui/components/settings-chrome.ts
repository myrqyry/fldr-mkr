/** Expose appearance and diagnostics without an artificial Advanced category.
 * Reparent the existing nodes so listeners and selected values survive unchanged.
 */
const LOGS_VISIBLE_KEY='fldr-debug-console-visible';

export function initSettingsChrome(doc:Document=document):void {
  const panel=doc.querySelector<HTMLElement>('.settings-panel-compact');
  const heading=panel?.querySelector<HTMLElement>('.settings-heading');
  const content=panel?.querySelector<HTMLElement>('.settings-scrollable-content');
  const selector=doc.querySelector<HTMLSelectElement>('#themeSelector');
  const diagnostics=doc.querySelector<HTMLElement>('#debugConsolePanel');
  const advancedButton=content?.querySelector<HTMLElement>('.settings-advanced');
  const advancedContent=content?.querySelector<HTMLElement>('.settings-advanced-content');
  if(!panel||!heading||!content||!selector||!diagnostics||!advancedButton||!advancedContent)return;
  if(panel.querySelector('.settings-controls-topbar'))return;

  const topbar=doc.createElement('div');
  topbar.className='settings-controls-topbar';
  const appearance=doc.createElement('div');
  appearance.className='settings-appearance-controls';

  const label=doc.createElement('label');
  label.htmlFor='themeSelector';
  label.textContent='Theme';

  selector.classList.add('settings-theme-select');
  selector.setAttribute('aria-label','Interface theme');
  // The old default suffix did not fit in the compact header. The value stays
  // unchanged; native options and keyboard navigation are preserved.
  const defaultTheme=selector.querySelector<HTMLOptionElement>('option[value="expressive"]');
  if(defaultTheme?.textContent?.trim()==='Expressive (Default)') defaultTheme.textContent='Expressive';
  const updateThemeHint=()=>{
    selector.title=selector.selectedOptions[0]?.textContent?.trim()||'Interface theme';
  };
  selector.addEventListener('change',updateThemeHint);
  updateThemeHint();
  const button=doc.createElement('button');
  button.id='toggleDebugConsole';
  button.className='settings-logs-toggle';
  button.type='button';
  button.textContent='Logs';
  button.setAttribute('aria-label','Toggle debug console');
  button.setAttribute('aria-controls','settingsDiagnostics');
  appearance.append(label,selector,button);
  heading.before(topbar);
  topbar.append(heading,appearance);

  const region=doc.createElement('section');
  region.id='settingsDiagnostics';
  region.className='settings-diagnostics';
  region.setAttribute('aria-label','Debug console');
  region.append(diagnostics);
  topbar.append(region);

  // Only move needed UI: other project controls and event bindings stay intact.
  advancedButton.remove();
  advancedContent.remove();

  let visible=false;
  try{visible=localStorage.getItem(LOGS_VISIBLE_KEY)==='true';}catch{}
  const setVisible=(next:boolean,persist:boolean)=>{
    visible=next;
    region.hidden=!next;
    button.setAttribute('aria-expanded',String(next));
    button.setAttribute('aria-pressed',String(next));
    if(persist)try{localStorage.setItem(LOGS_VISIBLE_KEY,String(next));}catch{}
  };
  button.addEventListener('click',()=>setVisible(!visible,true));
  setVisible(visible,false);
}
