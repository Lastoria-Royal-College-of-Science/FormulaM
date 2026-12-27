# FormulaM

Interactive molecular formula elucidation from high-resolution mass spectrometry $m/z$ values.

## Overview

FormulaM runs in your browser. Enter an observed $m/z$, specify the ion charge, set a tolerance in ppm or Da, and choose the allowed elements and atom counts. Compare candidate formulae by mass error, filter or sort the results, and export them as CSV.

You can also import a spectrum, select a peak to search for candidate formulae, and assign a formula to the peak. Export the annotated plot as PNG or PDF. To try this workflow, use [`examples/Kaempferol.csv`](examples/Kaempferol.csv).

## Calculation model

FormulaM compares the observed $m/z$ with the predicted $m/z$ of a bare ion. For each candidate, it applies an electron-mass correction using the signed, nonzero charge.

```text
ion_mass = candidate_formula_mass - charge * electron_mass
candidate_mz = ion_mass / abs(charge)
```

For example, a charge of $+2$ subtracts two electron masses before division by two. A charge of $-2$ adds them. FormulaM does not apply adduct corrections.

## How FormulaM works

Search, import, and export run locally in the browser. The Svelte interface sends long searches to a Web Worker so users can keep interacting with the page and cancel a search. The static site includes a versioned mass-data asset. See the [mass-data package](packages/mass-data/README.md) for scientific sources and validation.

| Location                                               | Responsibility                                                               |
| ------------------------------------------------------ | ---------------------------------------------------------------------------- |
| [`apps/web/src/core/`](apps/web/src/core/)             | Scientific calculations, parsing, validation, formatting, plots, and exports |
| [`apps/web/src/workers/`](apps/web/src/workers/)       | Search execution and worker protocol                                         |
| [`apps/web/src/components/`](apps/web/src/components/) | Svelte rendering, input state, events, and accessibility                     |
| [`apps/web/src/styles/`](apps/web/src/styles/)         | UnoCSS shortcuts, design tokens, and global styles                           |
| [`packages/mass-data/`](packages/mass-data/)           | Mass data, schema, and integrity checks                                      |

See [`CONTRIBUTING.md`](CONTRIBUTING.md) for [local setup](CONTRIBUTING.md#development-setup), [engineering guidelines](CONTRIBUTING.md#engineering-guidelines), [checks](CONTRIBUTING.md#checks-before-submitting), and [publication](CONTRIBUTING.md#publication).

## Scientific disclaimer

An exact-mass match alone cannot establish molecular identity or structure. Evaluate candidates against isotope patterns, MS/MS fragmentation, retention time, ionization behavior, sample context, and chemical plausibility.
