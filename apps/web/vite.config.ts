import { cloudflare } from "@cloudflare/vite-plugin";
import { svelte } from "@sveltejs/vite-plugin-svelte";
import UnoCSS from "unocss/vite";
import { defineConfig, lazyPlugins } from "vite-plus";

export default defineConfig({
  base: "/",
  plugins: lazyPlugins(() => [UnoCSS(), svelte(), cloudflare()]),
  worker: {
    format: "es",
  },
  test: {
    bail: 1,
    fileParallelism: true,
    sequence: {
      concurrent: false,
    },
    projects: [
      {
        extends: true,
        test: {
          name: "smoke",
          include: ["tests/smoke.test.ts"],
          sequence: {
            concurrent: false,
            groupOrder: 0,
          },
        },
      },
      {
        extends: true,
        test: {
          name: "regression",
          include: ["tests/**/*.test.ts"],
          exclude: ["tests/smoke.test.ts"],
          sequence: {
            concurrent: false,
            groupOrder: 1,
          },
        },
      },
    ],
  },
});
