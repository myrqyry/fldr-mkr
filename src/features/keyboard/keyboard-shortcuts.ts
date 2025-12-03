// src/js/features/keyboard-shortcuts-enhanced.ts
import { stateManager } from '../../core/state/state-manager';
import { drawIcon } from '../../core/canvas/drawing-optimizer';
// Import other necessary functions as needed
import { downloadIcon } from '../export/download';
import { loadPreset } from '../presets/presets';
import { randomizeColors } from '../actions/actions';
import { copySettings, pasteSettings } from '../actions/actions';
import { saveCurrentAsPreset } from '../presets/presets';

export interface ShortcutDefinition {
  keys: string; // e.g., "Ctrl+S", "Shift+D"
  description: string;
  action: () => void;
  category: string;
  global?: boolean; // Can trigger even in input fields
}

export class KeyboardShortcutManager {
  private shortcuts: Map<string, ShortcutDefinition> = new Map();
  private helpOverlay: HTMLElement | null = null;

  constructor() {
    this.setupEventListener();
    this.createHelpOverlay();
  }

  // Allow external modules to register shortcuts to avoid circular dependencies
  public register(shortcut: ShortcutDefinition): void {
    this.shortcuts.set(this.normalizeKeys(shortcut.keys), shortcut);
  }

  private setupEventListener(): void {
    document.addEventListener('keydown', (e) => {
      // Don't trigger shortcuts if user is typing in an input
      if (!this.shouldProcessEvent(e)) {
        return;
      }

      const keys = this.getEventKeys(e);
      const shortcut = this.shortcuts.get(keys);

      if (shortcut) {
        e.preventDefault();
        e.stopPropagation();
        shortcut.action();
      }
    });
  }

  private shouldProcessEvent(e: KeyboardEvent): boolean {
    const target = e.target as HTMLElement;
    const isInput = ['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName);
    const isContentEditable = target.isContentEditable;

    // Check if shortcut can run globally
    const keys = this.getEventKeys(e);
    const shortcut = this.shortcuts.get(keys);

    if (shortcut?.global) {
      return true;
    }

    return !isInput && !isContentEditable;
  }

  private getEventKeys(e: KeyboardEvent): string {
    const parts: string[] = [];
    if (e.ctrlKey || e.metaKey) parts.push('Ctrl');
    if (e.shiftKey) parts.push('Shift');
    if (e.altKey) parts.push('Alt');
    parts.push(e.key.toUpperCase());
    return parts.join('+');
  }

  private normalizeKeys(keys: string): string {
    return keys.split('+').map(k => k.trim()).join('+').toUpperCase();
  }

  private createHelpOverlay(): void {
    this.helpOverlay = document.createElement('div');
    this.helpOverlay.className = 'keyboard-shortcuts-overlay hidden';
    this.helpOverlay.innerHTML = `
      <div class="shortcuts-content">
        <div class="shortcuts-header">
          <h2>⌨️ Keyboard Shortcuts</h2>
          <button class="close-btn" aria-label="Close">&times;</button>
        </div>
        <div class="shortcuts-body">
          <div id="shortcuts-list-container"></div>
        </div>
      </div>
    `;

    // Close button
    this.helpOverlay.querySelector('.close-btn')?.addEventListener('click', () => {
      this.toggleHelpOverlay();
    });

    // Close on escape or background click
    this.helpOverlay.addEventListener('click', (e) => {
      if (e.target === this.helpOverlay) {
        this.toggleHelpOverlay();
      }
    });

    document.body.appendChild(this.helpOverlay);
  }

  private renderShortcutsList(): string {
    const categories = new Map<string, ShortcutDefinition[]>();

    // Group by category
    this.shortcuts.forEach(shortcut => {
      if (!categories.has(shortcut.category)) {
        categories.set(shortcut.category, []);
      }
      categories.get(shortcut.category)!.push(shortcut);
    });

    let html = '';
    categories.forEach((shortcuts, category) => {
      html += `
        <div class="shortcut-category">
          <h3>${category}</h3>
          <div class="shortcut-list">
            ${shortcuts.map(s => `
              <div class="shortcut-item">
                <kbd>${this.formatKeys(s.keys)}</kbd>
                <span>${s.description}</span>
              </div>
            `).join('')}
          </div>
        </div>
      `;
    });

    return html;
  }

  private formatKeys(keys: string): string {
    return keys.split('+').map(key => `<span>${key}</span>`).join('+');
  }

  public toggleHelpOverlay(): void {
    if (!this.helpOverlay) return;

    if (this.helpOverlay.classList.contains('hidden')) {
        // Refresh content before showing
        const container = this.helpOverlay.querySelector('#shortcuts-list-container');
        if (container) {
            container.innerHTML = this.renderShortcutsList();
        }
        this.helpOverlay.classList.remove('hidden');
    } else {
        this.helpOverlay.classList.add('hidden');
    }
  }
}

export const keyboardManager = new KeyboardShortcutManager();

// Register default internal shortcuts
keyboardManager.register({
    keys: '?',
    description: 'Show keyboard shortcuts help',
    action: () => keyboardManager.toggleHelpOverlay(),
    category: 'Help',
    global: true
});

keyboardManager.register({
    keys: 'Escape',
    description: 'Close help overlay or cancel action',
    action: () => {
        if (keyboardManager['helpOverlay'] && !keyboardManager['helpOverlay'].classList.contains('hidden')) {
             keyboardManager.toggleHelpOverlay();
        }
    },
    category: 'Navigation',
    global: true
});

keyboardManager.register({
    keys: 'Ctrl+Z',
    description: 'Undo last change',
    action: () => stateManager.undo(),
    category: 'Edit'
});

keyboardManager.register({
    keys: 'Ctrl+Shift+Z',
    description: 'Redo last change',
    action: () => stateManager.redo(),
    category: 'Edit'
});

// Ctrl+E is registered in listeners.ts usually to avoid circular deps for exportToSvg
// but we can add a placeholder or move registration logic if desired.
// For now, keeping core shortcuts here.
