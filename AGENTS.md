# Agent instructions

These instructions apply throughout the repository. Before editing, read `README.md` for project context and follow the engineering rules and applicable checks in `CONTRIBUTING.md`. Consult `packages/mass-data/README.md` before working on mass data. Add subtree instructions only for local exceptions.

## Permissions and working tree

Keep reviews and investigations read-only. Check the working tree and index before editing. Preserve existing work and stage only related changes, by hunk when necessary. Obtain explicit authorization before committing, pushing, opening a pull request, deploying, or changing remote settings.

Preserve the scientific model unless explicitly asked to change it. Obtain explicit authorization before changing `packages/mass-data/src/masses.json`, including regeneration, normalization, or formatting. Keep domain management in the dashboard and never commit credentials.

## Verification and handoff

Start with the closest relevant check. Report what changed and why, checks run, skipped checks and reasons, limitations, and any discrepancies between the documentation and implementation. For changed scientific results include the reproducible comparison required by the scientific behavior guidelines. Use plain inline code for paths in agent instructions and update these instructions when repository-wide assumptions change.
