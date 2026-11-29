import path from "path"
import tailwindcss from "@tailwindcss/vite"
import react from "@vitejs/plugin-react"
import { defineConfig } from "vite"
import { layoutStorageKey, pagesBase } from "./src/canvas/layout-key.ts"

const base = pagesBase(process.env.VITE_BASE)
const layoutKeyLiteral = JSON.stringify(layoutStorageKey(base))

// index.html reads this before the module loads so the theme does not flash.
function layoutStorageKeyHtml(literal: string) {
  return {
    name: "layout-storage-key",
    transformIndexHtml(html: string) {
      if (!html.includes("__LAYOUT_STORAGE_KEY__")) {
        throw new Error("index.html is missing __LAYOUT_STORAGE_KEY__")
      }
      return html.replaceAll("__LAYOUT_STORAGE_KEY__", literal)
    },
  }
}

// https://vite.dev/config/
export default defineConfig({
  base,
  plugins: [react(), tailwindcss(), layoutStorageKeyHtml(layoutKeyLiteral)],
  resolve: {
    alias: {
      "@": path.resolve(import.meta.dirname, "./src"),
    },
  },
  server: {
    host: "127.0.0.1",
    port: 43123,
    strictPort: true,
  },
})
