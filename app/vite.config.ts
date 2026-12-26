import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

export default defineConfig({
  plugins: [react()],
  clearScreen: false,
  // The CSP allows no `data:` URLs, so every asset, such as a font or the icon, must stay a file.
  build: { assetsInlineLimit: 0 },
  // Tauri's devUrl is fixed, so fail instead of moving to another port.
  // Watching Cargo's target directory fails on Windows while files are locked.
  server: { port: 5180, strictPort: true, watch: { ignored: ["**/src-tauri/**"] } },
});
