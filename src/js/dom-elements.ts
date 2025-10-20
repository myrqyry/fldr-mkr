/**
 * @file Centralized DOM element references for the application.
 * @module dom-elements
 * @description This file queries and exports all necessary DOM elements upon script load.
 * This approach avoids repeated `document.getElementById` calls throughout the codebase,
 * improving performance and making element management easier. Each exported variable
 * can be `null` if the corresponding element is not found in the DOM.
 */

// --- File Input and Canvas Display ---

/**
 * The file input element for uploading images.
 * @type {HTMLInputElement | null}
 */
export const imageInput = document.getElementById('imageInput') as HTMLInputElement | null;

/**
 * The element used to display the name of the uploaded file.
 * @type {HTMLElement | null}
 */
export const fileNameDisplay = document.getElementById('fileName') as HTMLElement | null;

/**
 * The main canvas element where the folder icon is rendered.
 * @type {HTMLCanvasElement | null}
 */
export const canvas = document.getElementById('outputCanvas') as HTMLCanvasElement | null;

/**
 * The area for displaying status messages, errors, or success notifications to the user.
 * @type {HTMLElement | null}
 */
export const messageArea = document.getElementById('messageArea') as HTMLElement | null;

/**
 * The placeholder element shown when no image is loaded on the canvas.
 * @type {HTMLElement | null}
 */
export const canvasPlaceholder = document.getElementById('canvasPlaceholder') as HTMLElement | null;

/**
 * An overlay element for the canvas, often used for drop zones or other UI interactions.
 * @type {HTMLElement | null}
 */
export const canvasOverlay = document.getElementById('canvasOverlay') as HTMLElement | null;

/**
 * The designated drop zone area for dragging and dropping image files.
 * @type {HTMLElement | null}
 */
export const dropZone = document.getElementById('dropZone') as HTMLElement | null;

// --- Download Controls ---

/**
 * The main button to trigger the download of the generated icon.
 * @type {HTMLButtonElement | null}
 */
export const downloadButton = document.getElementById('downloadButton') as HTMLButtonElement | null;

/**
 * The text element within the download button.
 * @type {HTMLElement | null}
 */
export const downloadButtonText = document.getElementById(
  'downloadButtonText'
) as HTMLElement | null;

/**
 * The spinner element shown during the download process.
 * @type {HTMLElement | null}
 */
export const downloadSpinner = document.getElementById('downloadSpinner') as HTMLElement | null;

/**
 * The select dropdown for choosing the download image size.
 * @type {HTMLSelectElement | null}
 */
export const downloadSize = document.getElementById('downloadSize') as HTMLSelectElement | null;

/**
 * The select dropdown for choosing the download image format (e.g., PNG, WEBP).
 * @type {HTMLSelectElement | null}
 */
export const downloadFormat = document.getElementById('downloadFormat') as HTMLSelectElement | null;

/**
 * An anchor element used internally to facilitate the file download.
 * @type {HTMLAnchorElement | null}
 */
export const downloadLink = document.getElementById('downloadLink') as HTMLAnchorElement | null;

// --- AI/Gemini Controls ---

/**
 * The button that triggers color suggestion generation from the uploaded image using AI.
 * @type {HTMLButtonElement | null}
 */
export const suggestColorsFromImageButton = document.getElementById(
  'suggestColorsFromImageButton'
) as HTMLButtonElement | null;

// --- Preset Controls ---

/**
 * The select dropdown for choosing from a list of saved presets.
 * @type {HTMLSelectElement | null}
 */
export const presetSelect = document.getElementById('presetSelect') as HTMLSelectElement | null;

/**
 * The button to load the currently selected preset.
 * @type {HTMLButtonElement | null}
 */
export const loadPresetButton = document.getElementById(
  'loadPresetButton'
) as HTMLButtonElement | null;

/**
 * The button to save the current settings as a new custom preset.
 * @type {HTMLButtonElement | null}
 */
export const savePresetButton = document.getElementById(
  'savePresetButton'
) as HTMLButtonElement | null;

/**
 * The container element for the list of custom presets.
 * @type {HTMLElement | null}
 */
export const customPresetsContainer = document.getElementById(
  'customPresetsContainer'
) as HTMLElement | null;

/**
 * The list element where custom presets are displayed.
 * @type {HTMLElement | null}
 */
export const customPresetsList = document.getElementById('customPresetsList') as HTMLElement | null;

// --- Quick Action Buttons ---

/**
 * The button to randomize the colors of the gradients.
 * @type {HTMLButtonElement | null}
 */
export const randomizeColorsBtn = document.getElementById(
  'randomizeColorsBtn'
) as HTMLButtonElement | null;

/**
 * The button to reset all settings to their default values.
 * @type {HTMLButtonElement | null}
 */
export const resetToDefaultBtn = document.getElementById(
  'resetToDefaultBtn'
) as HTMLButtonElement | null;

/**
 * The button to copy the current settings to the clipboard.
 * @type {HTMLButtonElement | null}
 */
export const copySettingsBtn = document.getElementById(
  'copySettingsBtn'
) as HTMLButtonElement | null;

/**
 * The button to paste settings from the clipboard.
 * @type {HTMLButtonElement | null}
 */
export const pasteSettingsBtn = document.getElementById(
  'pasteSettingsBtn'
) as HTMLButtonElement | null;

// --- Shape Controls ---

/**
 * The slider for adjusting the border width of the folder icon.
 * @type {HTMLInputElement | null}
 */
export const strokeWidthSlider = document.getElementById(
  'strokeWidthSlider'
) as HTMLInputElement | null;

/**
 * The element that displays the current border width value.
 * @type {HTMLElement | null}
 */
export const strokeWidthValue = document.getElementById('strokeWidthValue') as HTMLElement | null;

/**
 * The slider for adjusting the corner radius of the folder icon.
 * @type {HTMLInputElement | null}
 */
export const cornerRadiusSlider = document.getElementById(
  'cornerRadiusSlider'
) as HTMLInputElement | null;

/**
 * The element that displays the current corner radius value.
 * @type {HTMLElement | null}
 */
export const cornerRadiusValue = document.getElementById('cornerRadiusValue') as HTMLElement | null;

/**
 * The slider for adjusting the tapering (perspective) of the folder icon.
 * @type {HTMLInputElement | null}
 */
export const taperAmountSlider = document.getElementById(
  'taperAmountSlider'
) as HTMLInputElement | null;

/**
 * The element that displays the current taper amount value.
 * @type {HTMLElement | null}
 */
export const taperAmountValue = document.getElementById('taperAmountValue') as HTMLElement | null;

/**
 * The slider for adjusting the vertical offset of the front part of the folder.
 * @type {HTMLInputElement | null}
 */
export const frontOffsetYSlider = document.getElementById(
  'frontOffsetYSlider'
) as HTMLInputElement | null;

/**
 * The element that displays the current front offset Y value.
 * @type {HTMLElement | null}
 */
export const frontOffsetYValue = document.getElementById('frontOffsetYValue') as HTMLElement | null;

/**
 * The slider for adjusting the width of the folder's top tab.
 * @type {HTMLInputElement | null}
 */
export const tabWidthSlider = document.getElementById('tabWidthSlider') as HTMLInputElement | null;

/**
 * The element that displays the current tab width value.
 * @type {HTMLElement | null}
 */
export const tabWidthValue = document.getElementById('tabWidthValue') as HTMLElement | null;

/**
 * The slider for adjusting the horizontal offset of the folder's top tab.
 * @type {HTMLInputElement | null}
 */
export const tabOffsetSlider = document.getElementById(
  'tabOffsetSlider'
) as HTMLInputElement | null;

/**
 * The element that displays the current tab offset value.
 * @type {HTMLElement | null}
 */
export const tabOffsetValue = document.getElementById('tabOffsetValue') as HTMLElement | null;

// --- Color Harmony Tools ---

/**
 * The button to generate complementary colors.
 * @type {HTMLButtonElement | null}
 */
export const complementaryBtn = document.getElementById(
  'complementaryBtn'
) as HTMLButtonElement | null;

/**
 * The button to generate analogous colors.
 * @type {HTMLButtonElement | null}
 */
export const analogousBtn = document.getElementById('analogousBtn') as HTMLButtonElement | null;

/**
 * The button to generate triadic colors.
 * @type {HTMLButtonElement | null}
 */
export const triadicBtn = document.getElementById('triadicBtn') as HTMLButtonElement | null;

/**
 * The button to generate monochromatic colors.
 * @type {HTMLButtonElement | null}
 */
export const monochromaticBtn = document.getElementById(
  'monochromaticBtn'
) as HTMLButtonElement | null;

// --- Image Effects Controls ---

/**
 * The slider for adjusting the opacity of the uploaded image.
 * @type {HTMLInputElement | null}
 */
export const imageOpacitySlider = document.getElementById(
  'imageOpacitySlider'
) as HTMLInputElement | null;

/**
 * The element that displays the current image opacity value.
 * @type {HTMLElement | null}
 */
export const imageOpacityValue = document.getElementById('imageOpacityValue') as HTMLElement | null;

/**
 * The select dropdown for choosing the image fit mode (e.g., 'cover', 'contain').
 * @type {HTMLSelectElement | null}
 */
export const imageFitSelect = document.getElementById('imageFitSelect') as HTMLSelectElement | null;

/**
 * The select dropdown for choosing the canvas blend mode.
 * @type {HTMLSelectElement | null}
 */
export const blendModeSelect = document.getElementById(
  'blendModeSelect'
) as HTMLSelectElement | null;

/**
 * The slider for adjusting the strength of the top highlight effect on the folder.
 * @type {HTMLInputElement | null}
 */
export const highlightStrengthSlider = document.getElementById(
  'highlightStrengthSlider'
) as HTMLInputElement | null;

/**
 * The element that displays the current highlight strength value.
 * @type {HTMLElement | null}
 */
export const highlightStrengthValue = document.getElementById(
  'highlightStrengthValue'
) as HTMLElement | null;

/**
 * The select dropdown for choosing the UI theme.
 * @type {HTMLSelectElement | null}
 */
export const themeSelector = document.getElementById('themeSelector') as HTMLSelectElement | null;

// --- Image Filter Controls ---

/**
 * The slider for adjusting the blur filter on the uploaded image.
 * @type {HTMLInputElement | null}
 */
export const imageBlurSlider = document.getElementById(
  'imageBlurSlider'
) as HTMLInputElement | null;

/**
 * The element that displays the current image blur value.
 * @type {HTMLElement | null}
 */
export const imageBlurValue = document.getElementById('imageBlurValue') as HTMLElement | null;

/**
 * The slider for adjusting the brightness filter on the uploaded image.
 * @type {HTMLInputElement | null}
 */
export const imageBrightnessSlider = document.getElementById(
  'imageBrightnessSlider'
) as HTMLInputElement | null;

/**
 * The element that displays the current image brightness value.
 * @type {HTMLElement | null}
 */
export const imageBrightnessValue = document.getElementById(
  'imageBrightnessValue'
) as HTMLElement | null;

/**
 * The slider for adjusting the contrast filter on the uploaded image.
 * @type {HTMLInputElement | null}
 */
export const imageContrastSlider = document.getElementById(
  'imageContrastSlider'
) as HTMLInputElement | null;

/**
 * The element that displays the current image contrast value.
 * @type {HTMLElement | null}
 */
export const imageContrastValue = document.getElementById(
  'imageContrastValue'
) as HTMLElement | null;

/**
 * The slider for adjusting the saturation filter on the uploaded image.
 * @type {HTMLInputElement | null}
 */
export const imageSaturationSlider = document.getElementById(
  'imageSaturationSlider'
) as HTMLInputElement | null;

/**
 * The element that displays the current image saturation value.
 * @type {HTMLElement | null}
 */
export const imageSaturationValue = document.getElementById(
  'imageSaturationValue'
) as HTMLElement | null;

// --- Image Transform Controls ---

/**
 * The slider for adjusting the horizontal scale of the uploaded image.
 * @type {HTMLInputElement | null}
 */
export const imageScaleXSlider = document.getElementById(
  'imageScaleXSlider'
) as HTMLInputElement | null;

/**
 * The element that displays the current image X-scale value.
 * @type {HTMLElement | null}
 */
export const imageScaleXValue = document.getElementById('imageScaleXValue') as HTMLElement | null;

/**
 * The slider for adjusting the vertical scale of the uploaded image.
 * @type {HTMLInputElement | null}
 */
export const imageScaleYSlider = document.getElementById(
  'imageScaleYSlider'
) as HTMLInputElement | null;

/**
 * The element that displays the current image Y-scale value.
 * @type {HTMLElement | null}
 */
export const imageScaleYValue = document.getElementById('imageScaleYValue') as HTMLElement | null;

/**
 * The slider for adjusting the horizontal offset of the uploaded image.
 * @type {HTMLInputElement | null}
 */
export const imageOffsetXSlider = document.getElementById(
  'imageOffsetXSlider'
) as HTMLInputElement | null;

/**
 * The element that displays the current image X-offset value.
 * @type {HTMLElement | null}
 */
export const imageOffsetXValue = document.getElementById('imageOffsetXValue') as HTMLElement | null;

/**
 * The slider for adjusting the vertical offset of the uploaded image.
 * @type {HTMLInputElement | null}
 */
export const imageOffsetYSlider = document.getElementById(
  'imageOffsetYSlider'
) as HTMLInputElement | null;

/**
 * The element that displays the current image Y-offset value.
 * @type {HTMLElement | null}
 */
export const imageOffsetYValue = document.getElementById('imageOffsetYValue') as HTMLElement | null;

/**
 * The slider for adjusting the horizontal skew of the uploaded image.
 * @type {HTMLInputElement | null}
 */
export const imageSkewXSlider = document.getElementById(
  'imageSkewXSlider'
) as HTMLInputElement | null;

/**
 * The element that displays the current image X-skew value.
 * @type {HTMLElement | null}
 */
export const imageSkewXValue = document.getElementById('imageSkewXValue') as HTMLElement | null;

/**
 * The slider for adjusting the vertical skew of the uploaded image.
 * @type {HTMLInputElement | null}
 */
export const imageSkewYSlider = document.getElementById(
  'imageSkewYSlider'
) as HTMLInputElement | null;

/**
 * The element that displays the current image Y-skew value.
 * @type {HTMLElement | null}
 */
export const imageSkewYValue = document.getElementById('imageSkewYValue') as HTMLElement | null;

/**
 * The slider for adjusting the Z-axis skew (perspective) of the uploaded image.
 * @type {HTMLInputElement | null}
 */
export const imageSkewZSlider = document.getElementById(
  'imageSkewZSlider'
) as HTMLInputElement | null;

/**
 * The element that displays the current image Z-skew value.
 * @type {HTMLElement | null}
 */
export const imageSkewZValue = document.getElementById('imageSkewZValue') as HTMLElement | null;

/**
 * The slider for adjusting the rotation of the uploaded image.
 * @type {HTMLInputElement | null}
 */
export const imageRotationSlider = document.getElementById(
  'imageRotationSlider'
) as HTMLInputElement | null;

/**
 * The element that displays the current image rotation value.
 * @type {HTMLElement | null}
 */
export const imageRotationValue = document.getElementById(
  'imageRotationValue'
) as HTMLElement | null;

/**
 * The button to reset all image transformations to their default values.
 * @type {HTMLButtonElement | null}
 */
export const resetTransformBtn = document.getElementById(
  'resetTransformBtn'
) as HTMLButtonElement | null;

// --- Shadow Controls ---

/**
 * The color picker for the drop shadow.
 * @type {HTMLInputElement | null}
 */
export const shadowColorPicker = document.getElementById(
  'shadowColorPicker'
) as HTMLInputElement | null;

/**
 * The slider for adjusting the blur of the drop shadow.
 * @type {HTMLInputElement | null}
 */
export const shadowBlurSlider = document.getElementById(
  'shadowBlurSlider'
) as HTMLInputElement | null;

/**
 * The element that displays the current shadow blur value.
 * @type {HTMLElement | null}
 */
export const shadowBlurValue = document.getElementById('shadowBlurValue') as HTMLElement | null;

/**
 * The slider for adjusting the horizontal offset of the drop shadow.
 * @type {HTMLInputElement | null}
 */
export const shadowOffsetXSlider = document.getElementById(
  'shadowOffsetXSlider'
) as HTMLInputElement | null;

/**
 * The element that displays the current shadow X-offset value.
 * @type {HTMLElement | null}
 */
export const shadowOffsetXValue = document.getElementById(
  'shadowOffsetXValue'
) as HTMLElement | null;

/**
 * The slider for adjusting the vertical offset of the drop shadow.
 * @type {HTMLInputElement | null}
 */
export const shadowOffsetYSlider = document.getElementById(
  'shadowOffsetYSlider'
) as HTMLInputElement | null;

/**
 * The element that displays the current shadow Y-offset value.
 * @type {HTMLElement | null}
 */
export const shadowOffsetYValue = document.getElementById(
  'shadowOffsetYValue'
) as HTMLElement | null;

/**
 * The slider for adjusting the opacity of the drop shadow.
 * @type {HTMLInputElement | null}
 */
export const shadowOpacitySlider = document.getElementById(
  'shadowOpacitySlider'
) as HTMLInputElement | null;

/**
 * The element that displays the current shadow opacity value.
 * @type {HTMLElement | null}
 */
export const shadowOpacityValue = document.getElementById(
  'shadowOpacityValue'
) as HTMLElement | null;

/**
 * The slider for adjusting the spread of the drop shadow.
 * @type {HTMLInputElement | null}
 */
export const shadowSpreadSlider = document.getElementById(
  'shadowSpreadSlider'
) as HTMLInputElement | null;

/**
 * The element that displays the current shadow spread value.
 * @type {HTMLElement | null}
 */
export const shadowSpreadValue = document.getElementById('shadowSpreadValue') as HTMLElement | null;

// --- Shadow Preset Buttons ---

/**
 * The button to apply a soft shadow preset.
 * @type {HTMLButtonElement | null}
 */
export const softShadowBtn = document.getElementById('softShadowBtn') as HTMLButtonElement | null;

/**
 * The button to apply a hard shadow preset.
 * @type {HTMLButtonElement | null}
 */
export const hardShadowBtn = document.getElementById('hardShadowBtn') as HTMLButtonElement | null;

/**
 * The button to apply a glowing shadow preset.
 * @type {HTMLButtonElement | null}
 */
export const glowShadowBtn = document.getElementById('glowShadowBtn') as HTMLButtonElement | null;

/**
 * The button to apply a long shadow preset.
 * @type {HTMLButtonElement | null}
 */
export const longShadowBtn = document.getElementById('longShadowBtn') as HTMLButtonElement | null;

/**
 * The button to apply an inner shadow preset.
 * @type {HTMLButtonElement | null}
 */
export const innerShadowBtn = document.getElementById('innerShadowBtn') as HTMLButtonElement | null;

/**
 * The button to remove any shadow.
 * @type {HTMLButtonElement | null}
 */
export const noShadowBtn = document.getElementById('noShadowBtn') as HTMLButtonElement | null;

// --- Advanced Shadow Elements ---

/**
 * The element that displays a preview of the current shadow settings.
 * @type {HTMLElement | null}
 */
export const shadowPreview = document.getElementById('shadowPreview') as HTMLElement | null;

/**
 * The checkbox/toggle to enable or disable the drop shadow.
 * @type {HTMLInputElement | null}
 */
export const shadowToggle = document.getElementById('shadowToggle') as HTMLInputElement | null;

/**
 * The container for all drop shadow controls.
 * @type {HTMLElement | null}
 */
export const shadowControls = document.getElementById('shadowControls') as HTMLElement | null;

// --- Gradient Controls ---

/**
 * The slider for the angle of the front gradient.
 * @type {HTMLInputElement | null}
 */
export const frontGradientAngle = document.getElementById(
  'frontGradientAngle'
) as HTMLInputElement | null;

/**
 * The element displaying the current angle of the front gradient.
 * @type {HTMLElement | null}
 */
export const frontGradientAngleValue = document.getElementById(
  'frontGradientAngleValue'
) as HTMLElement | null;

/**
 * The slider for the spread of the front gradient.
 * @type {HTMLInputElement | null}
 */
export const frontGradientSpread = document.getElementById(
  'frontGradientSpread'
) as HTMLInputElement | null;

/**
 * The element displaying the current spread of the front gradient.
 * @type {HTMLElement | null}
 */
export const frontGradientSpreadValue = document.getElementById(
  'frontGradientSpreadValue'
) as HTMLElement | null;

/**
 * The slider for the vertical offset of the front gradient.
 * @type {HTMLInputElement | null}
 */
export const frontGradientOffsetY = document.getElementById(
  'frontGradientOffsetY'
) as HTMLInputElement | null;

/**
 * The element displaying the current vertical offset of the front gradient.
 * @type {HTMLElement | null}
 */
export const frontGradientOffsetYValue = document.getElementById(
  'frontGradientOffsetYValue'
) as HTMLElement | null;

/**
 * The slider for the angle of the back gradient.
 * @type {HTMLInputElement | null}
 */
export const backGradientAngle = document.getElementById(
  'backGradientAngle'
) as HTMLInputElement | null;

/**
 * The element displaying the current angle of the back gradient.
 * @type {HTMLElement | null}
 */
export const backGradientAngleValue = document.getElementById(
  'backGradientAngleValue'
) as HTMLElement | null;

/**
 * The slider for the spread of the back gradient.
 * @type {HTMLInputElement | null}
 */
export const backGradientSpread = document.getElementById(
  'backGradientSpread'
) as HTMLInputElement | null;

/**
 * The element displaying the current spread of the back gradient.
 * @type {HTMLElement | null}
 */
export const backGradientSpreadValue = document.getElementById(
  'backGradientSpreadValue'
) as HTMLElement | null;

/**
 * The slider for the vertical offset of the back gradient.
 * @type {HTMLInputElement | null}
 */
export const backGradientOffsetY = document.getElementById(
  'backGradientOffsetY'
) as HTMLInputElement | null;

/**
 * The element displaying the current vertical offset of the back gradient.
 * @type {HTMLElement | null}
 */
export const backGradientOffsetYValue = document.getElementById(
  'backGradientOffsetYValue'
) as HTMLElement | null;

/**
 * The slider for the angle of the border gradient.
 * @type {HTMLInputElement | null}
 */
export const borderGradientAngle = document.getElementById(
  'borderGradientAngle'
) as HTMLInputElement | null;

/**
 * The element displaying the current angle of the border gradient.
 * @type {HTMLElement | null}
 */
export const borderGradientAngleValue = document.getElementById(
  'borderGradientAngleValue'
) as HTMLElement | null;

/**
 * The slider for the spread of the border gradient.
 * @type {HTMLInputElement | null}
 */
export const borderGradientSpread = document.getElementById(
  'borderGradientSpread'
) as HTMLInputElement | null;

/**
 * The element displaying the current spread of the border gradient.
 * @type {HTMLElement | null}
 */
export const borderGradientSpreadValue = document.getElementById(
  'borderGradientSpreadValue'
) as HTMLElement | null;

/**
 * The slider for the vertical offset of the border gradient.
 * @type {HTMLInputElement | null}
 */
export const borderGradientOffsetY = document.getElementById(
  'borderGradientOffsetY'
) as HTMLInputElement | null;

/**
 * The element displaying the current vertical offset of the border gradient.
 * @type {HTMLElement | null}
 */
export const borderGradientOffsetYValue = document.getElementById(
  'borderGradientOffsetYValue'
) as HTMLElement | null;

// --- Canvas Context ---

/**
 * The 2D rendering context for the main canvas.
 * This is used for all drawing operations. It can be `null` if the canvas context cannot be retrieved.
 * @type {CanvasRenderingContext2D | null}
 */
export const ctx = canvas?.getContext('2d') as CanvasRenderingContext2D | null;
