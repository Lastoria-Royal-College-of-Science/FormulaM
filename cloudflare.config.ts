import { defineConfig } from "cf/config";

export default defineConfig({
  worker: {
    name: "formulam",
    compatibilityDate: "2026-12-21",
    workersDev: false,
    previewUrls: false,
  },
});
