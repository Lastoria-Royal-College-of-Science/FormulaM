# FormulaM

Interactive molecular formula elucidation from high-resolution mass spectrometry $m/z$ values.

## Overview

FormulaM runs in your browser. Enter an observed $m/z$, specify the ion charge, set a tolerance in ppm or Da, and choose the allowed elements and atom counts. Compare candidate formulae by mass error, filter or sort the results, and export them as CSV.

You can also import a spectrum, select a peak to search for candidate formulae, and assign a formula to the peak. Export the annotated plot as PNG or PDF. To try this workflow, use [`examples/Kaempferol.csv`](examples/Kaempferol.csv).

With the spectrum plot focused, use <kbd>←</kbd> and <kbd>→</kbd> to inspect peaks. Press <kbd>Enter</kbd> or <kbd>Space</kbd> to select a peak.

## Calculation model

FormulaM compares the observed $m/z$ with the predicted $m/z$ of a bare ion. For each candidate, it applies an electron-mass correction using the signed, nonzero charge.

```text
ion_mass = candidate_formula_mass - charge * electron_mass
candidate_mz = ion_mass / abs(charge)
```

For example, a charge of $+2$ subtracts two electron masses before division by two. A charge of $-2$ adds them. FormulaM does not apply adduct corrections.

## Local development

Use Node.js 26.0.0 or later and the pnpm version specified in [`package.json`](package.json).

```bash
pnpm install
pnpm run dev
```

See [`CONTRIBUTING.md`](CONTRIBUTING.md) for browser setup, checks, and contribution guidelines.

## Scientific disclaimer

An exact-mass match alone cannot establish molecular identity or structure. Evaluate candidates against isotope patterns, MS/MS fragmentation, retention time, ionization behavior, sample context, and chemical plausibility.
