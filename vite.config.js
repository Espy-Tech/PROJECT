import { cpSync } from "node:fs";
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  build: {
    sourcemap: true
  },
  plugins: [
    react(),
    {
      name: "copy-assignment-assets",
      apply: "build",
      closeBundle() {
        cpSync(
          new URL("./project", import.meta.url),
          new URL("./dist/project", import.meta.url),
          { recursive: true }
        );
      }
    }
  ],
  publicDir: false
});
