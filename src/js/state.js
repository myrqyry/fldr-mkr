// Application State Management
// Centralized state management for the folder icon generator
// State constants
export const SETTINGS_KEY = 'folderIconGeneratorSettings_v10';
export const CUSTOM_PRESETS_KEY = 'folderIconGeneratorCustomPresets_v1';
export const TAB_HEIGHT = 45;
export const BACK_PANEL_INSET = 5;
// Image data state
export let loadedImage = null;
export let loadedImageBase64 = null;
// Function to reset loaded image data
export function resetLoadedImage() {
    loadedImage = null;
    loadedImageBase64 = null;
}
export function setLoadedImage(image, base64Data) {
    loadedImage = image;
    loadedImageBase64 = base64Data;
}
// Enhanced Settings State Variables
export let settings = {
    // Shape Properties
    borderWidth: 6,
    cornerRadius: 15,
    taperAmount: 20,
    frontPartOffsetY: 10,
    dynamicTabWidth: 160,
    dynamicTabOffset: 30,
    // Colors - Multi-stop gradients
    frontGradientStops: ['#45475a', '#585b70'],     // Default to 2 stops
    frontGradientAngle: 90,
    frontGradientSpread: 100,
    frontGradientOffsetY: 0,
    backGradientStops: ['#313244', '#1e1e2e'],      // Default to 2 stops
    backGradientAngle: 90,
    backGradientSpread: 100,
    backGradientOffsetY: 0,
    borderGradientStops: ['#cba6f7', '#89b4fa'],    // Default to 2 stops
    borderGradientAngle: 45,
    borderGradientSpread: 100,
    borderGradientOffsetY: 0,
    // Image & Effects
    highlightStrength: 0.5,
    currentImageOpacity: 1.0,
    imageFit: 'cover',
    currentBlendMode: 'source-over',
    // Image Filters
    imageBlur: 0,
    imageBrightness: 100,
    imageContrast: 100,
    imageSaturation: 100,
    // Image Transform
    imageScaleX: 100,
    imageScaleY: 100,
    imageOffsetX: 0,
    imageOffsetY: 0,
    imageSkewX: 0,
    imageSkewY: 0,
    imageSkewZ: 0,
    imageRotation: 0,
    // Shadow
    dropShadowEnabled: false,
    shadowColor: '#000000',
    shadowBlur: 8,
    shadowOffsetX: 3,
    shadowOffsetY: 4,
    shadowOpacity: 0.4,
    shadowSpread: 0
};
// API Key for Gemini features (configure as needed)
export const API_KEY = ""; // IMPORTANT: Add your Gemini API Key here if you want to use the AI features.
// Function to get current settings (immutable copy)
export function getSettings() {
    return { ...settings };
}
// Function to update settings
export function updateSettings(newSettings) {
    Object.assign(settings, newSettings);
}
// Function to reset settings to defaults
export function resetSettingsToDefaults() {
    const defaultSettings = {
        borderWidth: 6, cornerRadius: 15, taperAmount: 20, frontPartOffsetY: 10, 
        dynamicTabWidth: 160, dynamicTabOffset: 30,
        frontGradientStops: ['#45475a', '#585b70'], frontGradientAngle: 90, 
        frontGradientSpread: 100, frontGradientOffsetY: 0,
        backGradientStops: ['#313244', '#1e1e2e'], backGradientAngle: 90, 
        backGradientSpread: 100, backGradientOffsetY: 0,
        borderGradientStops: ['#cba6f7', '#89b4fa'], borderGradientAngle: 45, 
        borderGradientSpread: 100, borderGradientOffsetY: 0,
        highlightStrength: 0.5, currentImageOpacity: 1.0, imageFit: 'cover', 
        currentBlendMode: 'source-over',
        imageBlur: 0, imageBrightness: 100, imageContrast: 100, imageSaturation: 100,
        imageScaleX: 100, imageScaleY: 100, imageOffsetX: 0, imageOffsetY: 0, 
        imageSkewX: 0, imageSkewY: 0, imageSkewZ: 0, imageRotation: 0,
        dropShadowEnabled: false, shadowColor: '#000000', shadowBlur: 8, 
        shadowOffsetX: 3, shadowOffsetY: 4, shadowOpacity: 0.4, shadowSpread: 0
    };
    Object.assign(settings, defaultSettings);
}
