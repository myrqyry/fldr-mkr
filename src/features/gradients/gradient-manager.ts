// Gradient controls and rendering
import { stateManager } from '../../core/state/state-manager';
import { drawIcon } from '../../core/canvas/drawing';
import { debounce } from '../../shared/utils';
import { errorHandler, ErrorSeverity } from '../../core/error-handling/error-handler';
import { eventManager } from '../../core/events/event-manager';

export interface GradientStop {
  color: string;
  position: number; // 0-100
}

class GradientManager {
  private stopContainers: Map<string, HTMLElement> = new Map();

  initialize(): void {
    ['front', 'back', 'border'].forEach(area => {
      const container = document.getElementById(`${area}GradientStopsContainer`);
      if (container) {
        this.stopContainers.set(area, container);
      }
    });
  }

  /**
   * Updates the background of a gradient preview element.
   */
  updateGradientPreview(type: string): void {
    const previewEl = document.getElementById(`${type}GradientPreview`) as HTMLElement | null;
    const { settings } = stateManager.getState();
    const stops = settings[`${type}GradientStops` as keyof typeof settings] as string[];
    const angle = settings[`${type}GradientAngle` as keyof typeof settings] as number || 90;

    if (!previewEl || !stops) return;

    if (stops.length <= 1) {
      previewEl.style.background = stops[0] || '#cccccc';
    } else {
      const colorStopsArray = stops.map((color: string, index: number) => {
        const percentage = (index / (stops.length - 1)) * 100;
        return `${color} ${percentage}%`;
      });
      previewEl.style.background = `linear-gradient(${angle}deg, ${colorStopsArray.join(', ')})`;
    }

    // Styling
    previewEl.style.height = '40px';
    previewEl.style.borderRadius = '0.375rem';
    previewEl.style.boxShadow = '0 2px 6px rgba(0, 0, 0, 0.1)';
    previewEl.style.border = '1px solid var(--surface1)';
    previewEl.style.transition = 'background 0.3s ease';
  }

  /**
   * Efficiently renders the UI controls for gradient stops.
   */
  renderGradientStopsUI(type: string): void {
    try {
      const sectionContainer = document.getElementById(`${type}ColorSection`);
      if (!sectionContainer) return;

      // Ensure container exists
      let dynamicControlsContainer = document.getElementById(`${type}GradientDynamicControls`);
      if (!dynamicControlsContainer) {
        dynamicControlsContainer = document.createElement('div');
        dynamicControlsContainer.id = `${type}GradientDynamicControls`;
        sectionContainer.appendChild(dynamicControlsContainer);
      }

      // Use DocumentFragment for efficient DOM updates
      const fragment = document.createDocumentFragment();
      const stopsOuterContainer = document.createElement('div');
      stopsOuterContainer.className = 'flex items-center gap-2 mb-2 flex-wrap';

      const stopsContainer = document.createElement('div');
      stopsContainer.id = `${type}GradientStopsContainer`;
      stopsContainer.className = 'flex flex-wrap items-center gap-1';

      const { settings } = stateManager.getState();
      const gradientStops = [...(settings[`${type}GradientStops` as keyof typeof settings] as string[])];

      // Ensure at least one stop
      if (!gradientStops.length) {
        gradientStops.push('#ff6b6b');
      }

      gradientStops.forEach((color, idx) => {
        const stopGroup = document.createElement('div');
        stopGroup.className = 'gradient-stop-group flex items-center';

        const input = document.createElement('input');
        input.type = 'color';
        input.value = color;
        input.className = 'dynamic-color-picker w-8 h-8 p-0 border border-[var(--overlay0)] rounded cursor-pointer';

        // Debounced update
        const updateColor = debounce((newColor: string) => {
          const currentStops = [...(stateManager.getState().settings[`${type}GradientStops` as keyof typeof settings] as string[])];
          currentStops[idx] = newColor;
          stateManager.updateSettings({ [`${type}GradientStops`]: currentStops });
          this.updateGradientPreview(type);
          drawIcon();
        }, 100);

        eventManager.on(input, 'input', (e) => updateColor((e.target as HTMLInputElement).value));
        stopGroup.appendChild(input);

        if (gradientStops.length > 1) {
          const removeBtn = document.createElement('button');
          removeBtn.innerHTML = '<svg class="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" /></svg>';
          removeBtn.className = 'ml-1 text-[var(--red)] hover:text-[var(--flamingo)] hover:bg-[var(--surface1)] p-1 rounded transition-colors';
          removeBtn.title = 'Remove Color Stop';

          eventManager.on(removeBtn, 'click', () => {
             const currentStops = [...(stateManager.getState().settings[`${type}GradientStops` as keyof typeof settings] as string[])];
             currentStops.splice(idx, 1);
             stateManager.updateSettings({ [`${type}GradientStops`]: currentStops });
             this.renderGradientStopsUI(type);
             this.updateGradientPreview(type);
             drawIcon();
          });
          stopGroup.appendChild(removeBtn);
        }
        stopsContainer.appendChild(stopGroup);
      });

      stopsOuterContainer.appendChild(stopsContainer);

      const addBtn = document.createElement('button');
      addBtn.className = 'ml-2 p-1 bg-[var(--surface0)] hover:bg-[var(--surface1)] text-[var(--text)] rounded transition-colors';
      addBtn.innerHTML = '<svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4" /></svg>';
      addBtn.title = 'Add Color Stop';

      eventManager.on(addBtn, 'click', () => {
        const currentStops = [...(stateManager.getState().settings[`${type}GradientStops` as keyof typeof settings] as string[])];
        const lastColor = currentStops[currentStops.length - 1] || '#ff6b6b';
        currentStops.push(lastColor);
        stateManager.updateSettings({ [`${type}GradientStops`]: currentStops });
        this.renderGradientStopsUI(type);
        this.updateGradientPreview(type);
        drawIcon();
      });

      stopsOuterContainer.appendChild(addBtn);
      fragment.appendChild(stopsOuterContainer);

      // Single DOM update
      dynamicControlsContainer.replaceChildren(fragment);
      this.updateGradientPreview(type);

    } catch (error) {
       errorHandler.handle(error as Error, ErrorSeverity.WARNING, { operation: 'renderGradientStopsUI', type });
    }
  }
}

export const gradientManager = new GradientManager();

// Export standalone functions for backward compatibility if needed,
// but preferred usage is gradientManager.xxx
export const updateGradientPreview = (type: string) => gradientManager.updateGradientPreview(type);
export const renderGradientStopsUI = (type: string) => gradientManager.renderGradientStopsUI(type);
