import { fileURLToPath } from "node:url";
import { defineConfig } from "astro/config";
import react from "@astrojs/react";
import tailwindcss from "@tailwindcss/vite";

export default defineConfig({
  site: "https://hypersnap.org",
  output: "static",
  trailingSlash: "never",
  // Astro hashes the inline scripts and styles generated for each static page.
  // The host sets frame-ancestors in public/_headers because it needs an HTTP header.
  security: {
    csp: {
      directives: [
        "default-src 'self'",
        "connect-src 'self'",
        "object-src 'none'",
        "frame-src 'none'",
        "img-src 'self' data: blob: https:",
        "font-src 'self' data:",
      ],
      // React uses per-element transition delays and positioning values.
      styleDirective: {
        resources: ["'self'", { resource: "'unsafe-inline'", kind: "attribute" }],
      },
    },
  },
  integrations: [react()],
  vite: {
    plugins: [tailwindcss()],
    resolve: {
      alias: {
        "@": fileURLToPath(new URL("./src", import.meta.url)),
      },
    },
  },
});
