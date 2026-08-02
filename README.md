# Pokémon Catalog

A Lit web component — a filterable, paginated grid of Pokémon, documented and interaction-tested in Storybook. Built as a technical assignment: the client described their product as "small monsters fit for pocket size," which is Pokémon in practice. The code, UI copy, and tests all say "Pokémon"; this README does too.

## Quick start

```bash
npm install
npm run storybook   # primary: every component, every state, in isolation
npm run dev          # secondary: the same components in a real page (index.html)
npm test              # unit tests + Storybook interaction tests, headless
npm run build          # typecheck + production build
```

## What's here

`<prod-catalog>` is the public element:

```html
<prod-catalog headline="These are our Pokémon"></prod-catalog>
```

It owns data fetching, search/filter/page state, and URL sync. Everything it renders is a small, independently-documented, independently-tested child:

| Element             | Owns                                                                                         |
| ------------------- | -------------------------------------------------------------------------------------------- |
| `prod-catalog`      | fetch, filter/search/page state, URL sync — the only stateful piece                          |
| `prod-filter-panel` | search + type filter UI: a sidebar on desktop, a toolbar + slide-in drawer on tablet/mobile  |
| `prod-grid`         | renders a list of Pokémon as cards, or a loading skeleton; picks its own column count        |
| `prod-card`         | one Pokémon: sprite (with a fallback state), name, type chips, link                          |
| `prod-pagination`   | numbered pagination, collapsing long ranges with an ellipsis, First/Last to jump to the ends |
| `prod-type-chip`    | one type badge — color plus a text label, never color alone                                  |

Source: [`src/pokemon/`](src/pokemon/). Every component has a co-located `*.stories.ts`.

## Data layer

PokeAPI's list endpoint returns only `name` and `url` — no type. Fetching each Pokémon's own detail page to get its type would mean 150+ requests. Instead, [`pokeapi.ts`](src/pokemon/pokeapi.ts):

1. **One request** for the base list — the id is embedded in each entry's `url`.
2. **Eighteen requests, once, cached** — one per official type — cross-referenced against the base list to build a `pokémon → type[]` index and per-type counts.
3. **Zero per-Pokémon detail requests.** Dex number is the id from the url; the sprite is a predictable CDN URL, with a real fallback UI if it 404s.

~19 requests total, ever, for the whole catalog. Filtering and searching after that are instant and entirely client-side.

## Responsive design

Three genuinely different layouts, not one layout that squeezes:

- **Desktop** — a fixed sidebar (search + type checkboxes) beside the grid.
- **Tablet / mobile (≤899px)** — the sidebar becomes a toolbar (search input + "Filters" button); the type checkboxes move into a right-anchored slide-in drawer with a backdrop, a close button, a focus trap, and scroll locking while open.
- **The grid itself** drops its own column count at its own breakpoints (900 / 620 / 360px), independently of the layout around it.

All of it runs on CSS container queries (`@container`), not media queries — each component responds to the space it's actually given, not the browser viewport, so it behaves correctly regardless of where it's embedded. Two real, non-obvious bugs surfaced and got fixed along the way — a CSS Grid sparse-auto-placement gotcha and a self-referencing container query — both documented inline where they were fixed, in [`prod-catalog.ts`](src/pokemon/prod-catalog.ts).

## Theming

Design tokens ([`tokens.ts`](src/pokemon/tokens.ts), [`type-colors.ts`](src/pokemon/type-colors.ts)) are exposed as `--mon-*` CSS custom properties with sensible defaults baked into every component via `var(--mon-x, default)` — so each one works standalone, and a host page can override any of them without needing to pierce shadow DOM. Key elements also expose `::part()` for structural styling from outside.

## Accessibility

- Type is never color-only — every chip carries a text label alongside its color.
- Real `<input type="checkbox">` inside `<fieldset>/<legend>`, not custom widgets.
- `aria-live="polite"` on the result count.
- 44px minimum touch targets on mobile.
- Visible focus rings throughout; each card is a single link, not a stack of nested interactive elements.
- The mobile filter drawer behaves like a real dialog: `role="dialog"` / `aria-modal` only while open, focus moves in on open and returns to the trigger button on close, Tab is trapped inside while it's open, Escape closes it.

## Testing

- Unit tests for the pure logic: URL state parse/serialize ([`url-state.test.ts`](src/pokemon/url-state.test.ts)), the PokeAPI cross-referencing/indexing logic ([`pokeapi.test.ts`](src/pokemon/pokeapi.test.ts)).
- Storybook stories double as interaction tests (`play` functions) for real flows: toggling a filter, clearing filters, paginating, opening/closing the mobile drawer, the focus trap wrapping correctly.
- `npm test` runs all of it, headless, in real Chromium via Playwright (`@storybook/addon-vitest`).

## Known limitations / deliberate scope cuts

- **Light theme only.** See the comment at the top of [`index.css`](src/index.css) — a page-level dark mode with no matching dark variant for the component's own colors was worse than no dark mode, so it's off for now rather than half-done.
- **No detail pages.** The brief said these come later; cards already link out via the configurable `detail-path`, so wiring in a real route later is a one-line change.
- **Dataset defaults to Generation 1 (151 Pokémon)**, exposed as a `limit` prop — chosen for a fast, self-contained demo, not a hard limit.
