# Contributing to FormulaM

Use the templates in [`.github/ISSUE_TEMPLATE/`](.github/ISSUE_TEMPLATE/) to report a bug, question a scientific result, request a feature, or suggest a documentation change. For an unexpected result, include the observed $m/z$, charge, tolerance and units, element ranges, and the result you expected.

Discuss changes to scientific assumptions, mass data, dependencies, deployment, or major UI features in an issue before starting work.

## Development setup

Use Node.js 26.0.0 or later and the pnpm version pinned in [`package.json`](package.json). Run commands from the repository root. The pnpm scripts use the local Vite+ toolchain.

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

Start with the smallest test that exercises your change. For code, data, UI, or deployment changes, follow the order in [`.github/workflows/ci-cd.yml`](.github/workflows/ci-cd.yml).

```bash
pnpm run format:check
pnpm run lint
pnpm run check
pnpm run test
pnpm run build
pnpm --filter @formulam/web exec playwright install --with-deps chromium
pnpm run e2e
```

Skip the browser installation step locally if Chromium and its dependencies are already installed. For documentation-only changes, check formatting and links and mention any skipped checks in the pull request.

Playwright starts the development server locally. To reproduce CI, build first, stop any server on port 5173, and set `CI=true` for `pnpm run e2e`. This runs the tests against the production build in `apps/web/dist/`. Use `pnpm run preview` to inspect that build manually.

For deployment changes, run `pnpm run deploy --dry-run` after building. It checks the existing assets locally without uploading them. Keep the Vite base at `/` for the custom domain.

### Diagnosing test failures

Vitest and Playwright each run smoke tests before regression tests. If a smoke test fails, use the corresponding command below to investigate the remaining tests.

```bash
pnpm --filter @formulam/web run test --project regression --bail=0
pnpm --filter @formulam/web run e2e --project regression --no-deps
```

After fixing the failure, rerun the default `pnpm run test` or `pnpm run e2e` command to verify both stages.

## Where to make changes

The pnpm workspace contains a static Svelte application and a private mass-data package. Search, import, and export run in the browser without a backend.

| Location                                               | Responsibility                                                               |
| ------------------------------------------------------ | ---------------------------------------------------------------------------- |
| [`apps/web/src/core/`](apps/web/src/core/)             | TypeScript calculations, parsing, validation, formatting, plots, and exports |
| [`apps/web/src/workers/`](apps/web/src/workers/)       | Long-running searches and the worker protocol                                |
| [`apps/web/src/components/`](apps/web/src/components/) | Svelte rendering, input state, events, and accessibility                     |
| [`apps/web/src/styles/`](apps/web/src/styles/)         | UnoCSS shortcuts, design tokens, and global styles                           |
| [`packages/mass-data/`](packages/mass-data/)           | Mass data, schema, and integrity checks                                      |

### Scientific behavior

- Treat the input as observed $m/z$. Require explicit charge and preserve the bare-ion electron-mass correction described in [`README.md`](README.md).
- Keep formula enumeration and tolerance calculations in the core. Run long searches through the Web Worker so the interface stays responsive.
- Preserve the meaning of formulae, charge states, Da and ppm errors, spectrum assignments, and annotations across the UI and exports.
- For an intentional change to scientific behavior, explain the rationale and give an example with the previous and proposed results.

[`packages/mass-data/src/masses.json`](packages/mass-data/src/masses.json) is the sole mass-data source. For a data update, follow [`packages/mass-data/README.md`](packages/mass-data/README.md) and run `pnpm run validate:data`. Avoid unrelated reformatting or changes to decimal strings.

### UI and accessibility

Preserve keyboard operation, focus behavior, and screen-reader labels. Show clear errors for invalid scientific inputs and data-loading failures.

Use UnoCSS for reusable styles and component styles for private layout details. Keep [`apps/web/src/styles/global.css`](apps/web/src/styles/global.css) limited to design tokens, resets, and global element behavior.

### Tests

Add a focused regression test for each behavior change. Keep existing assertions intact unless the expected behavior changes.

- Place Vitest tests in [`apps/web/tests/`](apps/web/tests/). Keep the smoke suite in [`apps/web/tests/smoke.test.ts`](apps/web/tests/smoke.test.ts).
- Place Playwright tests in [`apps/web/e2e/`](apps/web/e2e/). Put smoke tests directly in that directory and include `@smoke` in their titles.
- Keep test ordering in [`apps/web/vite.config.ts`](apps/web/vite.config.ts) and [`apps/web/playwright.config.ts`](apps/web/playwright.config.ts).
- When a test needs real spectrum data, use [`examples/Kaempferol.csv`](examples/Kaempferol.csv) and identify the fixture in the pull request.

## Dependencies

Keep application dependencies small and browser-compatible. Explain why a new runtime dependency is needed. Add it to the package that uses it and include the updated [`pnpm-lock.yaml`](pnpm-lock.yaml) in the same change.

```bash
pnpm --filter @formulam/web add <package>
pnpm --filter @formulam/web add -D <package>
pnpm --filter @formulam/mass-data add -D <package>
```

Reserve the root package for workspace scripts and shared tooling. Use `workspace:*` for internal dependencies. The Web app can depend on mass-data. Keep mass-data independent of the Web app.

## Pull requests

Branch from `main` and open a focused pull request against `main`. Use [Conventional Commits](https://www.conventionalcommits.org/) with a descriptive subject.

```text
fix: preserve negative charge electron correction
test: cover mixed isotope formulae
```

Use [`.github/pull_request_template.md`](.github/pull_request_template.md) to explain the change, its impact, and how you verified it. Update the documentation when user-facing behavior changes.

## Security

Report suspected vulnerabilities privately to the maintainers. Keep credentials, private keys, and sensitive reproduction details out of public issues and pull requests.
