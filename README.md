# 📁✨ Folder Icon Generator v2.0

A sophisticated web-based folder icon generator with AI-powered color suggestions, multi-stop gradients, and comprehensive customization options.

![Folder Icon Generator](./docs/preview.png)

## 🌟 Features

### Core Functionality
- **Drag & Drop Interface**: Simply drag and drop images to generate custom folder icons
- **Real-time Preview**: See your icon update in real-time as you adjust settings
- **Multiple Export Sizes**: Download icons in 256px, 512px, 1024px, or 2048px resolutions
- **High-Quality Output**: Canvas-based rendering for crisp, professional results

### Advanced Customization
- **Multi-Stop Gradients**: Create complex gradients with multiple color stops for front panel, back panel, and borders
- **Shape Controls**: Adjust border width, corner radius, taper amount, and tab dimensions
- **Image Transforms**: Scale, rotate, skew, and position your images with precision
- **Visual Effects**: Apply blend modes, opacity, blur, brightness, contrast, and saturation adjustments

### AI-Powered Features
- **Gemini AI Integration**: Get intelligent color suggestions based on your uploaded image
- **Color Harmony Tools**: Generate complementary, analogous, triadic, and monochromatic color schemes
- **Smart Presets**: Professional color combinations designed for modern aesthetics

### Professional Tools
- **Custom Presets**: Save and manage your own color combinations
- **Settings Export/Import**: Share configurations via clipboard
- **Drop Shadow System**: Add realistic shadows with customizable parameters
- **Responsive Design**: Works perfectly on desktop and mobile devices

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

#### AI Color Suggestions
1. Add your Gemini API key in Advanced Settings
2. Upload an image
3. Click "✨ AI Colors" for intelligent color recommendations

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
│   │   ├── gemini-api.ts   # AI integration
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
- **AI Integration**: Google Gemini API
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

## 🤖 AI Features Setup

### Gemini API Integration
1. Get your free API key at [Google AI Studio](https://makersuite.google.com/app/apikey)
2. Open the application
3. Navigate to Advanced Settings
4. Enter your API key and click "💾 Save Key"
5. Test the connection with "🧪 Test Connection"

**Note**: Your API key is stored locally in your browser and never transmitted to our servers.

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
- **Google Gemini AI**: Intelligent color suggestion capabilities
- **Tailwind CSS**: Utility-first CSS framework
- **Inter Font Family**: Clean, readable typography

---

**Made with ❤️ for creative developers and designers**

*Transform your ordinary folders into beautiful, personalized icons!*

## 🧪 Gemini proxy (local development)

A lightweight Node proxy is included at `server/gemini-proxy.js` to keep your
Gemini API key off the browser during development. This proxy accepts a JSON
POST and forwards the request to the Gemini image generation endpoint, returning
base64-encoded image data and any returned text.

Quick start (local):

1. Copy the example env and add your key:

```bash
cp .env.example .env
# edit .env and set GEMINI_API_KEY
```

2. Install the minimal server deps and start the proxy:

```bash
npm install express dotenv
node server/gemini-proxy.js
```

3. Example request (curl):

```bash
curl -s -X POST http://localhost:5174/api/gemini/generate \
   -H "Content-Type: application/json" \
   -d '{"prompt":"Create a kawaii sticker of a red panda wearing a tiny bamboo hat", "images": [] }' \
   | jq .
```

Notes & security:
- This proxy is intended for local development only. If you deploy it, protect
   it with authentication and never expose your API key.
- The repo intentionally does not commit `.env` files. Use `.env.example`.
- You can adapt `server/gemini-proxy.js` to add limits, auth, or serverless
   bindings (Vercel/Netlify) if needed.


## ☁️ Deploying to Vercel (secure Gemini)

In production, this app uses same-origin serverless API routes so your Gemini API key stays on the server and is never embedded in the client bundle.

Endpoints (created under `api/gemini/...`):
- `GET  /api/gemini/config` – returns `{ hasApiKey: boolean }`
- `POST /api/gemini/generate`
- `POST /api/gemini/colors/from-image`
- `POST /api/gemini/colors/from-prompt`

Setup in Vercel:
1. In your Vercel project, add an Environment Variable:
   - Key: `GEMINI_API_KEY`
   - Value: your Gemini key
   - Target: Production (and Preview if desired)
2. Deploy. The frontend automatically uses same-origin `/api` on HTTPS.

Notes:
- Do NOT use `VITE_GEMINI_API_KEY` in production (that exposes the key to the browser).
- On HTTPS, the app avoids `http://localhost:5174` to prevent mixed-content errors.
- Large base64 uploads may hit serverless limits; consider client-side resizing or an upload flow if needed.

