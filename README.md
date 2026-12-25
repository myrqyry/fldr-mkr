# 📁✨ Folder Icon Generator v2.0

An expressive web-based folder icon generator with multi-stop gradients, tactile controls, image effects, overlays, and high-quality export.

## 🌟 Features

### Core Functionality
- **Drag & Drop Interface**: Simply drag and drop images to generate custom folder icons
- **Real-time Preview**: See your icon update in real-time as you adjust settings
- **Google Fonts in text overlays**: Search 1,950 bundled font-family names by category, preview your choice, preserve the existing installed-font selector as fallback, and persist your selected font. Fonts load on demand from Google Fonts; the catalog itself works offline. PNG/ICO use the loaded Canvas face, while SVG export embeds the selected font data in the file (and refuses to silently substitute if that download fails). The SVG export is a vector reconstruction and may not exactly reproduce every Canvas-only effect. Font licensing and attribution remain relevant when redistributing exported files.
- **Multiple Export Sizes**: Download icons in 256px, 512px, 1024px, or 2048px resolutions
- **High-Quality Output**: Canvas-based rendering for crisp, professional results

### Advanced Customization
- **Multi-Stop Gradients**: Create complex gradients with multiple color stops for front panel, back panel, and borders
- **Shape Controls**: Adjust border width, corner radius, taper amount, and tab dimensions
- **Image Transforms**: Scale, rotate, skew, and position your images with precision
- **Visual Effects**: Apply blend modes, opacity, blur, brightness, contrast, and saturation adjustments

### Color & Preset Tools
- **Color Harmony Tools**: Generate complementary, analogous, triadic, and monochromatic color schemes locally
- **Smart Presets**: Reusable color combinations for fast iteration
- **Randomize Colors**: Quickly explore new palettes without an external service

### Professional Tools
- **Custom Presets**: Save and manage your own color combinations
- **Settings Export/Import**: Share configurations via clipboard
- **Drop Shadow System**: Add realistic shadows with customizable parameters
- **Responsive Design**: The seven-category settings home keeps its focused-workspace navigation. Shape, Colors, Image, Effects, and Overlays provide a compact Jump To selector for long subsections; the mobile focused workspace fits the viewport with Back to the same home.
- **Always-accessible presentation**: Layout/theme selection lives directly beside Controls instead of inside a separate Advanced category. The last chosen presentation, including Workbench, is restored after reload. A compact Logs toggle exposes diagnostics without removing the tool and also remembers whether it was open.
- **Dense focused controls**: Gradient Angle, Spread, and Y Offset use compact horizontal label/slider/value rows; swatches, previews and shape sliders no longer waste an entire line apiece. The expressive settings hover states use contained highlights rather than scaling/translation into neighboring controls. Chrome validation at 1366×900, 420×1050, and 390×844 found nine visible gradient sliders, working color-stop add/remove and value updates, and no sideways scrolling; other themes keep their existing styling.

## 🚀 Quick Start

1. **Open the Application**
   ```bash
   # Clone this repository
   git clone https://github.com/myrqyry/fldr-mkr.git
   cd fldr-mkr
   
   # Install dependencies
   npm install

   # Start the development server
   npm run dev
   ```

2. **Generate Your First Icon**
   - Open your browser to `http://localhost:3000` (configured in `vite.config.ts`)
   - Drag and drop an image onto the canvas area
   - Customize colors, shape, and effects using the settings panel
   - Click "Download Icon" to save your creation

## 🎨 Usage Guide

### Basic Workflow
1. **Load Image**: Drag & drop or click to browse for an image file
2. **Choose Colors**: Select from presets or customize gradients manually
3. **Adjust Shape**: Modify border width, corner radius, and proportions
4. **Apply Effects**: Add shadows, adjust opacity, apply filters
5. **Export**: Download in your preferred size

### Advanced Features

#### Custom Presets
1. Configure your desired settings
2. Click "💾 Save Current" in the Presets section
3. Give your preset a custom name
4. Access it anytime from "Your Custom Presets"

#### Settings Transfer
- **Copy Settings**: Export current configuration to clipboard
- **Paste Settings**: Import configuration from another session

## 🛠️ Technical Details

### Project Structure
```
fldr-mkr/
├── index.html                     # Main application interface and markup
├── public/
│   ├── google-fonts.json          # Bundled Google Fonts catalog (1,950 families)
│   └── vendor/                    # gif.js, jszip.min.js
├── src/
│   ├── main.ts                    # Application entry point and init orchestration
│   ├── core/
│   │   ├── canvas/                # renderIcon, preview optimizer, canvas manager
│   │   ├── error-handling/        # Logger and error handler
│   │   ├── events/                # Event manager and app listeners
│   │   └── state/                 # StateManager, settings schema and validators
│   ├── features/                  # actions, ai, badges, effects, export, gradients,
│   │                              # history, keyboard, presets, shadows, shapes,
│   │                              # text-overlay, theme
│   ├── shared/                    # Constants and utility helpers
│   ├── styles/                    # Base CSS, theme tokens and component styles
│   └── ui/                        # DOM elements/utils, components, file handling
├── .github/workflows/deploy.yml   # GitHub Pages build & deploy
├── vite.config.ts                 # Vite configuration (relative base for Pages)
├── vitest.config.ts               # Vitest configuration (jsdom)
├── tsconfig.json                  # TypeScript configuration
└── package.json                   # Project scripts and dependencies
```

### Technology Stack
- **Frontend**: Vanilla TypeScript, Vite 7, HTML5 Canvas 2D
- **Styling**: Tailwind CSS v4 utility classes, custom CSS in `src/styles/`, switchable themes (default `expressive`)
- **State**: In-memory immutable snapshots plus `localStorage`, validated through `src/core/state/settings-schema.ts`
- **Animation**: GSAP
- **Testing**: Vitest with jsdom
- **Build System**: Vite (`npm run build` outputs to `dist/`)

### Browser Requirements
- Modern browsers with ES6 module support
- HTML5 Canvas support
- File API support for drag & drop

## 🔧 Development

### Local Development
```bash
# Install dependencies
npm install

# Start the development server (http://localhost:3000)
npm run dev

# Build for production into dist/
npm run build

# Preview the production build
npm run preview

# Run tests once (use `npm test` for watch mode)
npx vitest run
```

### Deployment
Pushes to `main` trigger `.github/workflows/deploy.yml`, which runs `npm ci`, `npm run build`, and deploys `dist/` to GitHub Pages. The repository's Pages source must be configured to **GitHub Actions**. Vite uses `base: './'` so built assets work under a project subpath.

### Code Organization
- **Modular Architecture**: Core infrastructure lives in `src/core/`, feature modules in `src/features/`, and DOM/UI glue in `src/ui/`.
- **State Management**: Centralized in `src/core/state/state-manager.ts`; all untrusted or persisted settings are validated in `src/core/state/settings-schema.ts`.
- **Event Handling**: Application listener wiring lives in `src/core/events/listeners.ts` with `event-manager.ts`.
- **Drawing Engine**: `src/core/canvas/drawing-core.ts` renders icons at native resolution; `drawing-optimizer.ts` handles the preview loop.
- **Shapes**: `src/features/shapes/shapes.ts`; canonical folder geometry is protected by `src/features/shapes/shapes.test.ts` (see `FOLDER_FIX_SUMMARY.md` for historical context).

### Adding New Features
1. Create a new module under the appropriate `src/core/`, `src/features/`, or `src/ui/` directory.
2. Register initialization in `src/main.ts` or `src/core/events/listeners.ts`.
3. Add styles in `src/styles/` (or a feature CSS file imported from `src/main.ts`).
4. Add new persistent settings to both `FolderIconSettings` in `src/core/state/state-manager.ts` and the field schema in `src/core/state/settings-schema.ts`; unlisted keys are rejected during validation.
5. Add Vitest coverage for new logic in a colocated `*.test.ts` file.

## 📱 Mobile Support

The application is fully responsive and optimized for mobile devices:
- Touch-friendly interface
- Optimized layouts for small screens
- Gesture support for drag & drop
- Mobile-optimized controls

## 🎯 Roadmap

### Planned Features
- [ ] **Batch Processing**: Generate multiple icons at once
- [ ] **Template System**: Pre-made folder icon templates
- [ ] **Animation Preview**: Animated icon previews
- [x] **Export Formats**: SVG and ICO format support
- [ ] **Cloud Sync**: Save presets to cloud storage
- [ ] **Plugin System**: Extensible architecture for custom effects

### Enhancements
- [ ] **Advanced Filters**: More image processing options
- [ ] **Layer System**: Multiple image layers support
- [ ] **Vector Support**: SVG input and manipulation
- [ ] **Color Picker**: Enhanced color selection tools
- [x] **Undo/Redo**: History management system

## 🤝 Contributing

Contributions are welcome! This project started as a learning exercise and has evolved into a comprehensive tool. Whether you're a beginner or experienced developer, there are many ways to help improve the project.

### Areas for Contribution
- **UI/UX Improvements**: Better user experience and interface design
- **Performance Optimization**: Canvas rendering and memory usage improvements
- **New Features**: Implement items from the roadmap
- **Bug Fixes**: Report and fix issues
- **Documentation**: Improve guides and examples
- **Testing**: Add automated tests and quality assurance

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🙏 Acknowledgments

- **Catppuccin Color Palette**: Beautiful, consistent color scheme
- **Tailwind CSS**: Utility-first CSS framework
- **Inter Font Family**: Clean, readable typography

---

**Made with ❤️ for creative developers and designers**

*Transform your ordinary folders into beautiful, personalized icons!*
