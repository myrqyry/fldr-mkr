// DOM Element References
// All DOM element selections in one place for better maintainability
// File Input and Display
export const imageInput = document.getElementById('imageInput');
export const fileNameDisplay = document.getElementById('fileName');
export const canvas = document.getElementById('outputCanvas');
export const messageArea = document.getElementById('messageArea');
export const canvasPlaceholder = document.getElementById('canvasPlaceholder');
export const canvasOverlay = document.getElementById('canvasOverlay');
export const dropZone = document.getElementById('dropZone');
// Download Controls
export const downloadButton = document.getElementById('downloadButton');
export const downloadButtonText = document.getElementById('downloadButtonText');
export const downloadSpinner = document.getElementById('downloadSpinner');
export const downloadSize = document.getElementById('downloadSize');
export const downloadLink = document.getElementById('downloadLink');
// AI/Gemini Controls
export const suggestColorsFromImageButton = document.getElementById('suggestColorsFromImageButton');
// Preset Controls
export const presetSelect = document.getElementById('presetSelect');
export const loadPresetButton = document.getElementById('loadPresetButton');
export const savePresetButton = document.getElementById('savePresetButton');
export const customPresetsContainer = document.getElementById('customPresetsContainer');
export const customPresetsList = document.getElementById('customPresetsList');
// Quick Action Buttons
export const randomizeColorsBtn = document.getElementById('randomizeColorsBtn');
export const resetToDefaultBtn = document.getElementById('resetToDefaultBtn');
export const copySettingsBtn = document.getElementById('copySettingsBtn');
export const pasteSettingsBtn = document.getElementById('pasteSettingsBtn');
// Shape Controls
export const strokeWidthSlider = document.getElementById('strokeWidthSlider');
export const strokeWidthValue = document.getElementById('strokeWidthValue');
export const cornerRadiusSlider = document.getElementById('cornerRadiusSlider');
export const cornerRadiusValue = document.getElementById('cornerRadiusValue');
export const taperAmountSlider = document.getElementById('taperAmountSlider');
export const taperAmountValue = document.getElementById('taperAmountValue');
export const frontOffsetYSlider = document.getElementById('frontOffsetYSlider');
export const frontOffsetYValue = document.getElementById('frontOffsetYValue');
export const tabWidthSlider = document.getElementById('tabWidthSlider');
export const tabWidthValue = document.getElementById('tabWidthValue');
export const tabOffsetSlider = document.getElementById('tabOffsetSlider');
export const tabOffsetValue = document.getElementById('tabOffsetValue');
// Color Harmony Tools
export const complementaryBtn = document.getElementById('complementaryBtn');
export const analogousBtn = document.getElementById('analogousBtn');
export const triadicBtn = document.getElementById('triadicBtn');
export const monochromaticBtn = document.getElementById('monochromaticBtn');
// Image Effects Controls
export const imageOpacitySlider = document.getElementById('imageOpacitySlider');
export const imageOpacityValue = document.getElementById('imageOpacityValue');
export const imageFitSelect = document.getElementById('imageFitSelect');
export const blendModeSelect = document.getElementById('blendModeSelect');
export const highlightStrengthSlider = document.getElementById('highlightStrengthSlider');
export const highlightStrengthValue = document.getElementById('highlightStrengthValue');
// Image Filter Controls
export const imageBlurSlider = document.getElementById('imageBlurSlider');
export const imageBlurValue = document.getElementById('imageBlurValue');
export const imageBrightnessSlider = document.getElementById('imageBrightnessSlider');
export const imageBrightnessValue = document.getElementById('imageBrightnessValue');
export const imageContrastSlider = document.getElementById('imageContrastSlider');
export const imageContrastValue = document.getElementById('imageContrastValue');
export const imageSaturationSlider = document.getElementById('imageSaturationSlider');
export const imageSaturationValue = document.getElementById('imageSaturationValue');
// Image Transform Controls
export const imageScaleXSlider = document.getElementById('imageScaleXSlider');
export const imageScaleXValue = document.getElementById('imageScaleXValue');
export const imageScaleYSlider = document.getElementById('imageScaleYSlider');
export const imageScaleYValue = document.getElementById('imageScaleYValue');
export const imageOffsetXSlider = document.getElementById('imageOffsetXSlider');
export const imageOffsetXValue = document.getElementById('imageOffsetXValue');
export const imageOffsetYSlider = document.getElementById('imageOffsetYSlider');
export const imageOffsetYValue = document.getElementById('imageOffsetYValue');
export const imageSkewXSlider = document.getElementById('imageSkewXSlider');
export const imageSkewXValue = document.getElementById('imageSkewXValue');
export const imageSkewYSlider = document.getElementById('imageSkewYSlider');
export const imageSkewYValue = document.getElementById('imageSkewYValue');
export const imageSkewZSlider = document.getElementById('imageSkewZSlider');
export const imageSkewZValue = document.getElementById('imageSkewZValue');
export const imageRotationSlider = document.getElementById('imageRotationSlider');
export const imageRotationValue = document.getElementById('imageRotationValue');
export const resetTransformBtn = document.getElementById('resetTransformBtn');
// Shadow Controls
export const shadowColorPicker = document.getElementById('shadowColorPicker');
export const shadowBlurSlider = document.getElementById('shadowBlurSlider');
export const shadowBlurValue = document.getElementById('shadowBlurValue');
export const shadowOffsetXSlider = document.getElementById('shadowOffsetXSlider');
export const shadowOffsetXValue = document.getElementById('shadowOffsetXValue');
export const shadowOffsetYSlider = document.getElementById('shadowOffsetYSlider');
export const shadowOffsetYValue = document.getElementById('shadowOffsetYValue');
export const shadowOpacitySlider = document.getElementById('shadowOpacitySlider');
export const shadowOpacityValue = document.getElementById('shadowOpacityValue');
export const shadowSpreadSlider = document.getElementById('shadowSpreadSlider');
export const shadowSpreadValue = document.getElementById('shadowSpreadValue');
// Shadow Preset Buttons
export const softShadowBtn = document.getElementById('softShadowBtn');
export const hardShadowBtn = document.getElementById('hardShadowBtn');
export const glowShadowBtn = document.getElementById('glowShadowBtn');
export const longShadowBtn = document.getElementById('longShadowBtn');
export const innerShadowBtn = document.getElementById('innerShadowBtn');
export const noShadowBtn = document.getElementById('noShadowBtn');
// Advanced Shadow Elements
export const shadowPreview = document.getElementById('shadowPreview');
export const shadowToggle = document.getElementById('shadowToggle');
// Gradient Controls (these get dynamically generated)
export const frontGradientAngle = document.getElementById('frontGradientAngle');
export const frontGradientAngleValue = document.getElementById('frontGradientAngleValue');
export const frontGradientSpread = document.getElementById('frontGradientSpread');
export const frontGradientSpreadValue = document.getElementById('frontGradientSpreadValue');
export const frontGradientOffsetY = document.getElementById('frontGradientOffsetY');
export const frontGradientOffsetYValue = document.getElementById('frontGradientOffsetYValue');
export const backGradientAngle = document.getElementById('backGradientAngle');
export const backGradientAngleValue = document.getElementById('backGradientAngleValue');
export const backGradientSpread = document.getElementById('backGradientSpread');
export const backGradientSpreadValue = document.getElementById('backGradientSpreadValue');
export const backGradientOffsetY = document.getElementById('backGradientOffsetY');
export const backGradientOffsetYValue = document.getElementById('backGradientOffsetYValue');
export const borderGradientAngle = document.getElementById('borderGradientAngle');
export const borderGradientAngleValue = document.getElementById('borderGradientAngleValue');
export const borderGradientSpread = document.getElementById('borderGradientSpread');
export const borderGradientSpreadValue = document.getElementById('borderGradientSpreadValue');
export const borderGradientOffsetY = document.getElementById('borderGradientOffsetY');
export const borderGradientOffsetYValue = document.getElementById('borderGradientOffsetYValue');
// Canvas context
export const ctx = canvas?.getContext('2d');
