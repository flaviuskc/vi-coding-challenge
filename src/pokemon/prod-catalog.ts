import { LitElement, css, html, nothing } from "lit";
import { customElement, property, state } from "lit/decorators.js";
import "./prod-filter-panel";
import "./prod-grid";
import "./prod-pagination";
import {
  DEFAULT_API_BASE,
  fetchPokedex,
  officialArtworkUrl,
  type Pokedex,
} from "./pokeapi";
import { TOKENS_CSS } from "./tokens";
import {
  capitalize,
  POKEMON_TYPES,
  type PokemonSummary,
  type PokemonType,
  type TypeFacet,
} from "./types";
import { UrlStateController, type UrlStateHost } from "./url-state-controller";
import type { CatalogState } from "./url-state";
import type { GridItem } from "./prod-grid";

/**
 * The public element. Owns data fetching, filter/search/page state, and
 * syncing that state to the URL. Everything it renders below the headline
 * is a plain, prop-driven child — this is the only stateful piece.
 *
 * The client only asked for an *optional* headline; `slot="headline"`
 * overrides the `headline` prop when the host provides one, and neither
 * being set means nothing renders — no separate "show headline" flag needed.
 *
 * @slot headline - overrides the `headline` prop, e.g. for rich CMS content
 * @csspart catalog - the outer container
 * @csspart headline - the headline wrapper
 */
@customElement("prod-catalog")
export class ProdCatalog extends LitElement implements UrlStateHost {
  @property() headline = "";
  /** How many Pokémon to load, from #1. Omitted by default — loads the
   * entire dataset rather than an arbitrary subset. */
  @property({ type: Number }) limit?: number;
  @property({ type: Number, attribute: "page-size" }) pageSize = 12;
  @property({ attribute: "api-base" }) apiBase = DEFAULT_API_BASE;
  /** Template for card links — `{id}` / `{name}` are substituted per Pokémon. */
  @property({ attribute: "detail-path" }) detailPath = "/pokemon/{id}";

  #urlController = new UrlStateController(this);
  @state() private catalogState: CatalogState = this.#urlController.read();
  @state() private pokedex: Pokedex | null = null;
  @state() private loading = true;
  @state() private error: string | null = null;

  static styles = css`
    :host {
      display: block;
      /* Light-only design, own it regardless of what the host page
         declares — otherwise native controls (checkboxes) can render in
         OS dark mode against colors that never got a dark variant. */
      color-scheme: light;
      ${TOKENS_CSS};

      font-family: var(--mon-font-sans);
      color: var(--mon-text);

      /* Established here, not on .layout below: an element that
         establishes a query container cannot resolve an @container query
         against itself — the query instead looks to the next container up
         the tree, and finds none, so the rule silently never matches. Since
         .layout's own @container rule targets .layout's own properties,
         containment has to live on an ancestor (:host) instead. This is
         also the ancestor prod-filter-panel's own @container rules resolve
         against, so both stay in sync off the same measurement. */
      container-type: inline-size;
    }

    .catalog {
      background: var(--mon-bg);
      padding: 40px 44px 48px;
      box-sizing: border-box;
    }

    ::slotted(h2),
    .headline-text {
      margin: 0;
      font-size: 30px;
      font-weight: 600;
      letter-spacing: -0.015em;
    }

    slot[name="headline"]::slotted(*) {
      display: block;
      margin-bottom: 28px;
    }

    .headline-text {
      margin-bottom: 28px;
    }

    .layout {
      display: grid;
      grid-template-columns: 260px minmax(0, 1fr);
      /* Named areas, not column/row auto-placement: .results is first in
         the DOM (see the accessibility note above) but placed on the
         right — with only grid-column set and row left to auto-placement,
         the default sparse packing advances its row cursor past row 1
         while placing .results, so prod-filter-panel (column 1, placed
         second) gets pushed to row 2 instead of sharing row 1. Areas sidestep
         that entirely: placement no longer depends on DOM order at all. */
      grid-template-areas: "panel results";
      gap: 32px;
      align-items: start;
    }

    prod-filter-panel {
      grid-area: panel;
      position: sticky;
      top: 24px;
    }

    .results {
      grid-area: results;
      display: flex;
      flex-direction: column;
      gap: 18px;
      min-width: 0;
    }

    @container (max-width: 899px) {
      .layout {
        grid-template-columns: 1fr;
        /* prod-filter-panel is now the compact search+Filters toolbar (see
           its own styles), placed above the results — not the desktop
           sidebar stacked below them — matching the design file's tablet
           and mobile boards. .results still starts with its own chips row,
           so visually: toolbar, then active chips, then the grid. */
        grid-template-areas:
          "panel"
          "results";
      }

      prod-filter-panel {
        position: static;
      }
    }

    .results-header {
      display: flex;
      align-items: center;
      gap: 12px;
      flex-wrap: wrap;
      min-height: 34px;
    }

    .result-label {
      margin: 0;
      font-size: 14px;
      color: var(--mon-text-muted);
    }

    .active-chips {
      display: flex;
      flex-wrap: wrap;
      gap: 8px;
    }

    .chip-remove {
      display: inline-flex;
      align-items: center;
      gap: 7px;
      padding: 5px 10px;
      font: inherit;
      font-size: 13px;
      border: 1px solid var(--mon-border);
      background: oklch(0.98 0.004 95);
      border-radius: 999px;
      cursor: pointer;
      color: oklch(0.3 0.012 70);
    }

    .chip-remove:hover {
      border-color: oklch(0.55 0.14 265);
      color: oklch(0.4 0.14 265);
    }

    .chip-remove:focus-visible {
      outline: 2px solid var(--mon-accent);
      outline-offset: 2px;
    }

    .empty-state,
    .error-state {
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 12px;
      text-align: center;
      padding: 72px 24px;
      border: 1px dashed oklch(0.85 0.008 90);
      border-radius: var(--mon-radius);
      background: oklch(0.985 0.004 95);
    }

    .empty-state p:first-child,
    .error-state p:first-child {
      margin: 0;
      font-size: 17px;
      font-weight: 600;
    }

    .empty-state p:last-of-type,
    .error-state .error-detail {
      margin: 0;
      font-size: 14px;
      color: var(--mon-text-muted);
      max-width: 44ch;
    }

    .empty-state button,
    .error-state button {
      margin-top: 4px;
      padding: 9px 16px;
      font: inherit;
      font-size: 14px;
      border: 1px solid var(--mon-accent);
      background: var(--mon-accent);
      color: #fff;
      border-radius: 9px;
      cursor: pointer;
    }

    .empty-state button:hover,
    .error-state button:hover {
      background: var(--mon-accent-hover);
    }
  `;

  connectedCallback() {
    super.connectedCallback();
    void this.load();
  }

  /** Public so a consumer (or a "Retry" story/click) can force a refetch. */
  async load() {
    this.loading = true;
    this.error = null;
    try {
      this.pokedex = await fetchPokedex({
        limit: this.limit,
        apiBase: this.apiBase,
      });
    } catch (err) {
      this.error =
        err instanceof Error
          ? err.message
          : "Something went wrong loading our products.";
    } finally {
      this.loading = false;
    }
  }

  /** Called by UrlStateController on popstate (back/forward navigation). */
  onUrlStateChange(state: CatalogState) {
    this.catalogState = state;
  }

  #pushState(next: CatalogState) {
    this.catalogState = next;
    this.#urlController.push(next);
  }

  #onQueryChange = (event: CustomEvent<{ query: string }>) => {
    this.#pushState({
      ...this.catalogState,
      query: event.detail.query,
      page: 1,
    });
  };

  #onFilterChange = (event: CustomEvent<{ types: PokemonType[] }>) => {
    this.#pushState({
      ...this.catalogState,
      types: event.detail.types,
      page: 1,
    });
  };

  #onClearAll = () => {
    this.#pushState({ query: "", types: [], page: 1 });
  };

  #onPageChange = (event: CustomEvent<{ page: number }>) => {
    this.#pushState({ ...this.catalogState, page: event.detail.page });
  };

  #removeTypeChip(type: PokemonType) {
    this.#pushState({
      ...this.catalogState,
      types: this.catalogState.types.filter((t) => t !== type),
      page: 1,
    });
  }

  #removeQueryChip = () => {
    this.#pushState({ ...this.catalogState, query: "", page: 1 });
  };

  #toGridItem(pokemon: PokemonSummary): GridItem {
    return {
      id: pokemon.id,
      name: pokemon.name,
      sprite: officialArtworkUrl(pokemon.id),
      types: pokemon.types,
      href: this.detailPath
        .replace("{id}", String(pokemon.id))
        .replace("{name}", pokemon.name.toLowerCase()),
    };
  }

  #filteredPokemon(): PokemonSummary[] {
    if (!this.pokedex) return [];
    const query = this.catalogState.query.trim().toLowerCase();
    const selected = this.catalogState.types;
    return this.pokedex.pokemon.filter(
      (p) =>
        (!query || p.name.toLowerCase().includes(query)) &&
        (selected.length === 0 || selected.some((t) => p.types.includes(t))),
    );
  }

  /** Counts reflect the current search only — not the other selected types,
   * since types combine as OR within this single facet group. */
  #typeFacets(): TypeFacet[] {
    if (!this.pokedex) return POKEMON_TYPES.map((type) => ({ type, count: 0 }));
    const query = this.catalogState.query.trim().toLowerCase();
    const base = query
      ? this.pokedex.pokemon.filter((p) => p.name.toLowerCase().includes(query))
      : this.pokedex.pokemon;
    return POKEMON_TYPES.map((type) => ({
      type,
      count: base.filter((p) => p.types.includes(type)).length,
    }));
  }

  protected render() {
    return html`
      <div class="catalog" part="catalog">
        <slot name="headline" part="headline">
          ${this.headline
            ? html`<h2 class="headline-text">${this.headline}</h2>`
            : nothing}
        </slot>
        ${this.error ? this.#renderError() : this.#renderResults()}
      </div>
    `;
  }

  #renderError() {
    return html`
      <div class="error-state">
        <p>Couldn't load our products</p>
        <p class="error-detail">${this.error}</p>
        <button type="button" @click=${() => this.load()}>Retry</button>
      </div>
    `;
  }

  #renderResults() {
    const filtered = this.#filteredPokemon();
    const perPage = this.pageSize;
    const totalPages = Math.max(1, Math.ceil(filtered.length / perPage));
    const page = Math.min(Math.max(1, this.catalogState.page), totalPages);
    const start = (page - 1) * perPage;
    const pageItems = filtered
      .slice(start, start + perPage)
      .map((p) => this.#toGridItem(p));
    const hasActiveFilters =
      this.catalogState.types.length > 0 ||
      this.catalogState.query.trim().length > 0;

    const resultLabel = this.loading
      ? "Loading products..."
      : filtered.length === 0
        ? "No results"
        : `Showing ${start + 1}–${Math.min(start + perPage, filtered.length)} of ${filtered.length} products`;

    return html`
      <div class="layout">
        <div class="results">
          <div class="results-header">
            <p class="result-label" aria-live="polite">${resultLabel}</p>
            ${hasActiveFilters
              ? html`
                  <span class="active-chips">
                    ${this.catalogState.types.map(
                      (type) => html`
                        <button
                          type="button"
                          class="chip-remove"
                          @click=${() => this.#removeTypeChip(type)}
                        >
                          <span>${capitalize(type)}</span>
                          <span aria-hidden="true">×</span>
                        </button>
                      `,
                    )}
                    ${this.catalogState.query.trim()
                      ? html`
                          <button
                            type="button"
                            class="chip-remove"
                            @click=${this.#removeQueryChip}
                          >
                            <span>"${this.catalogState.query.trim()}"</span>
                            <span aria-hidden="true">×</span>
                          </button>
                        `
                      : nothing}
                  </span>
                `
              : nothing}
          </div>

          ${this.loading
            ? html`<prod-grid loading></prod-grid>`
            : filtered.length === 0
              ? html`
                  <div class="empty-state">
                    <p>No products match those filters</p>
                    <p>Try removing a type or clearing the search term.</p>
                    <button type="button" @click=${this.#onClearAll}>
                      Clear all filters
                    </button>
                  </div>
                `
              : html`
                  <prod-grid part="grid" .monsters=${pageItems}></prod-grid>
                  ${totalPages > 1
                    ? html`
                        <prod-pagination
                          .page=${page}
                          .totalPages=${totalPages}
                          @page-change=${this.#onPageChange}
                        ></prod-pagination>
                      `
                    : nothing}
                `}
        </div>

        <prod-filter-panel
          .types=${this.#typeFacets()}
          .selected=${this.catalogState.types}
          .query=${this.catalogState.query}
          @filter-change=${this.#onFilterChange}
          @query-change=${this.#onQueryChange}
          @clear=${this.#onClearAll}
        ></prod-filter-panel>
      </div>
    `;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    "prod-catalog": ProdCatalog;
  }
}
