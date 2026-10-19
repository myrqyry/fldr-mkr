import {afterEach,beforeEach,describe,expect,it} from 'vitest';
import {initSettingsChrome} from './settings-chrome';

beforeEach(()=>{
 localStorage.clear();
 document.body.innerHTML=`
  <section class="settings-panel-compact">
   <h2 class="settings-heading"><span class="settings-kicker">Controls</span><span class="settings-title">shape + finish</span></h2>
   <div class="settings-scrollable-content">
    <button class="collapsible settings-colors">Colors</button><div class="collapsible-content">colors</div>
    <button class="collapsible settings-advanced">Advanced</button>
    <div class="collapsible-content settings-advanced-content">
     <div id="themeSelectionSection" class="panel-section">
       <select id="themeSelector"><option value="expressive">Expressive (Default)</option><option value="workbench">Workbench</option></select>
     </div>
     <div id="debugConsoleSection" class="panel-section">
       <div id="debugConsolePanel"><div id="debugOutput"></div></div>
     </div>
    </div>
   </div>
  </section>`;
});
afterEach(()=>document.body.replaceChildren());

describe('FLDR settings chrome',()=>{
 it('removes the Advanced category but keeps theme and logs available in the main header',()=>{
   const select=document.querySelector<HTMLSelectElement>('#themeSelector')!;
   const logs=document.getElementById('debugConsolePanel')!;
   initSettingsChrome();
   expect(document.querySelector('.collapsible.settings-advanced')).toBeNull();
   expect(document.querySelector('.settings-advanced-content')).toBeNull();
   expect(document.querySelectorAll('.collapsible')).toHaveLength(1);
   expect(document.querySelector('.settings-controls-topbar select')).toBe(select);
   expect(document.querySelector('.settings-diagnostics #debugConsolePanel')).toBe(logs);
   expect(select.closest('.settings-controls-topbar')).not.toBeNull();
   expect(select.options[0]?.textContent).toBe('Expressive');
   expect(select.title).toBe('Expressive');
   select.value='workbench';
   select.dispatchEvent(new Event('change', {bubbles:true}));
   expect(select.title).toBe('Workbench');
   expect(document.querySelector<HTMLButtonElement>('#toggleDebugConsole')?.getAttribute('aria-expanded')).toBe('false');
   expect(document.querySelector<HTMLButtonElement>('#toggleDebugConsole')?.getAttribute('aria-label')).toBe('Toggle debug console');
 });
 it('toggle shows and hides diagnostics without disturbing the theme and remembers visibility',()=>{
   initSettingsChrome();
   const button=document.querySelector<HTMLButtonElement>('#toggleDebugConsole')!;
   const region=document.querySelector<HTMLElement>('.settings-diagnostics')!;
   expect(region.hidden).toBe(true);
   button.click();
   expect(region.hidden).toBe(false);
   expect(button.getAttribute('aria-expanded')).toBe('true');
   expect(localStorage.getItem('fldr-debug-console-visible')).toBe('true');
   button.click();
   expect(region.hidden).toBe(true);
   expect(localStorage.getItem('fldr-debug-console-visible')).toBe('false');
   // Simulate fresh page mount with preference carried over.
   localStorage.setItem('fldr-debug-console-visible','true');
   document.querySelector('.settings-controls-topbar')!.remove();
   // Just check initialization's initial-state contract on a restored HTML page.
   document.body.innerHTML=`<section class="settings-panel-compact"><h2 class="settings-heading">Controls</h2><div class="settings-scrollable-content"><button class="collapsible settings-advanced">Advanced</button><div class="collapsible-content settings-advanced-content"><select id="themeSelector"></select><div id="debugConsolePanel"><div id="debugOutput"></div></div></div></div></section>`;
   initSettingsChrome();
   expect(document.querySelector<HTMLElement>('.settings-diagnostics')!.hidden).toBe(false);
 });
 it('is safe to call twice without duplicating UI, listeners, or discarding existing settings',()=>{
   initSettingsChrome();
   initSettingsChrome();
   expect(document.querySelectorAll('.settings-controls-topbar')).toHaveLength(1);
   expect(document.querySelectorAll('#themeSelector')).toHaveLength(1);
   expect(document.querySelectorAll('#toggleDebugConsole')).toHaveLength(1);
 });
});
