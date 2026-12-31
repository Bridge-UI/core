// ** External Imports
import { readdirSync } from "node:fs";
import { resolve } from "node:path";
import { fileURLToPath, URL } from "node:url";
import { defineConfig } from "vite";
import dts from "vite-plugin-dts";

const __dirname = fileURLToPath(new URL(".", import.meta.url));

const srcDir = resolve(__dirname, "src");

const entries = Object.fromEntries(
  (readdirSync(srcDir, { recursive: true }) as string[])
    .filter((f) => f.endsWith(".ts"))
    .filter((f) => !f.includes("__tests__"))
    .map((f) => [f.replace(/\.ts$/, ""), resolve(srcDir, f)]),
);

export default defineConfig({
  resolve: {
    alias: { "@": resolve(__dirname, "src") },
  },
  plugins: [
    dts({
      tsconfigPath: "./tsconfig.json",
      entryRoot: resolve(__dirname, "src"),
      beforeWriteFile: (filePath, content) => ({
        filePath,
        content: content.replace(/\{\n\}/g, "{}"),
      }),
    }),
  ],
  build: {
    lib: {
      entry: entries,
      formats: ["es"],
    },
    rollupOptions: {
      output: {
        preserveModules: true,
        preserveModulesRoot: "src",
      },
      external: [
        "uqr",
        "clsx",
        /^echarts/,
        /^@tiptap\//,
        /^es-toolkit/,
        "tailwind-merge",
        "@floating-ui/dom",
        "@tanstack/virtual-core",
      ],
    },
  },
});
