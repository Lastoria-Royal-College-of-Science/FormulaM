# AGENTS.md

## Scope and architecture

These rules apply throughout FormulaM. Add subtree instructions only for local exceptions. See `CONTRIBUTING.md` for setup, commands, and troubleshooting.

- Keep search, import, and export entirely in the browser. They must work without a backend, account, secret, or external service. Do not add telemetry.
- Keep scientific calculations and reusable data transformations in `apps/web/src/core/`, independent of Svelte. Components own rendering, input state, events, and accessibility. Run long searches in a Web Worker so the UI stays responsive and cancellation remains possible.

## Scientific invariants

- Treat the observation as ion `m/z`. Require explicit charge and apply the bare-ion electron-mass correction. Preserve the scientific model, including the absence of adduct handling, unless explicitly asked to change it.
- Distinguish changes to the model, numerical implementation, and presentation. Keep calculation precision independent of display rounding. Sorting, filtering, rendering, and export must preserve the underlying formula, mass, charge, Da and ppm errors, and spectrum assignments.
- If scientific results change, report a reproducible input (observed `m/z`, charge, tolerance with units, and element ranges), the old and new results, and why they differ.
- `packages/mass-data/src/masses.json` is the sole scientific data source. Never regenerate, normalize, reformat, or replace it without explicit authorization. For authorized updates, preserve exact decimal strings and document sources per `packages/mass-data/README.md`. Keep schema and integrity checks in that package. Load its exported JSON as a hashed Vite asset without checking in a Web copy.

## Formula representation and rendering

- Preserve raw formula encoding. Convert to mhchem only for display or copying. In visible formulas, show the mass number in `[13C]` as a left superscript without isotope brackets. Retain ion brackets such as `[C6H12O6]+`.
- Render DOM formulas through shared KaTeX with mhchem. Default to whole-expression selection by click or keyboard. Opt out only on conflicting or non-selectable surfaces such as sort buttons and pointer-disabled tooltips.
- Let line boxes grow vertically to fit math. Use display math for standalone equations and horizontal overflow only for width constraints.
- Keep spectrum annotations and PNG/PDF labels on the rich-text plot renderer using the shared formula display tokens.

## UI and styling

Use UnoCSS for reusable styling, layout, and semantic shortcuts. Reserve scoped styles for private structural rules tied to component markup. Limit `apps/web/src/styles/global.css` to tokens, resets, and global element behavior.

## Dependencies and deployment

- Use TypeScript and pnpm workspace scripts with local Vite+ commands. Avoid `vp run`, task caching, and `pnpm run lint:fix` (it can break formatting). Keep `svelte-check` and `tsc` for type checking.
- Keep root tooling and orchestration separate from package dependencies. Use pnpm to update the owning package and lockfile together. Use `workspace:*` internally. Web may depend on mass-data, never the reverse. Explain new runtime dependencies and keep them small and browser-compatible.
- Serve the custom domain through Cloudflare Workers Static Assets with Vite base `/`, `workersDev` and `previewUrls` disabled. Manage domains in the dashboard. Deploy the tested `apps/web/dist/` directly from the same CI runner.
- For deployment changes, build before `pnpm run deploy --dry-run`. Never deploy locally without explicit authorization or commit credentials.

## Verification

- Start with the narrowest relevant check. Add focused regression coverage for changed scientific, data, UI, worker, and import/export behavior. Never weaken assertions. Use `vite-plus/test`. For real spectrum data prefer `examples/Kaempferol.csv` and name the fixture used in browser checks.
- Keep smoke tests at the root of each Web test suite and tag Playwright smoke titles with `@smoke`. Gate regression tests in runner configuration, without splitting package scripts. Use the bypasses in `CONTRIBUTING.md` only to diagnose smoke failures. Rerun the default suite before claiming success.
- For shared TypeScript, search, mass data, spectrum I/O, workers, UI behavior, or deployment configuration, follow the full check order in `.github/workflows/ci-cd.yml`. Build before CI browser checks so they exercise the production assets. For mass data, also run `pnpm run validate:data`.

## Documentation and maintenance

Use forward slashes. In top-level reader-facing Markdown, link tracked paths relatively with inline-code labels. Use plain inline code for generated paths and all paths in AI instructions.

Update these instructions alongside changes to repository-wide assumptions. Report what changed and why, checks run, reasons for skipped checks, limitations, and any discrepancies between instructions and the repository.
