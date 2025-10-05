// Gradient controls and rendering
import { settings } from './state.ts';
import { drawFolderIcon } from './canvas.ts';
import { saveSettings, debounce } from './utils.ts';

// Function to update the gradient preview display
export function updateGradientPreview(type: string): void {
    const stopsKey = `${type}GradientStops`;
    const angleKey = `${type}GradientAngle`;
    const previewEl = document.getElementById(`${type}GradientPreview`) as HTMLElement | null;
    const stops = settings[stopsKey] as string[] | undefined;

    if (!previewEl || !stops || stops.length === 0) {
        return;
    }

    if (stops.length === 1) {
        previewEl.style.background = stops[0];
    } else {
        const angle = (settings[angleKey] as number) || 90;
        const colorStopsArray = stops.map((color: string, index: number) => {
            const percentage = (index / (stops.length - 1)) * 100;
            return `${color} ${percentage}%`;
        });
        previewEl.style.background = `linear-gradient(${angle}deg, ${colorStopsArray.join(', ')})`;
    }

    // Apply consistent styling to preview element
    previewEl.style.height = '40px';
    previewEl.style.borderRadius = '0.375rem';
    previewEl.style.boxShadow = '0 2px 6px rgba(0, 0, 0, 0.1)';
    previewEl.style.border = '1px solid var(--surface1)';
    previewEl.style.transition = 'all 0.3s ease';
}

export function renderGradientStopsUI(type: string): void {
    const stopsKey = `${type}GradientStops`;
    const angleKey = `${type}GradientAngle`;
    const spreadKey = `${type}GradientSpread`;
    const offsetKey = `${type}GradientOffsetY`;

    // Default colors for each section (used when only one stop remains)
    const defaultColors: Record<string, string> = {
        front: '#ff6b6b',  // Vibrant coral
        back: '#a8e6cf',   // Mint green
        border: '#ff8a80'  // Light red
    };

    const sectionContainer = document.getElementById(`${type}ColorSection`);
    if (!sectionContainer) {
        console.error(`Gradient section container not found for type: ${type}ColorSection`);
        return;
    }

    // Get existing sliders to update them with current settings
    const angleSlider = document.getElementById(`${type}GradientAngle`) as HTMLInputElement | null;
    const spreadSlider = document.getElementById(`${type}GradientSpread`) as HTMLInputElement | null;
    const offsetYSlider = document.getElementById(`${type}GradientOffsetY`) as HTMLInputElement | null;
    
    // Update the existing slider values from settings
    if (angleSlider) {
        const angleDisplay = document.getElementById(`${type}GradientAngleValue`);
        const currentAngle = (settings[angleKey] as number) ?? 90;
        angleSlider.value = currentAngle.toString();
        if (angleDisplay) angleDisplay.textContent = `${currentAngle}°`;

        angleSlider.addEventListener('input', () => {
            const newAngle = parseInt(angleSlider.value, 10);
            if (angleDisplay) angleDisplay.textContent = `${angleSlider.value}°`;
            settings[angleKey] = newAngle;
            updateGradientPreview(type);
            saveSettings();
            drawFolderIcon();
        });
    }

    if (spreadSlider) {
        const spreadDisplay = document.getElementById(`${type}GradientSpreadValue`);
        const currentSpread = (settings[spreadKey] as number) ?? 100;
        spreadSlider.value = currentSpread.toString();
        if (spreadDisplay) spreadDisplay.textContent = `${currentSpread}%`;

        spreadSlider.addEventListener('input', () => {
            const newSpread = parseInt(spreadSlider.value, 10);
            if (spreadDisplay) spreadDisplay.textContent = `${spreadSlider.value}%`;
            settings[spreadKey] = newSpread;
            saveSettings();
            drawFolderIcon();
        });
    }

    if (offsetYSlider) {
        const offsetDisplay = document.getElementById(`${type}GradientOffsetYValue`);
        const currentOffset = (settings[offsetKey] as number) ?? 0;
        offsetYSlider.value = currentOffset.toString();
        if (offsetDisplay) offsetDisplay.textContent = `${currentOffset}px`;

        offsetYSlider.addEventListener('input', () => {
            const newOffset = parseInt(offsetYSlider.value, 10);
            if (offsetDisplay) offsetDisplay.textContent = `${offsetYSlider.value}px`;
            settings[offsetKey] = newOffset;
            saveSettings();
            drawFolderIcon();
        });
    }

    // Clear previous dynamic controls except the H3 title (if any) and main label
    let dynamicControlsContainer = document.getElementById(`${type}GradientDynamicControls`);
    if (dynamicControlsContainer) {
        dynamicControlsContainer.innerHTML = ''; // Clear previous dynamic parts
    } else {
        dynamicControlsContainer = document.createElement('div');
        dynamicControlsContainer.id = `${type}GradientDynamicControls`;
        sectionContainer.appendChild(dynamicControlsContainer);
    }

    // Ensure there's always at least one stop
    const stops = settings[stopsKey] as string[] | undefined;
    if (!stops || stops.length === 0) {
        settings[stopsKey] = [defaultColors[type]];
    } else if (stops.length === 1 && !stops[0]) {
        stops[0] = defaultColors[type];
    }
    
    // Update the gradient preview
    updateGradientPreview(type);

    // Create container for color stops and add button
    const stopsOuterContainer = document.createElement('div');
    stopsOuterContainer.className = 'flex items-center gap-2 mb-2 flex-wrap'; // Added flex-wrap

    const stopsContainer = document.createElement('div');
    stopsContainer.id = `${type}GradientStopsContainer`;
    stopsContainer.className = 'flex flex-wrap items-center gap-1';

    const gradientStops = settings[stopsKey] as string[];
    gradientStops.forEach((color: string, idx: number) => {
        const stopGroup = document.createElement('div');
        stopGroup.className = 'gradient-stop-group flex items-center'; // Added flex and items-center

        const input = document.createElement('input');
        input.type = 'color';
        input.value = color || defaultColors[type];
        input.className = 'dynamic-color-picker w-8 h-8 p-0 border border-[var(--overlay0)]'; // Adjusted class for consistency
        input.addEventListener('input', debounce(() => { // Added debounce
            gradientStops[idx] = input.value;
            updateGradientPreview(type); // Update preview immediately
            saveSettings(); // in utils.js
            drawFolderIcon(); // in dom.js
        }, 150));
        stopGroup.appendChild(input);

        if (gradientStops.length > 1) { // Only allow removing if more than one stop
            const removeBtn = document.createElement('button');
            removeBtn.textContent = '✖';
            removeBtn.className = 'ml-1 text-xs text-[var(--red)] hover:text-[var(--flamingo)] gradient-action-button !bg-transparent !border-0 !p-0 transition-colors';
            removeBtn.title = 'Remove Color Stop';
            removeBtn.onclick = () => {
                gradientStops.splice(idx, 1);
                if (gradientStops.length === 1 && !gradientStops[0]) {
                    gradientStops[0] = defaultColors[type];
                }
                saveSettings(); // in utils.js
                renderGradientStopsUI(type); // Re-render this section
                drawFolderIcon(); // in dom.js
            };
            stopGroup.appendChild(removeBtn);
        }
        stopsContainer.appendChild(stopGroup);
    });
    stopsOuterContainer.appendChild(stopsContainer);

    const addBtn = document.createElement('button'); 
    addBtn.id = `add${type.charAt(0).toUpperCase() + type.slice(1)}GradientStopButton`;
    addBtn.className = 'gradient-action-button text-sm p-1'; // Adjusted class
    addBtn.textContent = '➕';
    addBtn.title = 'Add Color Stop';
    addBtn.onclick = () => {
        const currentStops = settings[stopsKey] as string[];
        const lastColor = currentStops.length > 0 ? currentStops[currentStops.length - 1] : defaultColors[type];
        currentStops.push(lastColor);
        saveSettings(); // in utils.js
        renderGradientStopsUI(type);
        drawFolderIcon(); // in dom.js
    };
    stopsOuterContainer.appendChild(addBtn);
    dynamicControlsContainer.appendChild(stopsOuterContainer);
    
    // We no longer need to create gradient control sliders here since they exist in the HTML
}
