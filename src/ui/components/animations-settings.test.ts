import { describe, expect, it } from 'vitest';
import { supportsDecorativeGSAPTransform } from './animations';

describe('settings spatial navigation motion ownership',()=>{
 it('keeps category tiles out of GSAP hover transforms because FLIP and CSS own placement',()=>{
   const category=document.createElement('button');
   category.className='collapsible settings-colors';
   expect(supportsDecorativeGSAPTransform(category)).toBe(false);
   const action=document.createElement('button');
   action.className='action-button';
   expect(supportsDecorativeGSAPTransform(action)).toBe(true);
   const settings=document.createElement('div');
   settings.className='settings-scrollable-content';
   settings.append(action);
   expect(supportsDecorativeGSAPTransform(action)).toBe(false);
 });
});
