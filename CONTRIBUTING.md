# Contributing to FormulaM

Follow the [LRCS contribution guidelines](https://github.com/Lastoria-Royal-College-of-Science/.github/blob/main/CONTRIBUTING.md) and the FormulaM requirements below for scientific results, mass data, and the Web application.

Use the templates in [`.github/ISSUE_TEMPLATE/`](.github/ISSUE_TEMPLATE/) to report a bug, question a scientific result, request a feature, or suggest a documentation change. For an unexpected result, include the observed $m/z$, charge, tolerance and units, element ranges, and the result you expected.

Discuss changes to scientific assumptions, mass data, dependencies, deployment, or major UI features in an issue before starting work.

## Development setup

Use Node.js 26.0.0 or later and the pnpm version pinned in [`package.json`](package.json). Run commands from the repository root. Use the workspace scripts with local Vite+ commands. Avoid `vp run`, task caching, and `pnpm run lint:fix`, which can disrupt formatting. Keep `svelte-check` and `tsc` for type checking.

```bash
pnpm install
pnpm run dev
```

Before running browser tests for the first time, install Chromium for Playwright.

```bash
pnpm --filter @formulam/web exec playwright install chromium
```

On Linux systems that also need browser libraries, use the CI installation command below.

## Checks before submitting

Start with the smallest test that exercises your change. For code, data, UI, dependency, or configuration changes, follow the order in [`.github/workflows/ci-cd.yml`](.github/workflows/ci-cd.yml).

```bash
pnpm run format:check
pnpm run lint
pnpm run check
pnpm run test
pnpm run build
pnpm --filter @formulam/web exec playwright install --with-deps chromium
pnpm run e2e
```

Skip the browser installation step locally if Chromium and its dependencies are already installed. For documentation-only changes, run `pnpm run format:check` and verify links and commands.

Playwright starts the development server locally. To reproduce CI, build first, stop any server on port 5173, and set `CI=true` for `pnpm run e2e`. This runs the tests against the production build in `apps/web/.cloudflare/output/v1/`. Use `pnpm run preview` to inspect that build manually.

For deployment changes, run `pnpm run deploy --dry-run` after building. It checks the existing assets locally without uploading them.

### Diagnosing test failures

Vitest and Playwright each run smoke tests before regression tests. If a smoke test fails, use the corresponding command below to investigate the remaining tests.

```bash
pnpm --filter @formulam/web run test --project regression --bail=0
pnpm --filter @formulam/web run e2e --project regression --no-deps
```

After fixing the failure, rerun the default `pnpm run test` or `pnpm run e2e` command to verify both stages.

## Engineering guidelines

Follow the [workspace layout](README.md#how-formulam-works). Keep search, import, and export in the browser without a backend, account, secrets, external services, or telemetry. Keep reusable TypeScript transformations independent of Svelte. Components manage input, events, rendering, and accessibility.

Prefer existing workspace commands and test suites over standalone scripts. Write new Node.js tools in TypeScript unless a tool requires another format. Keep package-specific tools in the package that owns the behavior.

### Scientific behavior

- Treat the input as observed $m/z$. Require explicit charge and preserve the bare-ion electron-mass correction in the [calculation model](README.md#calculation-model). Treat changes to the model separately from numerical and presentation changes.
- Keep formula enumeration and tolerance calculations in the core. Run long searches through the Web Worker so the interface stays responsive.
- Keep calculation precision independent of display rounding. Sorting, filtering, rendering, and export must preserve formulae, masses, charges, Da and ppm errors, spectrum assignments, and annotations.
- For changes to scientific results, explain why they changed. Compare the previous and proposed results for the same observed $m/z$, charge, tolerance with units, and element ranges.

[`packages/mass-data/src/masses.json`](packages/mass-data/src/masses.json) is the sole mass-data source. For a data update, follow [`packages/mass-data/README.md`](packages/mass-data/README.md) and run `pnpm run validate:data`. Keep schema and integrity checks in that package. Load its exported JSON as a hashed Vite asset without checking a copy into the Web app.

### Formula representation and rendering

Keep the raw formula encoding for calculations and storage. Convert to mhchem only for display or copying. Show the mass number in `[13C]` as a left superscript without isotope brackets. Preserve ion brackets as in `[C6H12O6]+`.

Render DOM formulas with the shared KaTeX and mhchem implementation. Support whole-expression selection by click and keyboard except where it conflicts with controls or interaction is disabled, such as sort buttons and pointer-disabled tooltips. Let line boxes expand vertically. Use display math for standalone equations and horizontal scrolling only when width is constrained.

Use the shared formula display tokens with the rich-text plot renderer for spectrum annotations and PNG/PDF labels.

### UI and accessibility

Preserve keyboard operation, focus behavior, and screen-reader labels. Show clear errors for invalid scientific inputs and data-loading failures.

Use UnoCSS for reusable styles and component styles for private layout details. Keep [`apps/web/src/styles/global.css`](apps/web/src/styles/global.css) limited to design tokens, resets, and global element behavior.

### Tests

Use `vite-plus/test` for unit tests. Add a focused regression test for each behavior change. Keep existing assertions intact unless the expected behavior changes.

- Place Vitest tests in [`apps/web/tests/`](apps/web/tests/). Keep the smoke suite in [`apps/web/tests/smoke.test.ts`](apps/web/tests/smoke.test.ts).
- Place Playwright tests in [`apps/web/e2e/`](apps/web/e2e/). Put smoke tests directly in that directory and include `@smoke` in their titles.
- Keep smoke gating in runner configuration and use one package script per suite. Configure ordering in [`apps/web/vite.config.ts`](apps/web/vite.config.ts) and [`apps/web/playwright.config.ts`](apps/web/playwright.config.ts).
- When a test needs real spectrum data, use [`examples/Kaempferol.csv`](examples/Kaempferol.csv) and identify the fixture in the pull request.

## Dependencies

Keep application dependencies small and browser-compatible. Explain why a new runtime dependency is needed. Add it to the package that uses it and include the updated [`pnpm-lock.yaml`](pnpm-lock.yaml) in the same change.

```bash
pnpm --filter @formulam/web add <package>
pnpm --filter @formulam/web add -D <package>
pnpm --filter @formulam/mass-data add -D <package>
```

Reserve the root package for workspace scripts and shared tooling. Use `workspace:*` for internal dependencies. The Web app can depend on mass-data. Keep mass-data independent of the Web app.

## Publication

Pull requests and pushes run the checks and build. Only a push to `main` publishes the static assets tested by Playwright from the same runner. Keep the Vite base at `/` for the custom domain and keep `workersDev` and `previewUrls` disabled. After publication, check mass-data loading, a known search, and any affected import, assignment, or export flow using public example data.

## Documentation

Use forward slashes. In top-level reader-facing Markdown, use relative links with inline-code labels for tracked paths and plain inline code for generated paths.

## Commit messages

Write commit messages in English and follow [Conventional Commits](https://www.conventionalcommits.org/en/v1.0.0/).

## Pull requests

Branch from `main`. Use [`.github/pull_request_template.md`](.github/pull_request_template.md) to record the scientific comparisons and browser checks relevant to your change.
