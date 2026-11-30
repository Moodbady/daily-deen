import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { VitePWA } from "vite-plugin-pwa";

export default defineConfig({
  plugins: [
    react(),
    VitePWA({
      registerType: "autoUpdate",
      includeAssets: ["icon-192.png", "icon-512.png", "apple-touch-icon.png"],
      manifest: {
        name: "Daily Deen - إيمان يومي",
        short_name: "Daily Deen",
        description: "تطبيق إسلامي يعمل بدون إنترنت",
        lang: "ar",
        dir: "rtl",
        start_url: "/",
        scope: "/",
        display: "standalone",
        orientation: "portrait",
        background_color: "#f7f4ee",
        theme_color: "#f7f4ee",
        icons: [
          { src: "icon-192.png", sizes: "192x192", type: "image/png" },
          { src: "icon-512.png", sizes: "512x512", type: "image/png" },
          { src: "icon-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
        ],
      },
      workbox: {
        // نص القرآن مضمّن في ملف JavaScript ويتجاوز الحد الافتراضي 2 ميغابايت
        maximumFileSizeToCacheInBytes: 5 * 1024 * 1024,
        // كل الملفات الثابتة تُخزَّن مسبقاً عند أول فتح
        globPatterns: ["**/*.{js,css,html,png,svg,json,woff2}"],
        navigateFallback: "/index.html",
      },
    }),
  ],
});
