import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { resolve } from "path";

// One HTML page per address, so giftdrive.projectnemo.org/the-math.html etc. keep working.
export default defineConfig({
  plugins: [react()],
  build: {
    rollupOptions: {
      input: {
        main: resolve(__dirname, "index.html"),
        math: resolve(__dirname, "the-math.html"),
        contact: resolve(__dirname, "contact.html"),
        privacy: resolve(__dirname, "privacy.html"),
        packing: resolve(__dirname, "packing.html"),
        getinvolved: resolve(__dirname, "get-involved.html"),
        shopping: resolve(__dirname, "shopping.html"),
        ourcrew: resolve(__dirname, "our-crew.html"),
        needhelp: resolve(__dirname, "need-help.html"),
      },
    },
  },
});
