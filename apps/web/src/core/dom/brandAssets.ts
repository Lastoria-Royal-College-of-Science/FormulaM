import type { ThemeName } from "../types";

export type BrandAssetKind = "favicon" | "logo";

export function brandAssetPath(kind: BrandAssetKind, theme: ThemeName): string {
  return `${import.meta.env.BASE_URL}${kind}-${theme}.svg`;
}

// TODO(SvelteKit): Bind the themed SVG link in the root layout's <svelte:head>.
// Preserve the first-paint icon selection and the ICO fallback during hydration.
export function updateFavicon(theme: ThemeName): void {
  const favicon = document.querySelector<HTMLLinkElement>('link[rel="icon"][type="image/svg+xml"]');

  if (favicon) favicon.href = brandAssetPath("favicon", theme);
}
