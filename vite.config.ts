import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import path from "node:path";

// https://vite.dev/config/
export default defineConfig(({ isSsrBuild }) => ({
  // Custom domain (prolog-cycling.com) serves from the root, not a
  // /prolog-cycling/ subpath — see public/CNAME.
  base: '/',
  plugins: [react()],
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
  build: {
    outDir: "dist",
    sourcemap: true,
    // The --ssr build only feeds scripts/prerender.mjs.
    copyPublicDir: !isSsrBuild,
  },
}));
