import { readFileSync } from "node:fs";
import { describe, expect, it } from "vite-plus/test";

import { logoAspectRatio } from "../../src/styles/uno-shortcuts";
import config from "../../uno.config";

const globalCss = readFileSync(new URL("../../src/styles/global.css", import.meta.url), "utf8");
const topBarSource = readFileSync(
  new URL("../../src/components/layout/TopBar.svelte", import.meta.url),
  "utf8",
);
const indexHtml = readFileSync(new URL("../../index.html", import.meta.url), "utf8");
const brandAssetSources = [
  "favicon-dark.svg",
  "favicon-light.svg",
  "logo-dark.svg",
  "logo-light.svg",
].map((assetName) => readFileSync(new URL(`../../public/${assetName}`, import.meta.url), "utf8"));
const lightBrandFilterShortcut = ["brand", "logo", "light"].join("-");
const darkBrandFilterShortcut = ["brand", "logo", "dark"].join("-");
const oldFaviconAsset = svgAssetName("favicon");
const oldLogoAsset = svgAssetName("logo");
const legacyBoxShadowKey = ["box", "Shadow"].join("");
const shortcuts = config.shortcuts as Record<string, string>;
const theme = config.theme as {
  colors: Record<string, string>;
  shadow: Record<string, string>;
};
const safelist = config.safelist as string[];
const primaryActionPressedStateTokens = [
  "enabled:hover:bg-surface-2",
  "enabled:hover:text-text",
  "enabled:active:bg-surface-2",
  "enabled:active:text-text",
];

function svgAssetName(name: string): string {
  return `${name}.svg`;
}

describe("Uno interaction shortcuts", () => {
  it("limits button hover, focus, and active affordances to enabled controls", () => {
    expect(shortcuts["primary-action"]).toContain("enabled:hover:[border-color:var(--accent)]");
    expect(shortcuts["primary-action"]).toContain("enabled:active:[border-color:var(--accent)]");
    ["primary-action", "icon-action", "results-assign-button-active"].forEach((shortcutName) => {
      primaryActionPressedStateTokens.forEach((token) => {
        expect(shortcuts[shortcutName]).toContain(token);
      });
    });
    expect(shortcuts["primary-action"]).toContain("[--control-rest-border:transparent]");
    expect(shortcuts["primary-action"]).toContain(
      "[&:not(:disabled):focus-visible:not(:hover):not(:active)]:[border-color:var(--control-rest-border)]",
    );
    expect(shortcuts["primary-action"]).toContain("enabled:focus-visible:shadow-control-glow");
    expect(shortcuts["primary-action"]).not.toContain("enabled:focus:[border-color:var(--accent)]");
    expect(shortcuts["primary-action"]).not.toContain(
      "enabled:focus-visible:[border-color:var(--accent)]",
    );
    expect(shortcuts["primary-action"]).not.toContain("enabled:hover:shadow-control-glow");
    expect(shortcuts["secondary-action"]).toContain("enabled:hover:[border-color:var(--accent)]");
    expect(shortcuts["secondary-action"]).toContain(
      "[--control-rest-border:var(--control-border)]",
    );
    expect(shortcuts["secondary-action"]).not.toContain(
      "enabled:focus:[border-color:var(--accent)]",
    );
    expect(shortcuts["secondary-action"]).toContain("enabled:active:shadow-control-glow");
    expect(shortcuts["secondary-action"]).not.toContain("enabled:hover:shadow-control-glow");
    expect(shortcuts["field-control"]).toContain("enabled:hover:[border-color:var(--accent)]");
    expect(shortcuts["field-control"]).toContain("enabled:focus:[border-color:var(--accent)]");
    expect(shortcuts["field-control"]).toContain(
      "enabled:focus-visible:[border-color:var(--accent)]",
    );
    expect(shortcuts["field-control"]).not.toContain("enabled:hover:shadow-control-glow");
    expect(shortcuts["icon-action"]).toContain("enabled:hover:[border-color:var(--accent)]");
    expect(shortcuts["icon-action"]).toContain("enabled:active:[border-color:var(--accent)]");
    expect(shortcuts["icon-action"]).not.toContain("enabled:focus:[border-color:var(--accent)]");
    expect(shortcuts["danger-icon-action"]).toContain("enabled:hover:[border-color:var(--accent)]");
    expect(shortcuts["danger-icon-action"]).not.toContain(
      "enabled:focus:[border-color:var(--accent)]",
    );
  });

  it("keeps link controls visually consistent with buttons", () => {
    expect(shortcuts["round-link-control"]).toContain(
      "hover:[filter:var(--interactive-hover-filter)]",
    );
    expect(shortcuts["round-link-control"]).toContain("hover:[border-color:var(--accent)]");
    expect(shortcuts["round-link-control"]).toContain("active:[border-color:var(--accent)]");
    expect(shortcuts["round-link-control"]).toContain("active:shadow-control-glow");
    expect(shortcuts["round-link-control"]).not.toContain("focus:[border-color:var(--accent)]");
    expect(shortcuts["round-link-control"]).not.toContain(
      "focus-visible:[border-color:var(--accent)]",
    );
    expect(shortcuts["round-link-control"]).not.toContain("hover:shadow-control-glow");
  });

  it("keeps result sort buttons on a stable hoverable border", () => {
    expect(shortcuts["results-sort-button"]).toContain("border-transparent");
    expect(shortcuts["results-sort-button"]).toContain("[--control-rest-border:transparent]");
    expect(shortcuts["results-sort-button"]).toContain("hover:[border-color:var(--accent)]");
    expect(shortcuts["results-sort-button"]).toContain("active:[border-color:var(--accent)]");
    expect(shortcuts["results-sort-button"]).not.toContain("focus:[border-color:var(--accent)]");
    expect(shortcuts["results-sort-button"]).not.toContain(
      "focus-visible:[border-color:var(--accent)]",
    );
    expect(shortcuts["results-sort-button"]).toContain("focus-visible:shadow-control-glow");
    expect(shortcuts["results-sort-button"]).not.toContain("border-none");
    expect(shortcuts["results-sort-button"]).not.toContain("hover:shadow-control-glow");
  });

  it("keeps runtime hover border rules above Uno shortcut layers", () => {
    expect(globalCss).toContain("):not(:disabled):hover {\n  border-color: var(--accent);");
    expect(topBarSource).toContain(".topbar-actions .round-control:is(:hover, :focus-visible)");
  });

  it("keeps the native file input on an explicit height separate from text fields", () => {
    expect(shortcuts["field-control-file"]).toContain("h-[48px]");
    expect(shortcuts["field-control-file"]).toContain("min-h-[48px]");
    expect(shortcuts["field-control-file"]).toContain("py-[6px]");
    expect(shortcuts["field-control-file"]).toContain("leading-[32px]");
    expect(shortcuts["field-control-file"]).not.toContain("h-[46px]");
    expect(shortcuts["field-control-file"]).not.toContain("min-h-[46px]");
    expect(shortcuts["field-control-file"]).not.toContain("h-[42px]");
    expect(shortcuts["field-control-file"]).not.toContain("min-h-[42px]");
  });

  it("derives the reserved logo ratio from matching SVG viewBoxes", () => {
    const light = '<svg viewBox="0 0 12.5 5"/>';
    expect(logoAspectRatio(light, "<svg viewBox='-1,0,25,10'/>")).toBe("12.5/5");
    expect(() => logoAspectRatio(light, '<svg viewBox="0 0 20 10"/>')).toThrow(
      /same viewBox aspect ratio/,
    );
    expect(() => logoAspectRatio(light, '<svg viewBox="0 0 20 0"/>')).toThrow(/logo-dark.svg/);
    expect(() => logoAspectRatio("<svg/>", light)).toThrow(/logo-light.svg/);
  });

  it("keeps brand image sizing in reusable shortcuts without filter coloring", () => {
    const [, , darkLogo, lightLogo] = brandAssetSources;
    expect(shortcuts["hero-logo"]).toContain(`aspect-[${logoAspectRatio(lightLogo, darkLogo)}]`);
    expect(shortcuts["hero-logo"]).toContain("mx-auto");
    expect(shortcuts["hero-logo"]).toContain("[margin-inline:auto]");
    expect(shortcuts["hero-logo"]).toContain("object-contain");
    expect(shortcuts["hero-logo"]).not.toContain("transition-[filter]");
    expect(shortcuts["topbar-brand-mark"]).toContain("object-contain");
    expect(shortcuts["topbar-brand-mark"]).not.toContain("transition-[filter]");
    expect(shortcuts).not.toHaveProperty(lightBrandFilterShortcut);
    expect(shortcuts).not.toHaveProperty(darkBrandFilterShortcut);
  });

  it("keeps component-scoped structural classes outside Uno shortcuts", () => {
    [
      "island",
      "sections",
      "toggle-switch",
      "toggle-switch-checked",
      "toggle-switch-thumb",
      "toggle-switch-thumb-checked",
      "charge-field-shell",
      "charge-field-shell-disabled",
      "charge-entry-flow",
      "charge-polarity-switch",
      "charge-polarity-thumb",
      "charge-polarity-thumb-positive",
      "charge-polarity-mark",
      "charge-chip",
      "charge-chip-list",
      "charge-draft-shell",
    ].forEach((className) => {
      expect(shortcuts).not.toHaveProperty(className);
      expect(safelist).not.toContain(className);
    });
  });

  it("maps Wind4 theme tokens to the existing CSS variables", () => {
    expect(theme.colors.focus).toBe("var(--focus-ring)");
    expect(theme.colors.row).toBe("var(--row-odd)");
    expect(theme.shadow.app).toBe("var(--shadow)");
    expect(theme.shadow["control-glow"]).toBe("var(--control-glow)");
    expect(Reflect.get(theme, legacyBoxShadowKey)).toBeUndefined();
  });
});

describe("Brand assets", () => {
  // TODO(SvelteKit): Assert icon links in prerendered HTML. The Playwright smoke
  // test already covers theme changes, so the bootstrap source check can go.
  it("uses theme-specific favicon assets in the static entrypoint", () => {
    expect(indexHtml).toContain('href="%BASE_URL%favicon-light.svg"');
    expect(indexHtml).toContain("favicon-${initialTheme}.svg");
    expect(indexHtml).not.toContain(oldFaviconAsset);
    expect(indexHtml).not.toContain(oldLogoAsset);
  });

  it("keeps theme asset color hex codes lowercase", () => {
    brandAssetSources.forEach((source) => {
      const colorTokens = source.match(/#[0-9A-Fa-f]{3,8}/g) ?? [];
      const uppercaseTokens = colorTokens.filter((token) => token !== token.toLowerCase());

      expect(uppercaseTokens).toEqual([]);
    });
  });
});
