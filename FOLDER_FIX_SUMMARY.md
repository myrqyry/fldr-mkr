# ⚠️ Historical / superseded folder fix

> **Do not use the shear/roundRect implementation below as the folder geometry reference.**
> Investigation in October 2026 traced the last known-good deployed silhouette to commit
> `8d8fbcd9b7ed76ac3e2a0e706066925e60323fdd`. In that version, taper is created by
> moving the lower left/right vertices inward; it is **not** a canvas shear transform.
> The rear panel is a full-height polygon with the tab integrated into the same path.
> The canonical implementation now lives in `src/features/shapes/shapes.ts` and is
> protected by `src/features/shapes/shapes.test.ts`.
>
> The document below is preserved as history because it explains how the later
> reconstruction diverged from the original shape.

# ~~✅ **Fix Applied: Folder Tab and Taper Restored**~~

## **What Was Fixed**

### **Issue #1: Missing Folder Tab**
**Before:** The folder shape only had simple rounded rectangles, no visible tab
**After:** Proper folder tab drawn at the top with:
- Adjustable width via `dynamicTabWidth` slider
- Adjustable position via `dynamicTabOffset` slider
- Rounded corners matching the overall corner radius
- Proper connection to the back panel

### **Issue #2: Non-functional Taper**
**Before:** Taper slider did nothing because the transform wasn't applied
**After:** Taper now works correctly using:
- `ctx.transform()` to apply skew/perspective effect
- Proper matrix calculation: `transform(1, 0, taperFactor, 1, offset, 0)`
- Applied to both front and back panels consistently

***

## **Technical Details**

### **Folder Shape Architecture**

The folder now has **two distinct drawing functions**:

#### **`drawFront()` - Main Folder Body**
```typescript
// Applies taper transform
ctx.transform(1, 0, taperFactor, 1, -w * taperFactor / 2, 0);

// Draws rounded rectangle starting at frontOffsetY
ctx.roundRect(0, frontTop, w, frontHeight, cornerRadius);
```

#### **`drawBack()` - Back Panel + Tab**
```typescript
// 1. Draws back panel (inset rectangle behind front)
ctx.roundRect(backPanelLeft, backPanelTop, backPanelWidth, backPanelHeight, cornerRadius);

// 2. Draws folder tab (the characteristic top flap)
// Creates path with rounded corners connecting to back panel
```

### **Key Parameters**

| Parameter | Default | Range | Effect |
|-----------|---------|-------|--------|
| `cornerRadius` | 15 | 0-40 | Roundness of all corners |
| `frontPartOffsetY` | 40 | 20-100 | Height of back panel/tab |
| `dynamicTabWidth` | 160 | 40-200 | Width of the tab flap |
| `dynamicTabOffset` | 30 | 0-150 | Tab position from left |
| `taperAmount` | 10 | 0-50 | Skew/perspective amount |

***

## **Visual Comparison**

### **Before (Broken)**
```
┌─────────────────┐
│                 │  ← Just a simple rounded rectangle
│                 │  ← No tab visible
│                 │  ← Taper slider does nothing
└─────────────────┘
```

### **After (Fixed)**
```
    ┌─────────┐        ← Folder tab (adjustable width/position)
┌───┴─────────┴───┐
│                 │    ← Back panel (visible behind front)
├─────────────────┤
│                 │    ← Front panel (main body)
│     /           │    ← Taper effect (adjustable skew)
└─────────────────┘
```

***

## **Testing Instructions**

### **1. Verify Tab Visibility**
- [ ] Open the app and see a folder with a visible tab at the top
- [ ] Adjust "Tab Width" slider - tab should grow/shrink
- [ ] Adjust "Tab Offset X" slider - tab should move left/right
- [ ] Tab should have rounded corners matching the folder

### **2. Verify Taper Functionality**
- [ ] Adjust "Taper" slider from 0 to 50
- [ ] At 0: Folder should be perfectly rectangular
- [ ] At 25: Folder should have moderate skew/perspective
- [ ] At 50: Folder should have strong skew effect
- [ ] Both front and back panels should skew together

### **3. Verify Panel Separation**
- [ ] The back panel should be visible behind the front
- [ ] Adjust "Front Offset Y" - front panel should move up/down
- [ ] Back panel should stay fixed at top
- [ ] Colors should be different for front and back (gradients)

***

## **Rationale**

### **Why This Approach?**

1. **Uses Canvas Transform** - More efficient than manually calculating every point
2. **Separate Front/Back** - Allows different colors and proper layering
3. **Tab as Part of Back** - Natural folder construction
4. **Maintains Compatibility** - All existing settings still work

### **Why Transform Matrix?**

The transform `(1, 0, taperFactor, 1, offsetX, 0)` applies a **shear transformation**:
- First two values: X-axis scaling (unchanged)
- Second two values: Skew in Y direction based on X
- Last two values: Translation to center the skew

This creates the "perspective" effect where:
- Bottom of folder is wider than top
- Creates realistic 3D appearance
- Applied consistently to all shapes

***

## **Known Limitations**

### **Tab Positioning Edge Cases**
- If `tabOffset` + `tabWidth` exceeds canvas width, tab is clamped
- Minimum tab width is 20px to prevent rendering issues
- Tab only appears if back panel height > `TAB_HEIGHT` constant

### **Taper and Borders**
- Very high taper values (>40) may cause borders to look uneven
- This is expected behavior due to the skew transform
- Recommendation: Keep taper between 5-25 for best results

***

## **Next Steps**

### **If Tab Still Not Visible**

1. **Check Settings**
```typescript
// In browser console:
console.log(stateManager.getState().settings);
// Should show:
// frontPartOffsetY: 40 (or higher)
// dynamicTabWidth: 160
// dynamicTabOffset: 30
```

2. **Check Registry**
```typescript
// In browser console:
const shape = shapeRegistry.get('folder');
console.log(shape.supportsTab); // Should be true
console.log(typeof shape.drawBack); // Should be 'function'
```

3. **Force Redraw**
```typescript
// In browser console:
import { drawIcon } from './js/drawing';
drawIcon();
```

### **If Taper Not Working**

1. **Verify Transform is Applied**
```typescript
// Add debug logging in shapes.ts drawFront():
console.log('Taper factor:', taperFactor);
console.log('Transform matrix:', [1, 0, taperFactor, 1, -w * taperFactor / 2, 0]);
```

2. **Check Canvas Context**
```typescript
// Canvas 2D context should support transforms
const ctx = canvas.getContext('2d');
console.log('Transform support:', typeof ctx.transform === 'function');
```

***

## **Summary**

✅ **Folder tab is now visible and adjustable**
✅ **Taper slider creates proper skew/perspective effect**
✅ **Front and back panels render separately with proper layering**
✅ **All five folder controls now work correctly**
✅ **Compatible with existing gradient and border systems**

The folder shape now properly represents a realistic folder icon with the characteristic tab and optional perspective taper! 🎉
