// ** External Imports
import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { defineConfig } from "cypress";
import { resolve } from "node:path";
import { fileURLToPath, URL } from "node:url";

const __dirname = fileURLToPath(new URL(".", import.meta.url));

export default defineConfig({
  component: {
    viewportWidth: 1280,
    viewportHeight: 720,
    specPattern: "src/**/*.cy.tsx",
    setupNodeEvents(on) {
      on("before:browser:launch", (browser, launchOptions) => {
        // Headless Chrome reports `hover: none`, which turns off the `hover:` classes.
        if (browser.family === "chromium") {
          launchOptions.args.push(
            "--blink-settings=primaryHoverType=2,availableHoverTypes=2,primaryPointerType=4,availablePointerTypes=4",
          );
        }

        return launchOptions;
      });
    },
    retries: {
      runMode: 2,
      openMode: 0,
    },
    devServer: {
      bundler: "vite",
      framework: "react",
      viteConfig: {
        plugins: [react(), tailwindcss()],
        cacheDir: resolve(__dirname, ".cache/vite-cypress"),
        resolve: {
          alias: {
            "@": resolve(__dirname, "src"),
          },
        },
      },
    },
  },
});
