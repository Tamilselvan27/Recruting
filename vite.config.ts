import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import fs from "fs";
import tailwindcss from "@tailwindcss/vite";
import { resolve } from "path";
// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss()],
  define: {
    global: "globalThis",
  },
  build: {
    rollupOptions: {
      input: {
        main: resolve(__dirname, "index.html"),
        admin: resolve(__dirname, "index_Public.html"),
      },
    },
  },
  server: {
    port: 53000,
    https: {
      cert: process.env.SSL_CRT_FILE
        ? fs.readFileSync(process.env.SSL_CRT_FILE)
        : undefined,
      key: process.env.SSL_KEY_FILE
        ? fs.readFileSync(process.env.SSL_KEY_FILE)
        : undefined,
    },
  },
});
