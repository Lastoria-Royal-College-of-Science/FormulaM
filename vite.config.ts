import { defineConfig } from "vite-plus";

/**
 * Default plugins from Oxlint (see https://oxc.rs/docs/guide/usage/linter/plugins.html).
 */
const defaultPlugins = ["eslint", "typescript", "unicorn", "oxc"] as const;
/**
 * Project-specific plugins for the linter.
 */
const projectPlugins = ["import", "vitest"] as const;

export default defineConfig({
  fmt: {
    printWidth: 100,
    tabWidth: 2,
    useTabs: false,
    semi: true,
    singleQuote: false,
    quoteProps: "as-needed",
    trailingComma: "all",
    bracketSpacing: true,
    bracketSameLine: false,
    singleAttributePerLine: false,
    objectWrap: "preserve",

    endOfLine: "lf",
    insertFinalNewline: true,

    proseWrap: "preserve",
    htmlWhitespaceSensitivity: "css",
    embeddedLanguageFormatting: "auto",

    svelte: {
      indentScriptAndStyle: true,
      sortOrder: "options-scripts-markup-styles",
    },

    sortImports: {
      newlinesBetween: true,
      sortSideEffects: false,
      groups: [
        ["builtin", "external"],
        ["internal", "subpath"],
        ["parent", "sibling", "index"],
        "style",
        "unknown",
      ],
    },

    sortPackageJson: {
      sortScripts: false,
    },

    // FormulaM uses UnoCSS rather than Tailwind CSS. Keep class ordering under
    // project control unless Oxfmt gains first-class UnoCSS-aware sorting.
    sortTailwindcss: false,

    ignorePatterns: [
      "**/dist/**",
      "**/coverage/**",
      "**/playwright-report/**",
      "**/test-results/**",
      "*.min.*",
    ],
  },
  lint: {
    options: {
      // TypeScript/Svelte type checking remains owned by `pnpm run check`
      // (`pnpm run check` from the workspace root).
      typeAware: false,
      typeCheck: false,
    },

    categories: {
      correctness: "error",
      suspicious: "warn",
      perf: "warn",

      // Formatting and stylistic consistency are handled by Oxfmt.
      style: "off",

      // Keep stricter policy rules opt-in to avoid noisy first adoption.
      pedantic: "off",
      restriction: "off",

      // Nursery rules may change; do not make them part of the stable gate.
      nursery: "off",
    },

    plugins: [...defaultPlugins, ...projectPlugins],

    env: {
      browser: true,
    },

    rules: {
      "no-console": "warn",
      "no-debugger": "error",
    },

    overrides: [
      {
        files: ["apps/*/src/**/*.svelte"],
        rules: {
          "eslint/no-unassigned-vars": "off",
        },
      },
      {
        files: ["**/*.config.ts"],
        env: {
          node: true,
        },
        rules: {
          "no-console": "off",
        },
      },
      {
        files: ["apps/*/tests/**/*.ts", "packages/*/tests/**/*.ts", "**/*.test.ts", "**/*.spec.ts"],
        env: {
          node: true,
        },
        rules: {
          "vitest/no-focused-tests": "error",
          "vitest/no-disabled-tests": "warn",
        },
      },
      {
        files: ["apps/*/e2e/**/*.ts"],
        env: {
          browser: true,
          node: true,
        },
        rules: {
          "no-console": "off",
        },
      },
    ],

    ignorePatterns: [
      "**/node_modules/**",
      "**/dist/**",
      "**/coverage/**",
      "**/playwright-report/**",
      "**/test-results/**",
      "*.min.*",
    ],
  },
});
