import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  server: {
    // Frontend se "/api" wali request backend (5000) ko chali jayegi
    proxy: { "/api": "http://localhost:5000" },
  },
});
