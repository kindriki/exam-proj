import { resolve } from "node:path";
import { defineConfig } from "vite";
import tailwindcss from "@tailwindcss/vite";

const page = name => resolve(import.meta.dirname, "src", name);

export default defineConfig({
  root: "src",
  envDir: import.meta.dirname,
  plugins: [tailwindcss()],
  server: {
    host: "0.0.0.0",
    port: 5173,
    strictPort: true,
    allowedHosts: process.env.CODESPACE_NAME
      ? [process.env.CODESPACE_NAME + "-5173." +
         process.env.GITHUB_CODESPACES_PORT_FORWARDING_DOMAIN]
      : []
  },
  build: {
    outDir: "../public",
    emptyOutDir: true,
    rollupOptions: {
      input: {
        index: page("index.html"),
        admin: page("admin.html")
      }
    }
  }
});