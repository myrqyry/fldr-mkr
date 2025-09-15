// Event handlers and listeners
import { updateControlsFromState, drawFolderIcon, showCanvas, hideCanvas, settings, loadedImage, loadedImageBase64, handleFile, canvas, canvasPlaceholder, canvasOverlay, downloadButton, dropZone, imageInput, fileNameDisplay, resetLoadedImage, resetTransformValues } from './dom.js';
import { renderGradientStopsUI, updateGradientPreview } from './gradients.js';
import { renderShadowControls } from './shadow.js';
import { updateCustomPresetsUI, loadPreset, saveCurrentAsPreset } from './presets.js';
import { loadSettings, saveSettings, copyToClipboard, debounce, setMessage } from './utils.js';
import { setupHarmonyControls } from './harmony.js';
import { setupGeminiApiControls, suggestColorsFromImage, isGeminiApiKeyConfigured } from './gemini-api.js';

// Setup shadow toggle functionality
function setupShadowToggle() {
    console.log('🔧 Setting up shadow toggle...');
    
    const toggle = document.getElementById('shadowToggle');
    if (!toggle) {
        console.error('❌ Shadow toggle element not found!');
        return;
    }
    
    // Set initial state
    toggle.checked = settings.dropShadowEnabled;

    // Helper to update state
    function setShadowEnabled(val) {
        settings.dropShadowEnabled = val;
        toggle.checked = val;
        saveSettings();
        renderShadowControls();
        drawFolderIcon();
        console.log(`🔔 Shadow ${val ? 'enabled' : 'disabled'}`);
    }

    // Add event listener
    toggle.addEventListener('change', () => {
        setShadowEnabled(toggle.checked);
    });
    
    console.log('✅ Shadow toggle setup complete');
}

// Setup gradient control listeners for HTML sliders
export function setupGradientControls() {
    console.log('🔧 Setting up gradient control listeners...');
    
    // Setup gradient angle, spread and offset sliders for each gradient section
    ['front', 'back', 'border'].forEach(type => {
        const angleSlider = document.getElementById(`${type}GradientAngle`);
        const spreadSlider = document.getElementById(`${type}GradientSpread`);
        const offsetSlider = document.getElementById(`${type}GradientOffsetY`);
        
        if (angleSlider) {
            angleSlider.addEventListener('input', () => {
                document.getElementById(`${type}GradientAngleValue`).textContent = angleSlider.value + '°';
                settings[`${type}GradientAngle`] = parseInt(angleSlider.value);
                updateGradientPreview(type); // Update preview immediately
                saveSettings();
                drawFolderIcon();
            });
        }
        
        if (spreadSlider) {
            spreadSlider.addEventListener('input', () => {
                document.getElementById(`${type}GradientSpreadValue`).textContent = spreadSlider.value + '%';
                settings[`${type}GradientSpread`] = parseInt(spreadSlider.value);
                updateGradientPreview(type); // Update preview immediately
                saveSettings();
                drawFolderIcon();
            });
        }
        
        if (offsetSlider) {
            offsetSlider.addEventListener('input', () => {
                document.getElementById(`${type}GradientOffsetYValue`).textContent = offsetSlider.value + 'px';
                settings[`${type}GradientOffsetY`] = parseInt(offsetSlider.value);
                updateGradientPreview(type); // Update preview immediately
                saveSettings();
                drawFolderIcon();
            });
        }
    });
    
    // Initialize all gradient previews
    setupGradientPreviews();
    
    console.log('✅ Gradient control listeners setup complete');
}

// Function to initialize all gradient previews
function setupGradientPreviews() {
    console.log('🔧 Setting up gradient previews...');
    ['front', 'back', 'border'].forEach(type => {
        updateGradientPreview(type);
    });
    console.log('✅ Gradient previews setup complete');
}

function initCollapsibleMenus() {
    console.log('🔧 Initializing collapsible menus...');
    
    // Multiple attempts to ensure DOM is ready
    let attempts = 0;
    const maxAttempts = 5;
    
    function attemptInit() {
        attempts++;
        console.log(`Attempt ${attempts}/${maxAttempts} to initialize collapsibles...`);
        
        const collapsibles = document.querySelectorAll('.collapsible');
        console.log(`Found ${collapsibles.length} collapsible elements`);
        
        if (collapsibles.length === 0) {
            console.warn('⚠️ No collapsible elements found!');
            
            // Check what elements DO exist
            const allButtons = document.querySelectorAll('button');
            console.log(`Found ${allButtons.length} button elements total`);
            
            const classContainingCollaps = document.querySelectorAll('[class*="collaps"]');
            console.log(`Found ${classContainingCollaps.length} elements with 'collaps' in class name`);
            
            if (attempts < maxAttempts) {
                console.log(`Retrying in 500ms... (attempt ${attempts + 1}/${maxAttempts})`);
                setTimeout(attemptInit, 500);
                return;
            } else {
                console.error('❌ Failed to find collapsible elements after all attempts!');
                return;
            }
        }
        
        // Success - set up event listeners
        collapsibles.forEach((coll, index) => {
            console.log(`Setting up collapsible ${index + 1}:`, coll.textContent.trim());
            console.log(`  Classes: ${coll.className}`);
            console.log(`  Next sibling: ${coll.nextElementSibling ? coll.nextElementSibling.className : 'none'}`);
            
            coll.addEventListener('click', function() {
                console.log('🖱️ Collapsible clicked:', this.textContent.trim());
                
                // Toggle active class on the button
                this.classList.toggle('active');
                console.log('Button active state:', this.classList.contains('active'));
                
                // Get the content panel
                const content = this.nextElementSibling;
                
                if (!content) {
                    console.error('❌ No content panel found for collapsible:', this.textContent.trim());
                    return;
                }
                
                console.log('Content element classes:', content.className);
                
                // SIMPLE TOGGLE: Just toggle the active class on content
                const wasActive = content.classList.contains('active');
                content.classList.toggle('active');
                const isActive = content.classList.contains('active');
                
                console.log(`✅ Toggled content panel. Was: ${wasActive}, Now: ${isActive}`);
            });
        });
        
        // Shadow section is now collapsed by default for cleaner UI
        // const shadowButton = document.querySelector('.collapsible.settings-shadow');
        // const shadowContent = document.querySelector('.collapsible-content.settings-shadow-content');
        // if (shadowButton && shadowContent) {
        //     // Open the shadow section by default
        //     shadowContent.style.display = 'block';
        //     shadowButton.classList.add('active');
        //     shadowButton.classList.add('active');
        //     shadowContent.classList.add('active');
        //     console.log('✅ Shadow section opened by default');
        // }
        
        console.log('✅ Collapsible menu initialization complete!');
    }
    
    // Start first attempt immediately
    attemptInit();
}



// --- Move all event listeners from script.js here ---

// Event Listeners for file input and dropzone
export function setupFileHandling() {
    if (imageInput) {
        imageInput.addEventListener('change', (event) => {
            setMessage(''); 
            resetLoadedImage();
            downloadButton.disabled = true;
            hideCanvas(); 
            const file = event.target.files[0];
            if (file) { 
                handleFile(file);
                // Update AI Colors button state after image processing
                setTimeout(() => updateAIColorsButtonState(), 100);
            } else { 
                fileNameDisplay.textContent = 'No file chosen';
                updateAIColorsButtonState();
            }
        });
    }

    if (dropZone) {
        ['dragenter', 'dragover', 'dragleave', 'drop'].forEach(eventName => {
            dropZone.addEventListener(eventName, (e) => { e.preventDefault(); e.stopPropagation(); }, false);
        });
        ['dragenter', 'dragover'].forEach(eventName => {
            dropZone.addEventListener(eventName, () => { 
                dropZone.classList.add('dragover');
                if (canvasOverlay && !canvas.classList.contains('hidden')) {
                    canvasOverlay.style.opacity = '1';
                }
            }, false);
        });
        ['dragleave', 'drop'].forEach(eventName => {
            dropZone.addEventListener(eventName, () => { 
                dropZone.classList.remove('dragover');
                if (canvasOverlay) {
                    canvasOverlay.style.opacity = '0';
                }
            }, false);
        });
        dropZone.addEventListener('drop', (event) => {
            setMessage(''); 
            resetLoadedImage();
            downloadButton.disabled = true;
            hideCanvas();
            const files = event.dataTransfer.files;
            if (files.length > 0) {
                handleFile(files[0]);
                // Update AI Colors button state after image processing
                setTimeout(() => updateAIColorsButtonState(), 100);
                try { 
                    imageInput.files = files; 
                } catch(e) { 
                    console.warn("Could not set input files property directly for drag and drop."); 
                }
            } else { 
                fileNameDisplay.textContent = 'No file chosen';
                updateAIColorsButtonState();
            }
        }, false);
        dropZone.addEventListener('click', (e) => { 
            if (e.target !== imageInput && !e.target.closest('button')) { 
                imageInput.click(); 
            } 
        });
    }
}

// Generic Control Listeners for non-color controls
function setupSimpleSliderListener(sliderId, valueDisplayId, settingKey, isPercent = false) {
    const slider = document.getElementById(sliderId);
    const valueDisplay = document.getElementById(valueDisplayId);
    if (slider && valueDisplay) {
        slider.addEventListener('input', () => {
            valueDisplay.textContent = slider.value;
            settings[settingKey] = isPercent ? parseInt(slider.value) / 100 : parseInt(slider.value);
            saveSettings();
            drawFolderIcon();
        });
    }
}

export function setupControlListeners() {
    // Shape controls
    setupSimpleSliderListener('strokeWidthSlider', 'strokeWidthValue', 'borderWidth');
    setupSimpleSliderListener('cornerRadiusSlider', 'cornerRadiusValue', 'cornerRadius');
    setupSimpleSliderListener('taperAmountSlider', 'taperAmountValue', 'taperAmount');
    setupSimpleSliderListener('frontOffsetYSlider', 'frontOffsetYValue', 'frontPartOffsetY');
    setupSimpleSliderListener('tabWidthSlider', 'tabWidthValue', 'dynamicTabWidth');
    setupSimpleSliderListener('tabOffsetSlider', 'tabOffsetValue', 'dynamicTabOffset');
    
    // Image & Effects controls
    setupSimpleSliderListener('imageOpacitySlider', 'imageOpacityValue', 'currentImageOpacity', true);
    setupSimpleSliderListener('highlightStrengthSlider', 'highlightStrengthValue', 'highlightStrength', true);
    
    // Image Adjustment controls (blur, brightness, contrast, saturation)
    setupSimpleSliderListener('imageBlurSlider', 'imageBlurValue', 'imageBlur');
    setupSimpleSliderListener('imageBrightnessSlider', 'imageBrightnessValue', 'imageBrightness');
    setupSimpleSliderListener('imageContrastSlider', 'imageContrastValue', 'imageContrast');
    setupSimpleSliderListener('imageSaturationSlider', 'imageSaturationValue', 'imageSaturation');
    
    // Image Transform Controls
    setupSimpleSliderListener('imageScaleXSlider', 'imageScaleXValue', 'imageScaleX');
    setupSimpleSliderListener('imageScaleYSlider', 'imageScaleYValue', 'imageScaleY');
    setupSimpleSliderListener('imageOffsetXSlider', 'imageOffsetXValue', 'imageOffsetX');
    setupSimpleSliderListener('imageOffsetYSlider', 'imageOffsetYValue', 'imageOffsetY');
    setupSimpleSliderListener('imageSkewXSlider', 'imageSkewXValue', 'imageSkewX');
    setupSimpleSliderListener('imageSkewYSlider', 'imageSkewYValue', 'imageSkewY');
    setupSimpleSliderListener('imageSkewZSlider', 'imageSkewZValue', 'imageSkewZ');
    setupSimpleSliderListener('imageRotationSlider', 'imageRotationValue', 'imageRotation');
    
    // Shadow controls
    setupSimpleSliderListener('shadowBlurSlider', 'shadowBlurValue', 'shadowBlur');
    setupSimpleSliderListener('shadowOffsetXSlider', 'shadowOffsetXValue', 'shadowOffsetX');
    setupSimpleSliderListener('shadowOffsetYSlider', 'shadowOffsetYValue', 'shadowOffsetY');
    setupSimpleSliderListener('shadowOpacitySlider', 'shadowOpacityValue', 'shadowOpacity', true);

    // Select and checkbox controls
    const imageFitSelect = document.getElementById('imageFitSelect');
    const blendModeSelect = document.getElementById('blendModeSelect');
    const shadowColorPicker = document.getElementById('shadowColorPicker');

    [imageFitSelect, blendModeSelect, shadowColorPicker].forEach(el => {
        if(el) {
            const eventType = (el.tagName === 'SELECT' || el.type === 'checkbox') ? 'change' : 'input';
            el.addEventListener(eventType, () => {
                if (el.id === 'imageFitSelect') settings.imageFit = el.value;
                else if (el.id === 'blendModeSelect') settings.currentBlendMode = el.value;
                else if (el.id === 'shadowColorPicker') settings.shadowColor = el.value;
                saveSettings();
                drawFolderIcon();
            });
        }
    });
}

export function setupPresetListeners() {
    const presetSelect = document.getElementById('presetSelect');
    const loadPresetButton = document.getElementById('loadPresetButton');
    const savePresetButton = document.getElementById('savePresetButton');

    if (presetSelect) {
        presetSelect.addEventListener('change', () => {
            if (loadPresetButton) {
                loadPresetButton.disabled = !presetSelect.value;
            }
        });
    }

    if (loadPresetButton) {
        loadPresetButton.addEventListener('click', () => {
            if (presetSelect && presetSelect.value) {
                loadPreset(presetSelect.value);
            } else {
                setMessage('Please select a preset to load.', 'default');
            }
        });
    }

    if (savePresetButton) {
        savePresetButton.addEventListener('click', () => {
            saveCurrentAsPreset();
        });
    }
}

export function setupEnhancedFeatures() {
    // Quick Actions Functions
    function randomizeColors() {
        const generateRandomColor = () => '#' + Math.floor(Math.random()*16777215).toString(16).padStart(6, '0');
        settings.frontGradientStops = [generateRandomColor(), generateRandomColor()];
        settings.backGradientStops = [generateRandomColor(), generateRandomColor()];
        settings.borderGradientStops = [generateRandomColor(), generateRandomColor()];
        updateControlsFromState();
        ['front', 'back', 'border'].forEach(renderGradientStopsUI);
        drawFolderIcon();
        setMessage('🎨 Colors randomized!', 'success');
    }

    async function suggestColorsFromImageButton() {
        try {
            // Check if API key is configured
            if (!isGeminiApiKeyConfigured()) {
                setMessage('❌ Please configure your Gemini API key in the Advanced section first.', 'error');
                return;
            }

            // Check if image is loaded
            if (!loadedImageBase64) {
                setMessage('❌ Please load an image first to get AI color suggestions.', 'error');
                return;
            }

            // Show loading state
            const button = document.getElementById('suggestColorsFromImageButton');
            const originalText = button.innerHTML;
            button.disabled = true;
            button.innerHTML = '<span class="relative z-10">🔄 Analyzing...</span>';
            
            setMessage('🤖 AI is analyzing your image for color suggestions...', 'info');

            // Get color suggestions from Gemini API
            const imageData = `data:image/jpeg;base64,${loadedImageBase64}`;
            const suggestedColors = await suggestColorsFromImage(imageData);

            if (suggestedColors && suggestedColors.length >= 4) {
                // Apply the suggested colors to gradients
                // Use first 2 colors for front gradient
                settings.frontGradientStops = [suggestedColors[0], suggestedColors[1]];
                
                // Use next 2 colors for back gradient  
                settings.backGradientStops = [suggestedColors[2], suggestedColors[3]];
                
                // Use the most vibrant color for border (or first color if only 4 total)
                settings.borderGradientStops = [suggestedColors[4] || suggestedColors[0]];

                // Update UI and redraw
                updateControlsFromState();
                ['front', 'back', 'border'].forEach(renderGradientStopsUI);
                drawFolderIcon();
                
                setMessage(`✨ Applied ${suggestedColors.length} AI-suggested colors to your folder icon!`, 'success');
            } else {
                setMessage('⚠️ AI returned fewer colors than expected. Please try again.', 'warning');
            }

        } catch (error) {
            console.error('Error getting AI color suggestions:', error);
            let errorMessage = '❌ Failed to get AI color suggestions: ';
            
            if (error.message.includes('API key')) {
                errorMessage += 'Please check your API key configuration.';
            } else if (error.message.includes('quota') || error.message.includes('limit')) {
                errorMessage += 'API quota exceeded. Please try again later.';
            } else if (error.message.includes('Invalid response')) {
                errorMessage += 'AI returned unexpected format. Please try again.';
            } else {
                errorMessage += error.message || 'Unknown error occurred.';
            }
            
            setMessage(errorMessage, 'error');
        } finally {
            // Restore button state
            const button = document.getElementById('suggestColorsFromImageButton');
            button.disabled = false;
            button.innerHTML = '<span class="relative z-10">✨ AI Colors</span>';
        }
    }

    function resetToDefault() {
        if (confirm('Reset all settings to default? This will clear your current configuration.')) {
            // Reset to defaults
            Object.assign(settings, {
                borderWidth: 3, cornerRadius: 20, taperAmount: 15, frontPartOffsetY: 8,
                dynamicTabWidth: 180, dynamicTabOffset: 25,
                frontGradientStops: ['#45475a', '#585b70'], frontGradientAngle: 135,
                backGradientStops: ['#313244', '#45475a'], backGradientAngle: 315,
                borderGradientStops: ['#cba6f7'], borderGradientAngle: 0,
                highlightStrength: 0.3, currentImageOpacity: 0.8, imageFit: 'cover',
                currentBlendMode: 'soft-light',
                dropShadowEnabled: false, shadowColor: '#000000', shadowBlur: 10,
                shadowOffsetX: 2, shadowOffsetY: 4, shadowOpacity: 0.3
            });
            updateControlsFromState();
            ['front', 'back', 'border'].forEach(renderGradientStopsUI);
            renderShadowControls();
            drawFolderIcon();
            setMessage('🔄 Reset to defaults!', 'success');
        }
    }

    function copySettings() {
        try {
            const settingsJSON = JSON.stringify(settings, null, 2);
            copyToClipboard(settingsJSON);
        } catch (error) {
            setMessage('❌ Failed to copy settings.', 'error');
        }
    }

    async function pasteSettings() {
        try {
            const text = await navigator.clipboard.readText();
            const newSettings = JSON.parse(text);
            Object.assign(settings, newSettings);
            updateControlsFromState();
            ['front', 'back', 'border'].forEach(renderGradientStopsUI);
            renderShadowControls();
            drawFolderIcon();
            setMessage('📋 Settings pasted!', 'success');
        } catch (error) {
            setMessage('❌ Invalid settings data in clipboard.', 'error');
        }
    }

    // Enhanced Features Event Listeners
    const randomizeColorsBtn = document.getElementById('randomizeColorsBtn');
    const suggestColorsBtn = document.getElementById('suggestColorsFromImageButton');
    const resetToDefaultBtn = document.getElementById('resetToDefaultBtn');
    const copySettingsBtn = document.getElementById('copySettingsBtn');
    const pasteSettingsBtn = document.getElementById('pasteSettingsBtn');
    const resetTransformBtn = document.getElementById('resetTransformBtn');

    if (randomizeColorsBtn) randomizeColorsBtn.addEventListener('click', randomizeColors);
    if (suggestColorsBtn) suggestColorsBtn.addEventListener('click', suggestColorsFromImageButton);
    if (resetToDefaultBtn) resetToDefaultBtn.addEventListener('click', resetToDefault);
    if (copySettingsBtn) copySettingsBtn.addEventListener('click', copySettings);
    if (pasteSettingsBtn) pasteSettingsBtn.addEventListener('click', pasteSettings);
    if (resetTransformBtn) resetTransformBtn.addEventListener('click', resetTransformValues);
    if (downloadButton) downloadButton.addEventListener('click', downloadIcon);

    updateAIColorsButtonState();
}

// Update AI Colors button state based on image loading and API key configuration
export function updateAIColorsButtonState() {
    const suggestColorsBtn = document.getElementById('suggestColorsFromImageButton');
    if (!suggestColorsBtn) return;
    
    const hasImage = !!loadedImageBase64;
    const hasApiKey = isGeminiApiKeyConfigured();
    
    if (hasImage && hasApiKey) {
        suggestColorsBtn.disabled = false;
        suggestColorsBtn.title = 'Get AI-powered color suggestions from your image';
    } else if (!hasImage && !hasApiKey) {
        suggestColorsBtn.disabled = true;
        suggestColorsBtn.title = 'Load an image and configure Gemini API key to enable AI color suggestions';
    } else if (!hasImage) {
        suggestColorsBtn.disabled = true;
        suggestColorsBtn.title = 'Load an image to enable AI color suggestions';
    } else if (!hasApiKey) {
        suggestColorsBtn.disabled = true;
        suggestColorsBtn.title = 'Configure Gemini API key in Advanced section to enable AI color suggestions';
    }
}

// Listen for Gemini API key changes to update button state
window.addEventListener('geminiApiKeyChanged', updateAIColorsButtonState);

// Enhanced keyboard shortcuts
export function setupKeyboardShortcuts() {
    document.addEventListener('keydown', (e) => {
        // Only trigger if not typing in an input
        if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA') return;
        
        if (e.ctrlKey || e.metaKey) {
            switch (e.key) {
                case 's':
                    e.preventDefault();
                    saveCurrentAsPreset();
                    break;
                case 'd':
                    e.preventDefault();
                    // Enhanced export would need to be implemented
                    if (downloadButton && !downloadButton.disabled) {
                        downloadButton.click();
                    }
                    break;
                case 'r':
                    e.preventDefault();
                    // Trigger randomize colors
                    const randomizeBtn = document.getElementById('randomizeColorsBtn');
                    if (randomizeBtn) randomizeBtn.click();
                    break;
                case 'z':
                    e.preventDefault();
                    // Trigger reset to default
                    const resetBtn = document.getElementById('resetToDefaultBtn');
                    if (resetBtn) resetBtn.click();
                    break;
                case 'c':
                    e.preventDefault();
                    // Trigger copy settings
                    const copyBtn = document.getElementById('copySettingsBtn');
                    if (copyBtn) copyBtn.click();
                    break;
                case 'v':
                    e.preventDefault();
                    // Trigger paste settings
                    const pasteBtn = document.getElementById('pasteSettingsBtn');
                    if (pasteBtn) pasteBtn.click();
                    break;
            }
        }
        
        // Number keys for quick presets
        if (e.key >= '1' && e.key <= '9') {
            const presetIndex = parseInt(e.key) - 1;
            const presetSelect = document.getElementById('presetSelect');
            if (presetSelect && presetSelect.options[presetIndex + 1]) { // +1 to skip the first "Select preset" option
                presetSelect.selectedIndex = presetIndex + 1;
                loadPreset(presetSelect.value);
            }
        }
    });
}

// Update canvas size based on screen size
function updateCanvasSize() {
    const canvas = document.getElementById('outputCanvas');
    const placeholder = document.getElementById('canvasPlaceholder');
    const overlay = document.getElementById('canvasOverlay');
    
    if (!canvas || !placeholder) return;
    
    let width, height;
    if (window.innerWidth <= 640) {
        width = 240; height = 210;
    } else if (window.innerWidth <= 1279) {
        width = 280; height = 245;
    } else if (window.innerWidth >= 1280) {
        width = 400; height = 320;
    } else {
        width = 320; height = 280;
    }
    
    // Update canvas size
    canvas.width = Math.floor(width);
    canvas.height = Math.floor(height);
    
    // Update CSS sizing
    canvas.style.width = `${Math.floor(width)}px`;
    canvas.style.height = `${Math.floor(height)}px`;
    placeholder.style.width = `${Math.floor(width)}px`;
    placeholder.style.height = `${Math.floor(height)}px`;
    if (overlay) {
        overlay.style.width = `${Math.floor(width)}px`;
        overlay.style.height = `${Math.floor(height)}px`;
    }
    
    // Redraw if canvas is visible and has content
    if (!canvas.classList.contains('hidden') && loadedImage) {
        setTimeout(() => drawFolderIcon(), 100);
    }
}

// Enhanced accessibility features
function enhanceAccessibility() {
    // Add ARIA labels to controls
    const controls = document.querySelectorAll('input, button, select');
    controls.forEach(control => {
        if (!control.getAttribute('aria-label') && !control.getAttribute('aria-labelledby')) {
            const label = control.previousElementSibling?.textContent || 
                         control.parentElement?.textContent || 
                         control.title || 
                         control.placeholder;
            if (label) {
                control.setAttribute('aria-label', label.trim());
            }
        }
    });
    
    // Add focus indicators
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

// Download function to handle icon download
function downloadIcon() {
    const downloadSize = document.getElementById('downloadSize');
    const downloadLink = document.getElementById('downloadLink');
    const canvas = document.getElementById('outputCanvas');
    
    if (!canvas || !downloadLink) {
        setMessage('❌ No icon to download. Please generate an icon first.', 'error');
        return;
    }
    
    // Check if canvas has content
    const ctx = canvas.getContext('2d');
    const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
    const hasContent = imageData.data.some(pixel => pixel !== 0);
    
    if (!hasContent) {
        setMessage('❌ No icon to download. Please generate an icon first.', 'error');
        return;
    }
    
    try {
        // Get selected download size
        const baseSize = parseInt(downloadSize?.value || '512');
        
        // Calculate aspect ratio preserving dimensions
        const originalWidth = canvas.width;
        const originalHeight = canvas.height;
        const aspectRatio = originalWidth / originalHeight;
        
        let downloadWidth, downloadHeight;
        if (aspectRatio >= 1) {
            // Wider than tall - fit to width
            downloadWidth = baseSize;
            downloadHeight = Math.round(baseSize / aspectRatio);
        } else {
            // Taller than wide - fit to height
            downloadHeight = baseSize;
            downloadWidth = Math.round(baseSize * aspectRatio);
        }
        
        // For high-resolution output, use the canvas directly if it's already high-res
        // or create a super-high-res version for maximum quality
        const downloadCanvas = document.createElement('canvas');
        const scaleFactor = Math.max(downloadWidth / originalWidth, downloadHeight / originalHeight);
        
        if (scaleFactor <= 1) {
            // Downsizing - use the original high-res canvas and scale down with high quality
            downloadCanvas.width = downloadWidth;
            downloadCanvas.height = downloadHeight;
            const downloadCtx = downloadCanvas.getContext('2d');
            
            // Maximum quality settings for downscaling
            downloadCtx.imageSmoothingEnabled = true;
            downloadCtx.imageSmoothingQuality = 'high';
            downloadCtx.drawImage(canvas, 0, 0, downloadWidth, downloadHeight);
        } else {
            // Upscaling - create an even higher resolution version
            const superScale = Math.ceil(scaleFactor * 2); // Extra quality for upscaling
            const superWidth = originalWidth * superScale;
            const superHeight = originalHeight * superScale;
            
            // Create super high-res canvas
            const superCanvas = document.createElement('canvas');
            superCanvas.width = superWidth;
            superCanvas.height = superHeight;
            const superCtx = superCanvas.getContext('2d');
            
            // Copy and enhance the current settings for super high-res rendering
            superCtx.imageSmoothingEnabled = true;
            superCtx.imageSmoothingQuality = 'high';
            superCtx.scale(superScale, superScale);
            superCtx.drawImage(canvas, 0, 0);
            
            // Now scale down to final size with maximum quality
            downloadCanvas.width = downloadWidth;
            downloadCanvas.height = downloadHeight;
            const downloadCtx = downloadCanvas.getContext('2d');
            downloadCtx.imageSmoothingEnabled = true;
            downloadCtx.imageSmoothingQuality = 'high';
            downloadCtx.drawImage(superCanvas, 0, 0, downloadWidth, downloadHeight);
        }
        
        // Convert to blob and download
        downloadCanvas.toBlob((blob) => {
            if (blob) {
                const url = URL.createObjectURL(blob);
                downloadLink.href = url;
                downloadLink.download = `folder-icon-${downloadWidth}x${downloadHeight}.png`;
                downloadLink.click();
                
                // Clean up the object URL after a short delay
                setTimeout(() => URL.revokeObjectURL(url), 100);
                
                setMessage(`✅ Icon downloaded as ${downloadWidth}x${downloadHeight} PNG!`, 'success');
            } else {
                setMessage('❌ Failed to generate download file.', 'error');
            }
        }, 'image/png', 1.0);
        
    } catch (error) {
        console.error('Download error:', error);
        setMessage('❌ Failed to download icon.', 'error');
    }
}

document.addEventListener('DOMContentLoaded', () => {
    console.log('🚀 DOMContentLoaded event fired!');
    
    try {
        console.log('Loading settings...');
        loadSettings();
        console.log('✅ Settings loaded');
    } catch (e) {
        console.error('❌ Error loading settings:', e.message);
    }
    
    try {
        console.log('Updating controls from state...');
        updateControlsFromState();
        console.log('✅ Controls updated');
    } catch (e) {
        console.error('❌ Error updating controls:', e.message);
    }
    
    try {
        console.log('Updating custom presets UI...');
        updateCustomPresetsUI();
        console.log('✅ Custom presets UI updated');
    } catch (e) {
        console.error('❌ Error updating custom presets UI:', e.message);
    }
    
    try {
        console.log('Setting up gradient controls...');
        setupGradientControls();
        console.log('✅ Gradient controls setup complete');
    } catch (e) {
        console.error('❌ Error setting up gradient controls:', e.message);
    }
    
    try {
        console.log('Rendering gradient stops UI...');
        ['front', 'back', 'border'].forEach(type => renderGradientStopsUI(type));
        console.log('✅ Gradient stops UI rendered');
    } catch (e) {
        console.error('❌ Error rendering gradient stops UI:', e.message);
    }
    
    try {
        console.log('Initializing shadow controls...');
        setupShadowToggle(); // Use local function instead of importing one
        renderShadowControls();
        console.log('✅ Shadow controls initialized');
    } catch (e) {
        console.error('❌ Error initializing shadow controls:', e.message);
    }
    
    try {
        console.log('Setting up color harmony controls...');
        setupHarmonyControls();
        console.log('✅ Color harmony controls setup complete');
    } catch (e) {
        console.error('❌ Error setting up color harmony controls:', e.message);
    }
    
    try {
        console.log('Setting up Gemini API controls...');
        setupGeminiApiControls();
        console.log('✅ Gemini API controls setup complete');
    } catch (e) {
        console.error('❌ Error setting up Gemini API controls:', e.message);
    }
    
    try {
        console.log('Drawing folder icon...');
        drawFolderIcon();
        console.log('✅ Folder icon drawn');
    } catch (e) {
        console.error('❌ Error drawing folder icon:', e.message);
    }
    
    try {
        console.log('Initializing collapsible menus...');
        initCollapsibleMenus();
        console.log('✅ Collapsible menus initialized');
    } catch (e) {
        console.error('❌ Error initializing collapsible menus:', e.message);
    }
    
    // Setup all event listeners
    try {
        console.log('Setting up file handling...');
        setupFileHandling();
        console.log('✅ File handling setup complete');
    } catch (e) {
        console.error('❌ Error setting up file handling:', e.message);
    }
    
    try {
        console.log('Setting up control listeners...');
        setupControlListeners();
        console.log('✅ Control listeners setup complete');
    } catch (e) {
        console.error('❌ Error setting up control listeners:', e.message);
    }
    
    try {
        console.log('Setting up preset listeners...');
        setupPresetListeners();
        console.log('✅ Preset listeners setup complete');
    } catch (e) {
        console.error('❌ Error setting up preset listeners:', e.message);
    }
    
    try {
        console.log('Setting up enhanced features...');
        setupEnhancedFeatures();
        console.log('✅ Enhanced features setup complete');
    } catch (e) {
        console.error('❌ Error setting up enhanced features:', e.message);
    }
    
    try {
        console.log('Setting up keyboard shortcuts...');
        setupKeyboardShortcuts();
        console.log('✅ Keyboard shortcuts setup complete');
    } catch (e) {
        console.error('❌ Error setting up keyboard shortcuts:', e.message);
    }
    
    // Setup responsive canvas and accessibility
    try {
        console.log('Updating canvas size...');
        updateCanvasSize();
        window.addEventListener('resize', updateCanvasSize);
        console.log('✅ Canvas size setup complete');
    } catch (e) {
        console.error('❌ Error updating canvas size:', e.message);
    }
    
    try {
        console.log('Enhancing accessibility...');
        enhanceAccessibility();
        console.log('✅ Accessibility enhanced');
    } catch (e) {
        console.error('❌ Error enhancing accessibility:', e.message);
    }
    
    console.log('🚀 Advanced folder icon maker loaded with enhanced features!');
    console.log('💡 Keyboard shortcuts:');
    console.log('   Ctrl+S: Save preset');
    console.log('   Ctrl+D: Download');
    console.log('   Ctrl+R: Randomize');
    console.log('   Ctrl+Z: Reset');
    console.log('   Ctrl+C: Copy settings');
    console.log('   Ctrl+V: Paste settings');
    console.log('   1-9: Load preset');
});
