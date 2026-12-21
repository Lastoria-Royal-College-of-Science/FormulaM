# Contributing to FormulaM

Thank you for your interest in contributing to FormulaM.

FormulaM is a static, browser-only molecular formula search tool for high-resolution mass spectrometry observed `m/z` values. Contributions are welcome, but changes should preserve the project's scientific behavior, front-end-only architecture, and static deployment model unless a change is explicitly proposed and reviewed.

## Ways to contribute

You can contribute by:

- Reporting reproducible bugs
- Reporting unexpected scientific or calculation results
- Suggesting focused feature improvements
- Improving documentation
- Adding or improving tests
- Improving UI, accessibility, or usability
- Reviewing issues and pull requests

For large changes, open an issue before implementation work begins. This is especially important for scientific behavior changes, adduct support, mass-data changes, worker behavior, deployment changes, dependency changes, or broad refactors.

## Project overview

Use Node.js 26.0.0 or later and the pnpm version specified in [`package.json`](package.json). Run workspace scripts through pnpm. They use the project-local Vite+ CLI.

FormulaM is built with:

- Vite+ (Vite, Vitest, Oxlint, and Oxfmt)
- TypeScript
- Svelte
- UnoCSS
- Playwright
- Web Workers for long-running formula enumeration
- Cloudflare Workers Static Assets

FormulaM should remain front-end only. Do not add a required server, database, hosted API, runtime secret, account-bound service, telemetry, or required network call for normal search, import, or export behavior.

## Repository layout

Important paths:

- [`apps/web/`](apps/web/) Private `@formulam/web` application package
- [`packages/mass-data/`](packages/mass-data/) Private `@formulam/mass-data` package with schema types, integrity validation, and data tests
- [`packages/mass-data/src/masses.json`](packages/mass-data/src/masses.json) Single scientific source file loaded by the Web app as a hashed asset
- [`apps/web/src/core/`](apps/web/src/core/) Framework-independent scientific and data logic
- [`apps/web/src/components/`](apps/web/src/components/) Svelte UI, input state, events, and accessibility
- [`apps/web/src/workers/`](apps/web/src/workers/) Worker protocol and long-running search execution
- [`apps/web/src/styles/global.css`](apps/web/src/styles/global.css) Design tokens, resets, and truly global styles only
- [`apps/web/uno.config.ts`](apps/web/uno.config.ts) UnoCSS shortcuts, safelist, theme tokens, and utilities
- [`apps/web/tests/`](apps/web/tests/) Vitest coverage with root smoke tests, [`apps/web/tests/core/`](apps/web/tests/core/), [`apps/web/tests/components/`](apps/web/tests/components/), and [`apps/web/tests/integration/`](apps/web/tests/integration/)
- [`apps/web/e2e/`](apps/web/e2e/) Playwright browser-flow tests with root smoke tests tagged `@smoke`
- [`examples/`](examples/) Shared example and test input files such as [`examples/Kaempferol.csv`](examples/Kaempferol.csv)
- [`.github/workflows/`](.github/workflows/) CI and Cloudflare deployment
- [`pnpm-workspace.yaml`](pnpm-workspace.yaml) Workspace package discovery and cycle policy

Guidelines:

- Keep scientific calculations in [`apps/web/src/core/`](apps/web/src/core/).
- Keep formula enumeration and mass/tolerance calculations out of Svelte components.
- Keep Svelte components focused on rendering, input state, events, and accessibility.
- Keep long-running searches on the Web Worker path so large enumerations do not block the main UI thread.
- Keep [`packages/mass-data/src/masses.json`](packages/mass-data/src/masses.json) as the single scientific source file. Do not replace, regenerate, reformat, or normalize it unless the change explicitly requires that.
- Keep mass-data schema types and integrity validation in [`packages/mass-data/`](packages/mass-data/); do not maintain a second checked-in copy under the Web package.
- Keep global CSS limited to design tokens, resets, and truly global element-level behavior.
- Keep UnoCSS responsible for shortcuts, layout utilities, theme tokens, and design-system rules.

## Development setup

Use the package manager already present in the repository. The current project uses pnpm with [`pnpm-lock.yaml`](pnpm-lock.yaml).

Install dependencies:

```bash
pnpm install
```

Start the development server:

```bash
pnpm run dev
```

Build a production-ready static site:

```bash
pnpm run build
```

Preview the production build locally:

```bash
pnpm run preview
```

Run `pnpm run build` before `pnpm run preview` to inspect production output locally.

By default, `pnpm run e2e` uses the development server. With `CI=true`, Playwright starts `pnpm run preview` to test the existing production build in [`apps/web/dist/`](apps/web/dist/). To reproduce this locally, run `pnpm run build` first and set `CI=true` for the E2E command.

## Available scripts

Workspace scripts are defined in [`package.json`](package.json). Web package scripts and dependencies are defined in [`apps/web/package.json`](apps/web/package.json).

Do not rely on scripts that are not present in [`package.json`](package.json) in your branch. If documentation mentions a missing script, either update the documentation or add the script intentionally with the relevant implementation.

## Checks before submitting

Run the narrowest relevant check first while developing. Before opening a pull request that touches shared TypeScript, scientific logic, data loading, spectrum import/export, worker behavior, deployment configuration, or UI behavior, follow the full automated check order in [`.github/workflows/ci-cd.yml`](.github/workflows/ci-cd.yml).

For documentation-only changes, explain in the pull request if code checks were not run.

The Web package Vitest configuration uses two projects: `smoke` runs [`apps/web/tests/smoke.test.ts`](apps/web/tests/smoke.test.ts) first, and `regression` runs all non-smoke Vitest files under [`apps/web/tests/`](apps/web/tests/) after smoke passes. If smoke is already failing and you need diagnostic access to the remaining Vitest suite, run:

```bash
pnpm --filter @formulam/web run test --project regression --bail=0
```

Playwright also uses `smoke` and `regression` config projects. Playwright smoke tests must include `@smoke` in the test title. Default `pnpm run e2e` runs `@smoke` tests first because `regression` depends on `smoke`. If Playwright smoke is already failing and you need diagnostic access to the remaining browser tests, run:

```bash
pnpm --filter @formulam/web run e2e --project regression --no-deps
```

Use bypass commands only for diagnosis. The relevant default command, `pnpm run test` or `pnpm run e2e`, remains the final validation command. The automated check order is defined in [`.github/workflows/ci-cd.yml`](.github/workflows/ci-cd.yml).

For a focused mass-data check, run:

```bash
pnpm run validate:data
```

## Scientific behavior

FormulaM enumerates candidate molecular formulae from observed mass spectrometry `m/z` values. A returned formula is not a confirmed molecular identity or molecular structure.

Preserve these assumptions unless the issue or pull request explicitly changes them:

- User input mass is observed `m/z`, not neutral mass.
- Charge is required and explicit.
- FormulaM applies bare-ion electron-mass correction for charged species.
- FormulaM does not add adduct behavior by default.
- Preserve semantics for formula, mass, `m/z`, Da error, ppm error, charge state, sorting, filtering, CSV export, spectrum assignment, and plot annotation unless the task changes them.

When changing scientific behavior, explain:

- The existing behavior
- The proposed behavior
- The scientific rationale
- The affected inputs and outputs
- The tests added or updated

Changes to formula enumeration, electron-mass correction, exact-mass calculation, tolerance handling, isotope labels, charge parsing, sorting, filtering, assignment, or display should include focused regression tests.

## Testing expectations

Add or update focused regression tests when changing:

- Charge parsing, normalization, editing, display, or positive/negative and multi-charge search behavior
- Electron-mass correction
- Exact-mass calculation
- ppm or Da tolerance handling
- Isotope labels
- Formula formatting or display markup
- Result sorting, filtering, or table rendering
- CSV output
- Error messages
- Mass-data loading or data-shape assumptions
- Spectrum import
- Sheet or column detection
- Peak normalization
- Assignment behavior
- Export behavior
- Plot rendering
- Worker protocol, cancellation, busy/loading state, or error propagation

Do not weaken assertions just to make tests pass.

When debugging or testing needs real data, use [`examples/Kaempferol.csv`](examples/Kaempferol.csv). If a fixture is important to the change, state which fixture was used in the pull request.

Keep smoke tests at each Web runner root: Vitest smoke tests belong directly under [`apps/web/tests/`](apps/web/tests/), and Playwright smoke tests belong directly under [`apps/web/e2e/`](apps/web/e2e/) with `@smoke` in the test title. Configure smoke gatekeeping in the runner configuration files, not by splitting package scripts into smoke and non-smoke phases. [`apps/web/vite.config.ts`](apps/web/vite.config.ts) should keep the `smoke` project before the parallel `regression` project. [`apps/web/playwright.config.ts`](apps/web/playwright.config.ts) should route `@smoke` tests to `smoke`, route non-smoke tests to `regression`, and keep `regression` dependent on `smoke`.

## UI and accessibility

When working on Svelte components:

- Keep components focused on rendering, input state, events, and accessibility.
- Move reusable Web data transformation, parsing, validation, formatting, search, export, and normalization logic into [`apps/web/src/core/`](apps/web/src/core/).
- Preserve keyboard and screen-reader behavior where applicable.
- Prefer explicit error messages over silent fallback behavior, especially for scientific inputs and data-loading failures.
- Follow nearby naming, structure, and formatting conventions before introducing new patterns.

## Dependencies

Keep dependencies small, browser-compatible, and justified.

Before adding a dependency, consider whether the behavior can be implemented clearly with existing project dependencies.

Add runtime dependencies with:

```bash
pnpm --filter @formulam/web add <package>
```

Add development-only dependencies with:

```bash
pnpm --filter @formulam/web add -D <package>
```

Add development-only dependencies owned by the mass-data package with:

```bash
pnpm --filter @formulam/mass-data add -D <package>
```

Keep the root [`package.json`](package.json) limited to workspace orchestration and repository-wide tooling. Do not add application runtime dependencies there. Declare internal package dependencies with `workspace:*`; the Web package may depend on mass-data, but mass-data must not depend on Web. Do not manually edit dependency entries without updating [`pnpm-lock.yaml`](pnpm-lock.yaml) through pnpm.

In the pull request description, explain why any new runtime dependency is needed, especially for parsing, export, plotting, scientific computation, or data handling.

## Deployment

The [`.github/workflows/ci-cd.yml`](.github/workflows/ci-cd.yml) checks pushes and pull requests. Only pushes to `main` deploy to Cloudflare after all checks pass. The deployment uses the tested [`apps/web/dist/`](apps/web/dist/) on the same runner without uploading GitHub Actions artifacts. GitHub Pages retains its last deployment during migration.

The `cloudflare` GitHub environment supplies the `CLOUDFLARE_ACCOUNT_ID` variable and `CLOUDFLARE_API_TOKEN` secret to the deployment step.

To validate the same build for Cloudflare Workers Static Assets locally, run:

```bash
pnpm run deploy --dry-run
```

This reads the existing build without rebuilding or uploading it. No Cloudflare credentials are needed. The CLI writes its local output to [`.cloudflare/`](.cloudflare/).

Running `pnpm run deploy` without `--dry-run` publishes to the `formulam` Worker named in [`cloudflare.config.ts`](cloudflare.config.ts). Each deployment disables the default `workers.dev` route and version URLs. Manage custom domains in the dashboard and scope the account API token to that Worker with the Editor role.

The Vite `base` is intentionally `/` for the current custom-domain deployment. Do not change it to `/FormulaM/` merely because the repository is hosted on GitHub Pages. Only change the base path when the deployment target changes and the pull request explains why.

## Branch and pull request workflow

1. Fork or branch from `main`.
2. Create a focused branch.
3. Make a small, reviewable change.
4. Add or update tests where appropriate.
5. Run the relevant checks.
6. Open a pull request against `main`.

Example branch names:

```text
fix/charge-parsing
docs/contributing-guide
test/spectrum-import
ui/results-table-accessibility
```

Keep pull requests focused. Avoid bundling unrelated refactors, dependency updates, UI changes, and scientific behavior changes into one PR.

## Commit messages

Use [coventional commit messages](https://www.conventionalcommits.org/) with a type, optional scope, and descriptive message.

Good examples:

```text
fix: preserve negative charge electron correction
test: add regression coverage for mixed isotope formulae
docs: add contribution guidelines
ui: improve results table accessibility
```

Avoid vague messages such as:

```text
fix stuff
update files
changes
```

## Pull request checklist

Before opening a pull request, confirm:

- [ ] The change has a clear purpose.
- [ ] The PR is focused and reviewable.
- [ ] Scientific behavior changes are explained.
- [ ] Tests were added or updated when behavior changed.
- [ ] Automated checks in [`.github/workflows/ci-cd.yml`](.github/workflows/ci-cd.yml) pass, when relevant.
- [ ] Documentation was updated if user-facing behavior changed.
- [ ] New dependencies are justified and browser-compatible.
- [ ] [`pnpm-lock.yaml`](pnpm-lock.yaml) is updated when dependencies changed.
- [ ] No secrets, tokens, credentials, private keys, or environment-specific service configuration were committed.

## Reporting bugs

When reporting a bug, include:

- What you expected to happen
- What actually happened
- Steps to reproduce
- Input values, charge state, tolerance, and selected elements where relevant
- Browser and operating system
- Screenshots, console errors, or exported data when helpful

For scientific or mass-calculation issues, include enough detail for maintainers to reproduce the result exactly.

## Requesting features

For feature requests, explain:

- The problem you want to solve
- The workflow affected
- Why existing behavior is insufficient
- Expected input and output behavior
- Whether the change affects scientific assumptions
- Possible alternatives or compatibility concerns

Open an issue before implementing large features, adduct support, changes to mass-data handling, major UI redesigns, deployment changes, or dependency changes.

## Security

Do not open public issues for security vulnerabilities involving secrets, credentials, deployment configuration, or supply-chain risk.

If you find a security issue, contact the maintainers privately instead of publishing exploit details in an issue.

## License

By contributing, you agree that your contribution will be licensed under the project's MIT License.
