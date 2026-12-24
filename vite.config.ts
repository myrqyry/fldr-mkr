import { defineConfig } from 'vite';

// Base is relative so the built site works on GitHub Pages project sites
// (https://<user>.github.io/<repo>/) as well as a custom domain or root.
export default defineConfig({
  root: '.',
  base: './',
  build: {
    outDir: 'dist',
    assetsDir: 'assets',
  },
  server: {
    port: 3000,
    open: true,
  },
});