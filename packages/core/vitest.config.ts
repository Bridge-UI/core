// ** External Imports
import { resolve } from "node:path";
import { fileURLToPath, URL } from "node:url";
import { defineConfig } from "vitest/config";

const __dirname = fileURLToPath(new URL(".", import.meta.url));

export default defineConfig({
  resolve: {
    alias: { "@": resolve(__dirname, "src") },
  },
  test: {
    name: "core",
    // Files share the modules of their worker, which saves most of the import
    // time. Tests must clean up the global state they change.
    isolate: false,
    root: __dirname,

    include: ["src/**/*.test.ts"],
  },
});
