import { render } from "svelte/server";
import { describe, expect, it } from "vite-plus/test";

import ResultsTable from "../../src/components/results/ResultsTable.svelte";
import { MZ_TEX } from "../../src/core/math/tex";
import type { FormulaHit, PeakAssignment } from "../../src/core/types";
import { enabledInteractiveControlsWithTitles } from "./titleAssertions";

const sampleHit: FormulaHit = {
  formula: "C5[13C]H12O6",
  composition: { C: 6, H: 12, O: 6 },
  mass: "180.063388098",
  mz: "180.062839518",
  error_da: "0.000000000",
  error_ppm: "0.000000",
  charge: 1,
  charge_state: "+",
  ion_formula: "[C5[13C]H12O6]+",
};

const sampleAssignment: PeakAssignment = {
  peakId: "peak-1",
  mz: 180.062839518,
  intensity: 100,
  relativeIntensity: 100,
  formula: "DifferentNeutralFormula",
  ionFormula: sampleHit.ion_formula,
  predictedMz: 180.062839518,
  errorDa: 0,
  errorPpm: 0,
  source: "formula-search",
};

function makeHit(index: number): FormulaHit {
  return {
    formula: `F${index}`,
    composition: { C: index },
    mass: `${180 + index}.000000000`,
    mz: `${180 + index}.500000000`,
    error_da: `${index}.000000000`,
    error_ppm: `${index}.000000`,
    charge: 1,
    charge_state: "+",
    ion_formula: `[F${index}]+`,
  };
}

function texAnnotation(tex: string): string {
  return `<annotation encoding="application/x-tex">${tex}</annotation>`;
}

describe("ResultsTable", () => {
  it("shows only the merged formula column for candidate hits", () => {
    const { body } = render(ResultsTable, { props: { results: [sampleHit] } });

    expect(body.match(/<th class="table-head">Formula<\/th>/g)).toHaveLength(1);
    expect(body).not.toContain(">ion_formula<");
    expect(body).not.toContain(">charge<");
    expect(body).toContain("math-tex-selectable");
    expect(body).toContain("chemical-formula");
    expect(body).toContain(`aria-label="${sampleHit.ion_formula}"`);
    expect(body).toContain('data-selectable-formula="true"');
    expect(body).toContain('tabindex="0"');
    expect(body.match(/data-selectable-formula="true"/g)).toHaveLength(1);
    expect(body).toContain('aria-label="Toggle assignment"');
    expect(body).toContain('class="results-assign-button"');
    expect(body).toContain('title="Import a spectrum before assigning formulae to peaks."');
    expect(body).toContain("disabled");
    expect(enabledInteractiveControlsWithTitles(body)).toEqual([]);
    expect(body).toContain(texAnnotation("\\ce{[C5{}^{13}CH12O6]+}"));
    expect(body).not.toContain("formula-isotope");
    expect(body).not.toMatch(/<sub\b/);
    expect(body).not.toMatch(/<sup\b/);
    expect(body).not.toContain(`<td class="table-cell">${sampleHit.formula}</td>`);
    expect(body).not.toContain(">Assign<");
  });

  it("renders sorting controls for the numeric result columns", () => {
    const { body } = render(ResultsTable, { props: { results: [] } });

    expect(body).toContain(">Neutral mass<");
    expect(body).toContain(texAnnotation(MZ_TEX));
    expect(body).not.toContain('data-selectable-formula="true"');
    expect(body).toContain(">Error (Da)<");
    expect(body).toContain(">Error (ppm)<");
    expect(body).toContain('aria-label="Sort by neutral mass"');
    expect(body).toContain('aria-label="Sort by predicted m/z"');
    expect(body).toContain('aria-label="Sort by error in daltons"');
    expect(body).toContain('aria-label="Sort by error in ppm"');
    expect(body.match(/results-sort-button/g)).toHaveLength(4);
    expect(body.match(/aria-sort="none"/g)).toHaveLength(4);
    expect(body.match(/i-typcn-arrow-unsorted/g)).toHaveLength(4);
  });

  it("renders compact toggle buttons and highlights the assigned row", () => {
    const { body } = render(ResultsTable, {
      props: {
        results: [sampleHit],
        selectedPeakLabel: "145.000000",
        activeAssignment: sampleAssignment,
        onToggleAssignment: () => undefined,
        assignmentDisabledReason: "",
      },
    });

    expect(body).toContain('aria-label="Toggle assignment"');
    expect(body).toContain('class="results-row-active"');
    expect(body).toContain('class="results-assign-button-active"');
    expect(body).toContain('aria-pressed="true"');
    expect(body).toContain("i-mdi-minus");
    expect(body).toContain("Remove [C5[13C]H12O6]+ from the selected peak");
    expect(body).toContain('data-selectable-formula="true"');
    expect(enabledInteractiveControlsWithTitles(body)).toEqual([]);
  });

  it("renders pagination controls and shows the first 10 rows by default", () => {
    const results = Array.from({ length: 12 }, (_, index) => makeHit(index + 1));
    const { body } = render(ResultsTable, { props: { results } });

    expect(body).not.toContain('<label for="results-page-size">');
    expect(body).toContain('aria-label="Rows per page"');
    expect(body).toContain(">All<");
    expect(body).toContain("Showing 1-10 of 12");
    expect(body).toContain("Page 1 of 2");
    expect(body).toContain("Go to previous results page");
    expect(body).toContain("Go to next results page");
    expect(body).toContain('title="Already on the first results page."');
    expect(body).not.toContain('title="Already on the last results page."');
    expect(enabledInteractiveControlsWithTitles(body)).toEqual([]);
    expect(body).toContain("[F10]+");
    expect(body).not.toContain('aria-label="[F11]+"');
    expect(body).not.toContain('aria-label="[F12]+"');
  });

  it("keeps the assignment column visible in the empty state", () => {
    const withoutSpectrum = render(ResultsTable, { props: { results: [] } }).body;
    const withAssignment = render(ResultsTable, {
      props: { results: [], onToggleAssignment: () => undefined, assignmentDisabledReason: "" },
    }).body;

    expect(withoutSpectrum).toContain('aria-label="Toggle assignment"');
    expect(withoutSpectrum).toContain('colspan="6"');
    expect(withAssignment).toContain('colspan="6"');
    expect(withoutSpectrum).toContain("Showing 0 results");
    expect(withoutSpectrum).toContain("Page 1 of 1");
    expect(withoutSpectrum).toContain('title="Already on the last results page."');
    expect(enabledInteractiveControlsWithTitles(withoutSpectrum)).toEqual([]);
    expect(enabledInteractiveControlsWithTitles(withAssignment)).toEqual([]);
  });
});
