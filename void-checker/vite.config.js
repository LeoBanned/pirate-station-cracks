import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
// Tauri expects a fixed port; see https://tauri.app/v2/guide/frontend/vite/
var host = process.env.TAURI_DEV_HOST;
export default defineConfig({
    plugins: [react()],
    clearScreen: false,
    server: {
        port: 1420,
        strictPort: true,
        host: host || false,
        hmr: host
            ? {
                protocol: "ws",
                host: host,
                port: 1421,
            }
            : undefined,
        watch: {
            ignored: ["**/src-tauri/**"],
        },
    },
    build: {
        target: "es2020",
        outDir: "dist",
        emptyOutDir: true,
    },
});
