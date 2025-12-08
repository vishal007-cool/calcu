import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import { VitePWA } from "vite-plugin-pwa";

export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
    VitePWA({
      registerType: "autoUpdate",
      includeAssets: ["pwa-192x192.png", "pwa-512x512.png"],
      manifest: {
        name: "Todo List App",
        short_name: "Todo",
        description: "A simple PWA Todo List",
        theme_color: "#000000",
        background_color: "#ffffff",
        display: "standalone",
        start_url: "/todo-list/",
        scope: "/todo-list/",
        icons: [
          {
            src: "/todo-list/pwa-192x192.png",
            sizes: "192x192",
            type: "image/png"
          },
          {
            src: "/todo-list/pwa-512x512.png",
            sizes: "512x512",
            type: "image/png"
          }
        ]
      }
    })
  ],

  // IMPORTANT for GitHub Pages deployment
  base: "/todo-list/",
});
