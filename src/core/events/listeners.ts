
import { BREAKPOINTS, DEFAULT_CANVAS_SIZES } from '../../shared/constants';
import { logger } from '../error-handling/logger';
import { updateControlsFromState, resetTransformValues, animateMessageArea } from '../../ui/dom/dom-utils';
import { drawIcon, debouncedDrawIcon, getCanvasImageBase64 } from '../canvas/drawing';
import { shapeRegistry } from '../../features/shapes/shapes';
import { stateManager, updateSettings } from '../state/state-manager';
import { renderGradientStopsUI, updateGradientPreview } from '../../features/gradients/gradient-manager';
type GradientType = 'front' | 'back' | 'border';
import { updateCustomPresetsUI, loadPreset, saveCurrentAsPreset, importPreset, exportPreset } from '../../features/presets/presets';
import { setMessage } from '../../shared/utils';
import { setupHarmonyControls } from '../../features/ai/harmony';
import { setupGeminiApiControls, generateImage } from '../../features/ai/gemini-api';
import { downloadIcon } from '../../features/export/download';
import { exportToSvg } from '../../features/export/svg-export';
import { downloadGif } from '../../features/export/animation';
import { batchGenerate } from '../../features/export/batch';
import { initCollapsibleMenus } from '../../ui/components/collapsible';
import { setupMaterialRipple } from '../../ui/components/ripple';
import {
  applyHoverAnimation,
  removeHoverAnimation,
  applyPressAnimation,
  removePressAnimation,
  setupInputAnimations
} from '../../ui/components/animations';
import { setupFileHandling, updateAIColorsButtonState } from '../../ui/file-handling/file-handling';
import { renderEffectControls } from '../../ui/dom/dom-utils';
import { eventManager } from './event-manager';
import {
  randomizeColors,
  suggestColorsFromImageButton,
  suggestColorsFromPromptButton,
  resetToDefault,
  copySettings,
  pasteSettings,
} from '../../features/actions/actions';
import { keyboardManager } from '../../features/keyboard/keyboard-shortcuts';
import { historyManager } from '../../features/history/history';

// Helper to setup slider listeners using EventManager
function setupSliderListener(
  sliderId: string,
  valueDisplayId: string,
  settingKey: string,
  isPercent: boolean = false,
  debounce: boolean = false
) {
  const updateHandler = (event: Event) => {
    const slider = event.target as HTMLInputElement;
    const valueDisplay = document.getElementById(valueDisplayId);

    if (valueDisplay) {
      valueDisplay.textContent = `${slider.value}${isPercent ? '%' : ''}`;
    }

    const value = isPercent
      ? parseInt(slider.value) / 100
      : parseInt(slider.value);

    // If using debounce in listener, we can use normal update
    // But if we use debouncedDrawIcon, we get better performance visually.
    // However, for sliders we want instant visual feedback on numbers, but potentially debounced drawing.
    stateManager.updateSettings({ [settingKey]: value });

    if (debounce) {
       debouncedDrawIcon();
    } else {
       drawIcon();
    }
  };

  if (debounce) {
    // We handle debouncing manually if needed, or rely on debouncedDrawIcon.
    // Here we use eventManager's debounce for the whole handler
    // eventManager.onDebounced(sliderId, 'input', updateHandler, 50);
    // Actually, let's use standard input with debounced draw
    eventManager.on(sliderId, 'input', updateHandler);
  } else {
    eventManager.on(sliderId, 'input', updateHandler);
  }
}

// Helper to setup select listeners using EventManager
function setupSelectListener(selectId: string, settingKey: string): void {
  eventManager.on(selectId, 'change', (event: Event) => {
    const select = event.target as HTMLSelectElement;
    stateManager.updateSettings({ [settingKey]: select.value });
    drawIcon();
  });
}

export function setupGradientControls() {
  try {
    logger.log('🔧 Setting up gradient control listeners...');

    ['front', 'back', 'border'].forEach((rawType) => {
      const type = rawType as GradientType;

      const angleSliderId = `${type}GradientAngle`;
      const spreadSliderId = `${type}GradientSpread`;
      const offsetSliderId = `${type}GradientOffsetY`;

      // Angle Slider
      const angleUpdateHandler = (event: Event) => {
          const slider = event.target as HTMLInputElement;
          const valueDisplay = document.getElementById(`${type}GradientAngleValue`);
          if (valueDisplay) valueDisplay.textContent = `${slider.value}°`;
          stateManager.updateSettings({ [`${type}GradientAngle`]: parseInt(slider.value, 10) });
          updateGradientPreview(type);
          debouncedDrawIcon();
      };

      if (document.getElementById(angleSliderId)) {
        eventManager.on(angleSliderId, 'input', angleUpdateHandler);
      }

      // Spread Slider
      const spreadUpdateHandler = (event: Event) => {
          const slider = event.target as HTMLInputElement;
          const valueDisplay = document.getElementById(`${type}GradientSpreadValue`);
          if (valueDisplay) valueDisplay.textContent = `${slider.value}%`;
          stateManager.updateSettings({ [`${type}GradientSpread`]: parseInt(slider.value, 10) });
          updateGradientPreview(type);
          debouncedDrawIcon();
      };

       if (document.getElementById(spreadSliderId)) {
        eventManager.on(spreadSliderId, 'input', spreadUpdateHandler);
      }

      // Offset Slider
      const offsetUpdateHandler = (event: Event) => {
          const slider = event.target as HTMLInputElement;
          const valueDisplay = document.getElementById(`${type}GradientOffsetYValue`);
          if (valueDisplay) valueDisplay.textContent = `${slider.value}px`;
          stateManager.updateSettings({ [`${type}GradientOffsetY`]: parseInt(slider.value, 10) });
          updateGradientPreview(type);
          debouncedDrawIcon();
      };

       if (document.getElementById(offsetSliderId)) {
        eventManager.on(offsetSliderId, 'input', offsetUpdateHandler);
      }
    });

    setupGradientPreviews();

    logger.log('✅ Gradient control listeners setup complete');
  } catch (error) {
    console.error('Error setting up gradient controls:', error);
    setMessage('❌ Failed to initialize gradient controls.', 'error');
  }
}

function setupGradientPreviews() {
  logger.log('🔧 Setting up gradient previews...');
  ['front', 'back', 'border'].forEach((rawType) => {
    updateGradientPreview(rawType as GradientType);
  });
  logger.log('✅ Gradient previews setup complete');
}

function setupInteractiveElementAnimations() {
  const interactiveElements = document.querySelectorAll('.action-button, .preset-button, .gemini-button, .collapsible, .shape-tab, .effect-tab');
  interactiveElements.forEach(element => {
    const htmlElement = element as HTMLElement;
    htmlElement.classList.add('interactive-element');

    eventManager.on(htmlElement, 'mouseenter', () => applyHoverAnimation(htmlElement));
    eventManager.on(htmlElement, 'mouseleave', () => removeHoverAnimation(htmlElement));
    eventManager.on(htmlElement, 'mousedown', () => applyPressAnimation(htmlElement));
    eventManager.on(htmlElement, 'mouseup', () => removePressAnimation(htmlElement));
    eventManager.on(htmlElement, 'focus', () => applyHoverAnimation(htmlElement));
    eventManager.on(htmlElement, 'blur', () => removeHoverAnimation(htmlElement));
  });
}

function setupFormInputAnimations() {
  const inputs = document.querySelectorAll('input[type="text"], input[type="password"], textarea');
  inputs.forEach(input => {
    const inputElement = input as HTMLInputElement | HTMLTextAreaElement;
    const label = document.querySelector(`label[for="${inputElement.id}"]`) as HTMLLabelElement;
    if (label) {
      setupInputAnimations(inputElement, label);
    }
  });
}

export function setupControlListeners() {
  // Shape controls
  setupSliderListener('strokeWidthSlider', 'strokeWidthValue', 'borderWidth');
  setupSliderListener('cornerRadiusSlider', 'cornerRadiusValue', 'cornerRadius');
  setupSliderListener('taperAmountSlider', 'taperAmountValue', 'taperAmount');
  setupSliderListener('frontOffsetYSlider', 'frontOffsetYValue', 'frontPartOffsetY');
  setupSliderListener('tabWidthSlider', 'tabWidthValue', 'dynamicTabWidth');
  setupSliderListener('tabOffsetSlider', 'tabOffsetValue', 'dynamicTabOffset');
  setupSliderListener('spineWidthSlider', 'spineWidthValue', 'spineWidth');
  setupSliderListener('flapHeightSlider', 'flapHeightValue', 'flapHeight');

  // Image & Effects controls
  setupSliderListener('imageOpacitySlider', 'imageOpacityValue', 'currentImageOpacity', true, true);
  setupSliderListener('highlightStrengthSlider', 'highlightStrengthValue', 'highlightStrength', true, true);

  // Image Adjustment controls
  setupSliderListener('imageBlurSlider', 'imageBlurValue', 'imageBlur', false, true);
  setupSliderListener('imageBrightnessSlider', 'imageBrightnessValue', 'imageBrightness', false, true);
  setupSliderListener('imageContrastSlider', 'imageContrastValue', 'imageContrast', false, true);
  setupSliderListener('imageSaturationSlider', 'imageSaturationValue', 'imageSaturation', false, true);

  // Image Transform Controls
  setupSliderListener('imageScaleXSlider', 'imageScaleXValue', 'imageScaleX', false, true);
  setupSliderListener('imageScaleYSlider', 'imageScaleYValue', 'imageScaleY', false, true);
  setupSliderListener('imageOffsetXSlider', 'imageOffsetXValue', 'imageOffsetX', false, true);
  setupSliderListener('imageOffsetYSlider', 'imageOffsetYValue', 'imageOffsetY', false, true);
  setupSliderListener('imageSkewXSlider', 'imageSkewXValue', 'imageSkewX', false, true);
  setupSliderListener('imageSkewYSlider', 'imageSkewYValue', 'imageSkewY', false, true);
  setupSliderListener('imageSkewZSlider', 'imageSkewZValue', 'imageSkewZ', false, true);
  setupSliderListener('imageRotationSlider', 'imageRotationValue', 'imageRotation', false, true);

  // Shadow controls
  setupSliderListener('shadowBlurSlider', 'shadowBlurValue', 'shadowBlur');
  setupSliderListener('shadowOffsetXSlider', 'shadowOffsetXValue', 'shadowOffsetX');
  setupSliderListener('shadowOffsetYSlider', 'shadowOffsetYValue', 'shadowOffsetY');
  setupSliderListener('shadowOpacitySlider', 'shadowOpacityValue', 'shadowOpacity', true);

  // Select controls
  setupSelectListener('imageFitSelect', 'imageFit');
  setupSelectListener('blendModeSelect', 'currentBlendMode');
  setupSelectListener('imageWarpMode', 'imageWarpMode');

  // Custom inputs (checkbox, color picker)
  const imageFolderAlignmentCheckbox = document.getElementById('imageFolderAlignment') as HTMLInputElement;
  if (imageFolderAlignmentCheckbox) {
      eventManager.on(imageFolderAlignmentCheckbox, 'change', () => {
          stateManager.updateSettings({ imageFolderAlignment: imageFolderAlignmentCheckbox.checked });
          drawIcon();
      });
  }

  const shadowColorPicker = document.getElementById('shadowColorPicker') as HTMLInputElement;
  if (shadowColorPicker) {
      eventManager.onDebounced(shadowColorPicker, 'input', () => {
           stateManager.updateSettings({ shadowColor: shadowColorPicker.value });
           drawIcon();
      }, 100);
  }
}

export function setupPresetListeners() {
  const presetSelect = document.getElementById('presetSelect') as HTMLSelectElement;
  if (presetSelect) {
    eventManager.on(presetSelect, 'change', () => {
      const loadPresetButton = document.getElementById('loadPresetButton') as HTMLButtonElement;
      if (loadPresetButton) {
        loadPresetButton.disabled = !presetSelect.value;
      }
    });
  }

  eventManager.on('loadPresetButton', 'click', () => {
     if (presetSelect && presetSelect.value) {
        loadPreset(presetSelect.value);
      } else {
        setMessage('Please select a preset to load.', 'default');
      }
  });

  eventManager.on('savePresetButton', 'click', () => saveCurrentAsPreset());
  eventManager.on('importPresetButton', 'click', () => importPreset());
  eventManager.on('exportPresetButton', 'click', () => exportPreset());
}

export function setupLoadGenerateSplit() {
  try {
    const container = document.getElementById('loadGenerateSplit') as HTMLElement | null;
    const primaryBtn = document.getElementById('splitPrimaryBtn') as HTMLButtonElement | null;
    const toggleBtn = document.getElementById('splitToggleBtn') as HTMLButtonElement | null;
    const primaryText = document.getElementById('splitPrimaryText') as HTMLElement | null;
    const imageInputEl = document.getElementById('imageInput') as HTMLInputElement | null;

    if (!container || !primaryBtn || !toggleBtn || !primaryText) return;

    if (!container.dataset.mode) container.dataset.mode = 'load';

    function setMode(mode: 'load' | 'generate') {
      // @ts-ignore
      container.dataset.mode = mode;
      // @ts-ignore
      primaryText.textContent = mode === 'load' ? 'Load Image' : 'Generate Image';
      // @ts-ignore
      toggleBtn.setAttribute('aria-pressed', String(mode === 'generate'));
      // @ts-ignore
      if (mode === 'generate') container.setAttribute('data-mode', 'generate');
      // @ts-ignore
      else container.setAttribute('data-mode', 'load');
    }

    eventManager.on(toggleBtn, 'click', (e: Event) => {
      e.stopPropagation();
      const newMode = container.dataset.mode === 'load' ? 'generate' : 'load';
      setMode(newMode as 'load' | 'generate');
    });

    eventManager.on(primaryBtn, 'click', async (e: Event) => {
      e.preventDefault();
      const mode = (container.dataset.mode as 'load' | 'generate') || 'load';
      if (mode === 'load') {
        if (imageInputEl) {
          imageInputEl.click();
        } else {
          setMessage('❌ File picker not available.', 'error');
        }
        return;
      }

      try {
        const effectsCollapsible = document.querySelector('.settings-effects') as HTMLElement | null;
        if (effectsCollapsible && !effectsCollapsible.classList.contains('active')) {
          effectsCollapsible.click();
        }

        renderEffectControls('gemini-ai');

        setTimeout(() => {
          const prompt = document.getElementById('gemini-prompt-input') as HTMLInputElement | null;
          if (prompt) prompt.focus();
        }, 150);
      } catch (err) {
        console.error('Error opening Gemini UI', err);
        setMessage('❌ Gemini generation not available. Make sure AI is enabled in settings.', 'error');
      }
    });

    eventManager.on(container, 'keydown', (ev: Event) => {
      const k = ev as KeyboardEvent;
      if (k.key === 'Enter' || k.key === ' ') {
        k.preventDefault();
        primaryBtn.click();
      }
    });

    setMode(container.dataset.mode === 'generate' ? 'generate' : 'load');
  } catch (error) {
    console.error('Failed to initialize Load/Generate split button', error);
  }
}

export function setupGenerateButton() {
  try {
    const btn = document.getElementById('generateImageBtn');
    if (!btn) return;

    eventManager.on(btn, 'click', async (e: Event) => {
      e.preventDefault();
      const promptInput = document.getElementById('imageGenerationPrompt') as HTMLInputElement | null;
      if (!promptInput) return;

      setMessage('Generating image...', 'info');
      try {
        const prompt = promptInput.value.trim();
        if (!prompt) {
          setMessage('Please enter a prompt for image generation.', 'warning');
          return;
        }

        const currentImageBase64 = getCanvasImageBase64();
        const images = currentImageBase64 ? [currentImageBase64] : [];

        const result = await generateImage(prompt, images);

        if (result.images && result.images.length > 0) {
          const generatedImageBase64 = result.images[0];
          const img = new Image();
          img.onload = () => {
            stateManager.setLoadedImage(img, generatedImageBase64);
            drawIcon();
            setMessage('Image generated successfully!', 'success');
          };
          img.src = `data:image/png;base64,${generatedImageBase64}`;
        } else if (result.texts && result.texts.length > 0) {
          setMessage(`Generated text: ${result.texts[0]}`, 'info');
        } else {
          setMessage('No image or text generated.', 'warning');
        }
      } catch (err: any) {
        console.error('Error generating image:', err);
        setMessage(`❌ Error generating image: ${err.message}`, 'error');
      }
    });
  } catch (error) {
    console.error('Failed to set up Generate button', error);
  }
}

export function setupEnhancedFeatures() {
  const exportSvgButton = document.getElementById('exportSvgButton');
  if (exportSvgButton) {
     eventManager.on(exportSvgButton, 'click', () => {
      const svgString = exportToSvg(stateManager.getState().settings);
      const blob = new Blob([svgString], { type: 'image/svg+xml' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${stateManager.getState().settings.currentShapeId}-icon.svg`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    });
  }

  if (document.getElementById('randomizeColorsBtn')) {
    eventManager.on('randomizeColorsBtn', 'click', () => {
      randomizeColors();
      animateMessageArea();
    });
  }

  if (document.getElementById('suggestColorsFromImageButton')) {
    eventManager.on('suggestColorsFromImageButton', 'click', async () => {
      await suggestColorsFromImageButton();
      animateMessageArea();
    });
  }

  if (document.getElementById('suggestColorsFromPromptButton')) {
    eventManager.on('suggestColorsFromPromptButton', 'click', async () => {
        await suggestColorsFromPromptButton();
        animateMessageArea();
    });
  }

  if (document.getElementById('resetToDefaultBtn')) {
    eventManager.on('resetToDefaultBtn', 'click', () => {
      resetToDefault();
      animateMessageArea();
    });
  }

  if (document.getElementById('copySettingsBtn')) {
    eventManager.on('copySettingsBtn', 'click', () => {
      copySettings();
      animateMessageArea();
    });
  }

  if (document.getElementById('pasteSettingsBtn')) {
    eventManager.on('pasteSettingsBtn', 'click', async () => {
      await pasteSettings();
      animateMessageArea();
    });
  }

  if (document.getElementById('resetTransformBtn')) {
    eventManager.on('resetTransformBtn', 'click', resetTransformValues);
  }

  if (document.getElementById('undoBtn')) {
    eventManager.on('undoBtn', 'click', () => {
      historyManager.undo();
      animateMessageArea();
    });
  }

  if (document.getElementById('redoBtn')) {
    eventManager.on('redoBtn', 'click', () => {
      historyManager.redo();
      animateMessageArea();
    });
  }

  if (document.getElementById('downloadButton')) {
    eventManager.on('downloadButton', 'click', () => {
      downloadIcon();
      animateMessageArea();
    });
  }

  if (document.getElementById('downloadGifButton')) {
    eventManager.on('downloadGifButton', 'click', () => {
      downloadGif();
      animateMessageArea();
    });
  }

  const animationFramesSlider = document.getElementById('animationFrames');
  if (animationFramesSlider) {
    eventManager.on(animationFramesSlider, 'input', () => {
      const val = document.getElementById('animationFramesValue');
      if (val) val.textContent = (animationFramesSlider as HTMLInputElement).value;
    });
  }

  const animationDelaySlider = document.getElementById('animationDelay');
  if (animationDelaySlider) {
    eventManager.on(animationDelaySlider, 'input', () => {
      const val = document.getElementById('animationDelayValue');
      if (val) val.textContent = `${(animationDelaySlider as HTMLInputElement).value}ms`;
    });
  }

  if (document.getElementById('batchGenerateButton')) {
    eventManager.on('batchGenerateButton', 'click', () => {
      batchGenerate();
      animateMessageArea();
    });
  }

  updateAIColorsButtonState();
}

// Re-expose this for main.ts or other consumers
window.addEventListener('geminiApiKeyChanged', updateAIColorsButtonState);

function updateCanvasSize() {
  const canvas = document.getElementById('outputCanvas');
  const placeholder = document.getElementById('canvasPlaceholder');
  const overlay = document.getElementById('canvasOverlay');

  if (!canvas || !placeholder) return;

  let width, height;
  if (window.innerWidth <= BREAKPOINTS.small) {
    ({ width, height } = DEFAULT_CANVAS_SIZES.small);
  } else if (window.innerWidth <= BREAKPOINTS.medium) {
    ({ width, height } = DEFAULT_CANVAS_SIZES.medium);
  } else if (window.innerWidth >= BREAKPOINTS.large) {
    ({ width, height } = DEFAULT_CANVAS_SIZES.large);
  } else {
    ({ width, height } = DEFAULT_CANVAS_SIZES.default);
  }

  const rect = placeholder.getBoundingClientRect();
  const dpr = window.devicePixelRatio || 1;

  const targetWidth = Math.floor(rect.width * dpr) || Math.floor(width * dpr);
  const targetHeight = Math.floor(rect.height * dpr) || Math.floor(height * dpr);

  (canvas as HTMLCanvasElement).width = targetWidth;
  (canvas as HTMLCanvasElement).height = targetHeight;

  const cssWidth = Math.floor(rect.width) || Math.floor(width);
  const cssHeight = Math.floor(rect.height) || Math.floor(height);
  canvas.style.width = `${cssWidth}px`;
  canvas.style.height = `${cssHeight}px`;

  placeholder.style.width = `${cssWidth}px`;
  placeholder.style.height = `${cssHeight}px`;
  if (overlay) {
    overlay.style.width = `${cssWidth}px`;
    overlay.style.height = `${cssHeight}px`;
  }

  canvas.style.maxWidth = '100%';
  canvas.style.maxHeight = '100%';

  if (!canvas.classList.contains('hidden') && stateManager.getState().loadedImage) {
    setTimeout(() => drawIcon(), 100);
  }
}

function enhanceAccessibility() {
  const controls = document.querySelectorAll('input, button, select');
  controls.forEach((control) => {
    if (!control.getAttribute('aria-label') && !control.getAttribute('aria-labelledby')) {
      const label =
        control.previousElementSibling?.textContent ||
        control.parentElement?.textContent ||
        (control as HTMLInputElement).title ||
        (control as HTMLInputElement).placeholder;
      if (label) {
        control.setAttribute('aria-label', label.trim());
      }
    }
  });

  const style = document.createElement('style');
  style.textContent = `
        input:focus, button:focus, select:focus {
            outline: 2px solid var(--blue) !important;
            outline-offset: 2px !important;
        }
        
        .collapsible:focus {
            background-color: var(--surface2) !important;
        }
    `;
  document.head.appendChild(style);
}

function setupCreativeEffectsListeners() {
    document.querySelectorAll('.effect-tab').forEach(tab => {
      eventManager.on(tab, 'click', () => {
        const parent = tab.closest('.panel-section');
        if (parent) {
          parent.querySelectorAll('.effect-tab').forEach(t => t.classList.remove('active'));
          tab.classList.add('active');
        }
      });
    });

    document.querySelectorAll('.effect-item').forEach(item => {
        eventManager.on(item, 'click', () => {
            const effectId = (item as HTMLElement).dataset.effectId;
            console.log(`Effect selected: ${effectId}`);
        });
    });
}

function populateShapeGrid(category: string = 'basic') {
  const shapeGrid = document.getElementById('shapeGrid');
  if (!shapeGrid) return;

  shapeGrid.innerHTML = '';
  const shapes = Array.from(shapeRegistry.values()).filter(
    shape => shape.category === category
  );

  shapes.forEach(shape => {
    const shapeItem = document.createElement('div');
    shapeItem.className = `shape-item ${stateManager.getState().settings.currentShapeId === shape.id ? 'active' : ''}`;
    shapeItem.dataset.shapeId = shape.id;
    shapeItem.innerHTML = `
      <div class="shape-preview">${shape.preview}</div>
      <div class="shape-name">${shape.name}</div>
    `;
    shapeGrid.appendChild(shapeItem);
  });
}

function setupShapeSelector() {
  const shapeTabs = document.querySelectorAll('.shape-tab');
  const shapeGrid = document.getElementById('shapeGrid');

  function updateShapeSpecificControlsVisibility(shapeId: string) {
    // Hide all shape-specific control groups first
    document.querySelectorAll('.shape-specific-control').forEach(controlGroup => {
      (controlGroup as HTMLElement).style.display = 'none';
    });

    // Show controls relevant to the selected shape
    const controlsToShow = document.querySelectorAll(`.shape-specific-control[data-shape-id="${shapeId}"]`);
    controlsToShow.forEach(controlGroup => {
      (controlGroup as HTMLElement).style.display = 'contents';
    });

    const folderControls = document.getElementById('folderShapeControls');
    const taperAmountControl = document.getElementById('taperAmountControl');
    if (shapeId === 'folder') {
      if (folderControls) folderControls.style.display = 'contents';
      if (taperAmountControl) taperAmountControl.style.display = 'block';
    } else {
      if (folderControls) folderControls.style.display = 'none';
      if (taperAmountControl) taperAmountControl.style.display = 'none';
    }
  }

  shapeTabs.forEach(tab => {
    eventManager.on(tab, 'click', () => {
      shapeTabs.forEach(t => t.classList.remove('active'));
      tab.classList.add('active');
      const category = (tab as HTMLElement).dataset.category;
      if (category) {
        populateShapeGrid(category);
      }
    });
  });

  if (shapeGrid) {
    eventManager.on(shapeGrid, 'click', e => {
      const target = (e.target as HTMLElement).closest('.shape-item');
      if (target) {
        const shapeId = (target as HTMLElement).dataset.shapeId;
        if (shapeId) {
          stateManager.updateSettings({ currentShapeId: shapeId });
          drawIcon();
          shapeGrid.querySelectorAll('.shape-item').forEach(item => {
            item.classList.remove('active');
          });
          target.classList.add('active');
          updateShapeSpecificControlsVisibility(shapeId);
        }
      }
    });
  }

  populateShapeGrid();
  updateShapeSpecificControlsVisibility(stateManager.getState().settings.currentShapeId);
}

export function cleanupListeners(): void {
  eventManager.dispose();
}

export function initializeApp() {
  console.log('🚀 Initializing application...');
  console.log("Available shapes at listeners startup:", Array.from(shapeRegistry.keys()));

  // Initialize History Manager
  historyManager.initialize();

  updateControlsFromState();
  updateCustomPresetsUI();
  setupGradientControls();
  ['front', 'back', 'border'].forEach((type) => renderGradientStopsUI(type));
  // Note: Shadow toggle is initialized by main.ts (initShadowToggle)

  setupHarmonyControls();
  setupGeminiApiControls();
  drawIcon();
  initCollapsibleMenus();
  setupMaterialRipple();
  setupInteractiveElementAnimations();
  setupFormInputAnimations();
  setupFileHandling();
  setupGenerateButton();
  setupControlListeners();
  setupPresetListeners();
  setupEnhancedFeatures();

  // Register Enhanced Keyboard Shortcuts
  console.log('Setting up enhanced keyboard shortcuts...');
  // The manager is instantiated and registers defaults automatically.
  // We can add more if needed.
  keyboardManager.register({
    keys: 'Ctrl+S',
    description: 'Save current settings as preset',
    action: () => saveCurrentAsPreset(),
    category: 'Presets'
  });

  keyboardManager.register({
    keys: 'Ctrl+D',
    description: 'Download icon',
    action: () => downloadIcon(),
    category: 'Export'
  });

  keyboardManager.register({
    keys: 'Ctrl+R',
    description: 'Randomize colors',
    action: () => randomizeColors(),
    category: 'Colors'
  });

  keyboardManager.register({
    keys: 'Ctrl+C',
    description: 'Copy settings to clipboard',
    action: () => copySettings(),
    category: 'Settings',
    global: false
  });

  keyboardManager.register({
    keys: 'Ctrl+V',
    description: 'Paste settings from clipboard',
    action: () => pasteSettings(),
    category: 'Settings',
    global: false
  });

  keyboardManager.register({
    keys: 'Ctrl+Z',
    description: 'Undo last action',
    action: () => historyManager.undo(),
    category: 'History',
    global: true
  });

  keyboardManager.register({
    keys: 'Ctrl+Y',
    description: 'Redo last action',
    action: () => historyManager.redo(),
    category: 'History',
    global: true
  });

   for (let i = 1; i <= 9; i++) {
      keyboardManager.register({
        keys: `${i}`,
        description: `Load preset ${i}`,
        action: () => loadPreset(i - 1),
        category: 'Presets',
        global: true
      });
    }

  updateCanvasSize();
  window.addEventListener('resize', updateCanvasSize);
  enhanceAccessibility();
  setupCreativeEffectsListeners();
  setupShapeSelector();

  console.log('🚀 Advanced folder icon maker loaded with enhanced features!');
}
