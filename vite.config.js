
import { defineConfig } from "vite";
import { fileURLToPath } from "node:url";

export default defineConfig({
  base: "./",

  build: {
    rolldownOptions: {
      input: {
        discover: fileURLToPath(
          new URL("./index.html", import.meta.url)
        ),
        details: fileURLToPath(
          new URL("./details.html", import.meta.url)
        ),
        library: fileURLToPath(
          new URL("./library.html", import.meta.url)
        ),
        dashboard: fileURLToPath(
          new URL("./dashboard.html", import.meta.url)
        ),
      },
    },
  },
});
