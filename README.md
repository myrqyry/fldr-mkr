# 📁✨ Folder Icon Generator v2.0

An expressive web-based folder icon generator with multi-stop gradients, tactile controls, image effects, overlays, and high-quality export.

![Folder Icon Generator](./docs/preview.png)

## 🌟 Features

### Core Functionality
- **Drag & Drop Interface**: Simply drag and drop images to generate custom folder icons
- **Real-time Preview**: See your icon update in real-time as you adjust settings
- **Google Fonts in text overlays**: Search 1,950 bundled font-family names by category, preview your choice, preserve the existing installed-font selector as fallback, and persist your selected font. Fonts load on demand from Google Fonts; the catalog itself works offline. PNG/WebP/ICO use the loaded Canvas face, while SVG export embeds the selected font data in the file (and refuses to silently substitute if that download fails). The SVG export is a vector reconstruction and may not exactly reproduce every Canvas-only effect. Font licensing and attribution remain relevant when redistributing exported files.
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
   git clone https://github.com/your-username/folder-icon-generator-v2.git
   cd folder-icon-generator-v2
   
   # Install dependencies
   npm install

   # Start the development server
   npm run dev
   ```

2. **Generate Your First Icon**
   - Open your browser to the local URL provided by Vite (usually `http://localhost:5173`)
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
folder-icon-generator-v2/
├── index.html              # Main application interface
├── src/
│   ├── js/                 # TypeScript modules
│   │   ├── state.ts        # Application state management
│   │   ├── drawing.ts      # Canvas drawing and icon generation
│   │   ├── events.ts       # Event handling and user interactions
│   │   ├── presets.ts      # Preset management system
│   │   ├── gradients.ts    # Gradient creation and management
│   │   ├── shadow.ts       # Drop shadow system
│   │   ├── harmony.ts      # Color harmony algorithms
│   │   ├── dom-elements.ts # DOM element references
│   │   └── utils.ts        # Utility functions
│   └── styles/             # CSS stylesheets
├── main.ts                 # Main application entry point
├── vite.config.ts          # Vite configuration
└── package.json            # Project configuration
```

### Technology Stack
- **Frontend**: Vanilla TypeScript, Vite, HTML5 Canvas
- **Styling**: Tailwind CSS utility classes, Custom CSS components
- **Color System**: Catppuccin color palette
- **Build System**: Vite

### Browser Requirements
- Modern browsers with ES6 module support
- HTML5 Canvas support
- File API support for drag & drop

## 🔧 Development

### Local Development
```bash
# Install dependencies
npm install

# Start the development server
npm run dev
```

### Code Organization
- **Modular Architecture**: Each feature is separated into its own module
- **State Management**: Centralized state in `src/js/state.ts`
- **Event Handling**: Clean separation of UI events in `src/js/events.ts`
- **Drawing Engine**: Optimized canvas operations in `src/js/drawing.ts`

### Adding New Features
1. Create a new module in `src/js/`.
2. Import the new module in `src/main.ts`.
3. Add corresponding CSS in the appropriate style file under `src/styles/`.
4. Update state management in `src/js/state.ts` if needed.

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
