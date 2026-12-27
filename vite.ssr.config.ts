import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tsconfigPaths from "vite-tsconfig-paths";

export default defineConfig({
  plugins: [react(), tsconfigPaths()],
  build: {
    ssr: "src/render-static.tsx",
    outDir: "dist/ssr",
    emptyOutDir: true,
    rollupOptions: {
      output: {
        entryFileNames: "render-static.mjs",
      },
    },
  },
});
