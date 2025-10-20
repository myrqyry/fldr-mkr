# 📁✨ Folder Icon Generator

A powerful, open-source web application for creating stunning, custom folder icons. Built with vanilla TypeScript and Vite, this tool offers a real-time canvas preview, AI-powered color suggestions, and a deep set of customization options for developers and designers.

![Folder Icon Generator Preview](./docs/preview.png)

## 🌟 Key Features

*   **Real-Time Canvas Preview**: Instantly see your changes as you adjust settings.
*   **Deep Customization**: Control everything from shape and gradients to shadows and image effects.
*   **Multi-Stop Gradients**: Design intricate gradients for the folder body, back panel, and border.
*   **Image Transforms**: Precisely scale, rotate, skew, and position your custom image.
*   **Visual Effects**: Apply blend modes, opacity, and CSS-like filters (blur, brightness, contrast, saturation).
*   **AI Color Suggestions**: Integrate with the Gemini API to generate intelligent color palettes from your image.
*   **Color Harmony Tools**: Generate complementary, analogous, triadic, and monochromatic color schemes.
*   **Save & Share**: Save custom presets and export/import settings via the clipboard.
*   **High-Quality Export**: Download your final icon as a PNG in multiple resolutions (256px up to 2048px).

## 🚀 Getting Started (Local Development)

To run the Folder Icon Generator on your local machine, follow these steps.

1.  **Clone the Repository**
    ```bash
    git clone https://github.com/your-username/folder-icon-generator-v2.git
    cd folder-icon-generator-v2
    ```

2.  **Install Dependencies**
    This project uses `npm` for package management.
    ```bash
    npm install
    ```

3.  **Run the Development Server**
    Start the Vite development server. The application will be available at `http://localhost:5173`.
    ```bash
    npm run dev
    ```

4.  **Run Tests**
    The project uses Vitest for testing. Run the test suite with:
    ```bash
    npm test
    ```

5.  **Build for Production**
    To create a production-ready build in the `dist/` directory, run:
    ```bash
    npm run build
    ```

## 🛠️ Project Structure

The codebase is organized into a modular architecture to keep features decoupled and maintainable.

```
/
├── index.html              # Main HTML entry point
├── src/
│   ├── js/                 # Core TypeScript modules
│   │   ├── main.ts         # Main application entry point
│   │   ├── state.ts        # Global state management (single source of truth)
│   │   ├── drawing.ts      # All HTML5 Canvas drawing and rendering logic
│   │   ├── events.ts       # Centralized UI event listeners and handlers
│   │   ├── dom.ts          # DOM manipulation and UI update logic
│   │   ├── presets.ts      # Logic for saving and loading custom presets
│   │   ├── gradients.ts    # Gradient creation and UI management
│   │   ├── shadow.ts       # Drop shadow calculation and rendering
│   │   ├── gemini-api.ts   # Integration with the Google Gemini API
│   │   └── ...and more     # Other feature-specific modules
│   └── styles/             # CSS stylesheets
├── vite.config.ts          # Vite build and development configuration
└── package.json            # Project dependencies and scripts
```

### Technology Stack
- **Framework**: Vanilla TypeScript with Vite for a fast development experience.
- **Rendering**: HTML5 Canvas API for high-performance, real-time graphics.
- **Styling**: Tailwind CSS and custom CSS components for a modern UI.
- **AI Integration**: Google Gemini API for color palette generation.
- **Testing**: Vitest with `jsdom` for unit and integration tests.

## 🎯 Project Roadmap

We have an exciting roadmap of features we plan to add. Contributions are welcome!

### Planned Features
- [ ] **Batch Processing**: Generate multiple icons from a set of images at once.
- [ ] **Template System**: Save and share complete folder icon templates.
- [ ] **Export Formats**: Add support for SVG and ICO export formats.
- [ ] **Cloud Sync**: Optional synchronization of presets to cloud storage.
- [ ] **Undo/Redo**: A complete history management system for edits.

### Enhancements
- [ ] **Advanced Filters**: More granular image processing options.
- [ ] **Layer System**: Support for multiple image layers.
- [ ] **Vector Support**: Ability to use SVG files as input.

## 🤝 Contributing

This project thrives on community contributions! Whether it's improving the UI, optimizing performance, or adding new features, your help is welcome.

### How to Contribute
1.  Fork the repository.
2.  Create a new branch for your feature (`git checkout -b feature/AmazingFeature`).
3.  Commit your changes (`git commit -m 'Add some AmazingFeature'`).
4.  Push to the branch (`git push origin feature/AmazingFeature`).
5.  Open a Pull Request.

Please report any bugs or suggest features by opening an issue.

## 📄 License

This project is licensed under the MIT License. See the `LICENSE` file for details.

## 🙏 Acknowledgments

-   **Catppuccin Color Palette**: For the beautiful default color scheme.
-   **Google Gemini AI**: For the intelligent color suggestion capabilities.
-   **Tailwind CSS**: For the utility-first CSS framework.
-   **Inter Font Family**: For the clean and readable typography.

---

**Made with ❤️ for creative developers and designers.**
