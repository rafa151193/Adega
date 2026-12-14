import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

const apiTarget = process.env.VITE_API_TARGET || "http://localhost:3000";

export default defineConfig({
  plugins: [react()],
  server: {
    proxy: {
      "/auth": { target: apiTarget, changeOrigin: true },
      "/bebidas": { target: apiTarget, changeOrigin: true },
      "/comentarios": { target: apiTarget, changeOrigin: true },
      "/usuarios": { target: apiTarget, changeOrigin: true },
    },
  },
});
