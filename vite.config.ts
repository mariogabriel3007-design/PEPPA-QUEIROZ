import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  // IMPORTANT: Keep base "./" for subdirectory deployments and assetsDir "" (empty)
  // so CSS url() references resolve correctly relative to images at the root level.
  // Without this, CSS urls like url('images/bg.png') would incorrectly resolve to /assets/images/bg.png
  base: "./",
  build: {
    assetsDir: "",
  },
});
