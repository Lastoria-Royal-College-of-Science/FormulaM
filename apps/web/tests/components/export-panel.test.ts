import { render } from "svelte/server";
import { describe, expect, it } from "vite-plus/test";

import ExportPanel from "../../src/components/spectrum/ExportPanel.svelte";
import { enabledInteractiveControlsWithTitles } from "./titleAssertions";

describe("ExportPanel", () => {
  it("renders PNG and PDF export actions in the final export section", () => {
    const { body } = render(ExportPanel, {
      props: {
        includeUnassigned: false,
        canExportAssignments: true,
        totalPeaks: 12,
        assignedCount: 3,
        onIncludeUnassignedChange: () => undefined,
        onExportAssignments: () => undefined,
        onExportPng: () => undefined,
        onExportPdf: () => undefined,
      },
    });

    expect(body).toContain("annotated PNG or PDF versions of the current spectrum view");
    expect(body).toContain(">Download annotated PNG<");
    expect(body).toContain(">Download annotated PDF<");
    expect(enabledInteractiveControlsWithTitles(body)).toEqual([]);
  });

  it("explains disabled export actions", () => {
    const { body } = render(ExportPanel, {
      props: {
        includeUnassigned: false,
        canExportAssignments: false,
        totalPeaks: 0,
        assignedCount: 0,
        onIncludeUnassignedChange: () => undefined,
        onExportAssignments: () => undefined,
        onExportPng: () => undefined,
        onExportPdf: () => undefined,
      },
    });

    expect(body).toContain(
      'title="Assign at least one peak or include unassigned peaks before exporting assignments."',
    );
    expect(body).toContain('title="Import a spectrum before exporting an annotated plot."');
    expect(enabledInteractiveControlsWithTitles(body)).toEqual([]);
  });
});
