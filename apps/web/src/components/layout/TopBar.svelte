<script lang="ts">
  import { flushSync, onMount, tick } from "svelte";

  import { brandAssetPath } from "../../core/dom/brandAssets";
  import type { ThemeName, ThemePreference } from "../../core/types";

  export let theme: ThemeName;
  export let preference: ThemePreference;
  export let nextPreference: ThemePreference;
  export let hasSearched: boolean;
  export let loadingMassData = false;
  export let onToggleTheme: () => void;

  const sections = ["Spectrum", "Search", "Results"];
  let current = "Spectrum";
  let bar: HTMLElement;
  let destination: string | undefined;
  let requested: string | undefined;
  let pendingRestore = false;
  type Source = "pointer" | "keyboard";
  let previews = new Map<Source, string>();

  function preview(source: Source, name?: string): void {
    const next = new Map(previews);
    next.delete(source);
    if (name) next.set(source, name);
    previews = next;
  }

  $: if (!hasSearched) {
    for (const [source, name] of previews) {
      if (name === "Results") preview(source);
    }
    if (requested === "Results") requested = destination = undefined;
  }

  $: indicator = destination ?? Array.from(previews.values()).at(-1) ?? current;
  $: if (bar) positionIndicator(indicator);

  // The initial scroll can stop at the page bottom before the search space is rendered.
  // TODO(SvelteKit): Once prerendered HTML includes the table, remove the loadingMassData
  // gate and second scroll. Keep the fallback for links to transient search results.
  $: if (pendingRestore && !loadingMassData) {
    tick().then(() => {
      if (pendingRestore) restoreAnchor();
    });
  }

  function positionIndicator(name: string): void {
    const item = bar.children[sections.indexOf(name)] as HTMLElement;
    const rect = item.getBoundingClientRect();
    bar.style.setProperty("--left", rect.left - bar.getBoundingClientRect().left + "px");
    bar.style.setProperty("--width", rect.width + "px");
  }

  $: action = nextPreference === "system" ? "Use system theme" : `Switch to ${nextPreference} mode`;
  $: themeLabel = `${action} (current: ${preference})`;

  // TODO(SvelteKit): Use shallow navigation for history writes. Push on explicit
  // navigation and replace on scroll so the router retains its history state.
  function navigate(event: MouseEvent, name: string): void {
    if (
      event.defaultPrevented ||
      event.button !== 0 ||
      event.metaKey ||
      event.ctrlKey ||
      event.shiftKey ||
      event.altKey
    )
      return;
    // Apply scroll-behavior before the browser follows the anchor.
    flushSync(() => {
      pendingRestore = false;
      requested = name;
      destination = name === "top" ? "Spectrum" : name;
    });
    if (name === "top") {
      event.preventDefault();
      if (location.hash) history.pushState(null, "", location.pathname + location.search);
      window.scrollTo({ top: 0 });
    }
    // Re-selecting an anchor may produce no scroll event.
    requestAnimationFrame(updateSection);
  }

  function interrupt(): void {
    if (!destination && !pendingRestore) return;
    pendingRestore = false;
    requested = destination = undefined;
    window.scrollTo({ top: window.scrollY, behavior: "instant" });
    updateSection();
  }

  function handleKey(event: KeyboardEvent): void {
    if ((!destination && !pendingRestore) || event.defaultPrevented) return;
    if (
      event.key !== "Escape" &&
      event.target instanceof Element &&
      event.target.closest("input, textarea, select, button, [contenteditable]")
    )
      return;
    if (
      ["ArrowUp", "ArrowDown", "PageUp", "PageDown", "Home", "End", " ", "Escape"].includes(
        event.key,
      )
    )
      interrupt();
  }

  function restoreAnchor(): void {
    const hash = location.hash.slice(1);
    if (destination && requested?.toLowerCase() === hash) return;
    destination = undefined;
    requested = sections.find((name) => name.toLowerCase() === hash);
    if (requested === "Results" && !hasSearched) requested = "Search";
    pendingRestore = loadingMassData && Boolean(requested);
    if (requested) {
      current = requested;
      document.getElementById(requested.toLowerCase())?.scrollIntoView({ behavior: "instant" });
    }
    requestAnimationFrame(updateSection);
  }

  function updateSection(): void {
    if (pendingRestore) return;
    const first = document.getElementById("spectrum");
    if (!first) return;
    const offset = parseFloat(getComputedStyle(first).scrollMarginTop);
    const edge = Math.max(offset + 1, window.innerHeight * 0.3);
    const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
    const atEnd = window.scrollY > 0 && window.scrollY >= maxScroll - 1;
    const target = requested && document.getElementById(requested.toLowerCase());
    const targetTop = target ? target.getBoundingClientRect().top : undefined;
    const anchoredAtEnd =
      (atEnd || maxScroll <= 0) && targetTop !== undefined && targetTop >= offset - 1;
    let active = sections[0];
    for (const name of sections) {
      const section = document.getElementById(name.toLowerCase());
      if (window.scrollY > 0 && section && (atEnd || section.getBoundingClientRect().top <= edge))
        active = name;
    }
    current = anchoredAtEnd && requested ? requested : active;
    // A previous scroll can finish after a new link has been activated.
    const goal = requested === "top" ? 0 : offset;
    if (
      destination &&
      targetTop !== undefined &&
      !anchoredAtEnd &&
      Math.abs(targetTop - goal) > 1 &&
      maxScroll > 0
    )
      return;
    destination = undefined;
    if (!anchoredAtEnd) requested = undefined;

    // The hero and the spectrum share a navigation item, but only the latter has a fragment.
    const atTop =
      !anchoredAtEnd && (window.scrollY === 0 || first.getBoundingClientRect().top > edge);
    const hash = atTop ? "" : "#" + current.toLowerCase();
    if (location.hash !== hash) {
      history.replaceState(history.state, "", location.pathname + location.search + hash);
    }
  }

  onMount(() => {
    restoreAnchor();
    const observer = new ResizeObserver(() => {
      updateSection();
      positionIndicator(indicator);
    });
    // The workspace can change height inside a viewport-height page.
    observer.observe(document.querySelector("main")!);
    observer.observe(bar);
    return () => observer.disconnect();
  });
</script>

<svelte:window
  on:scroll={updateSection}
  on:resize={updateSection}
  on:wheel|passive={interrupt}
  on:touchmove|passive={interrupt}
  on:keydown={handleKey}
  on:popstate={restoreAnchor}
/>

<header class="topbar-frame" data-destination={destination}>
  <a
    class="island topbar-brand"
    href="#top"
    aria-label="FormulaM"
    on:click={(event) => navigate(event, "top")}
  >
    <img class="topbar-brand-mark" src={brandAssetPath("favicon", theme)} alt="" />
    <span class="topbar-brand-copy">FormulaM</span>
  </a>
  <nav bind:this={bar} class="island sections lt-md:hidden" aria-label="Work areas">
    {#each sections as name}
      {#if name === "Results" && !hasSearched}
        <span role="link" aria-disabled="true" title="Run a search to view results">{name}</span>
      {:else}
        <a
          href={`#${name.toLowerCase()}`}
          aria-current={current === name ? "location" : undefined}
          on:click={(event) => navigate(event, name)}
          on:pointerenter={() => preview("pointer", name)}
          on:pointerleave={() => preview("pointer")}
          on:pointercancel={() => preview("pointer")}
          on:focus={(event) => {
            if (event.currentTarget.matches(":focus-visible")) preview("keyboard", name);
          }}
          on:blur={() => preview("keyboard")}
        >
          {name}
        </a>
      {/if}
    {/each}
  </nav>
  <nav class="island topbar-actions" aria-label="Page controls">
    <a
      class="round-control round-link-control no-underline font-[650]"
      href="https://github.com/Lastoria-Royal-College-of-Science/FormulaM"
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Open FormulaM on GitHub"
    >
      <span class="i-mdi-github h-5 w-5" aria-hidden="true"></span>
    </a>
    <button
      type="button"
      class="round-control cursor-pointer"
      aria-label={themeLabel}
      title={themeLabel}
      on:click={onToggleTheme}
    >
      {#if preference === "system"}
        <span class="i-mdi-theme-light-dark h-5 w-5" aria-hidden="true"></span>
      {:else if preference === "dark"}
        <span class="i-mdi-weather-night h-[18px] w-[18px]" aria-hidden="true"></span>
      {:else}
        <span class="i-mdi-white-balance-sunny h-[18px] w-[18px]" aria-hidden="true"></span>
      {/if}
    </button>
  </nav>
</header>

<style>
  .topbar-frame {
    position: sticky;
    top: 0;
    z-index: 40;
    pointer-events: none;
    padding-inline: 0.375rem;
  }

  .island {
    position: relative;
    isolation: isolate;
    pointer-events: auto;
    padding: 0.375rem;
    border-radius: 16px;
  }

  .island::before {
    content: "";
    position: absolute;
    inset: 0;
    z-index: -1;
    border: 1px solid var(--border);
    border-radius: inherit;
    background: var(--surface);
    box-shadow: 0 4px 16px rgb(0 0 0 / 5%);
  }

  @supports (backdrop-filter: blur(1px)) {
    @media not (prefers-reduced-transparency: reduce) {
      .island::before {
        backdrop-filter: blur(18px) saturate(130%);
        background: light-dark(
          color-mix(in srgb, var(--surface) 44%, transparent),
          color-mix(in srgb, var(--surface) 68%, transparent)
        );
      }
    }
  }

  .topbar-brand {
    padding-inline: 1rem;
  }

  .topbar-brand-mark {
    padding: 0.125rem;
  }

  @media (width < 22rem) {
    .topbar-brand {
      padding-inline: 0.5rem;
    }
    .topbar-brand-mark {
      padding: 0.25rem;
    }
    .topbar-brand-copy {
      display: none;
    }
  }

  @media (width >= 48rem) {
    .topbar-frame {
      padding-inline: 0.5rem;
    }
    .island {
      padding: 0.5rem;
    }
    .topbar-brand {
      padding-inline: 1.25rem;
    }
    .topbar-brand-mark {
      padding: 0;
    }
  }

  .sections {
    justify-self: center;
    white-space: nowrap;
  }
  .sections > * {
    display: inline-block;
    padding: 0 12px;
    line-height: 40px;
    border-radius: 12px;
    color: var(--muted);
    text-decoration: none;
  }
  .sections [aria-current] {
    color: var(--accent);
  }
  .sections::after {
    content: "";
    position: absolute;
    z-index: -1;
    inset: 0.5rem auto 0.5rem 0;
    width: var(--width, 0px);
    transform: translateX(var(--left, 0px));
    border-radius: 12px;
    background: var(--surface-2);
  }
  @media (prefers-reduced-motion: no-preference) {
    .sections::after {
      transition:
        transform 0.2s ease,
        width 0.2s ease;
    }
  }
  .sections [aria-disabled] {
    opacity: 0.55;
    cursor: not-allowed;
  }
  .topbar-actions .round-control {
    --control-rest-border: transparent;
    border-color: transparent;
    background: transparent;
    box-shadow: none;
    border-radius: 12px;
  }
  .topbar-actions .round-control:is(:hover, :focus-visible) {
    color: var(--accent);
    background: var(--surface-2);
  }
  .island:focus-visible,
  .island :focus-visible {
    outline: 2px solid var(--accent);
    outline-offset: 1px;
  }
</style>
