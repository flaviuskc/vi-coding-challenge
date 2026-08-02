import { LitElement, css, html, nothing } from "lit";
import { customElement, property, query, state } from "lit/decorators.js";
import { TOKENS_CSS } from "./tokens";
import { typeColorVar } from "./type-colors";
import { capitalize, type PokemonType, type TypeFacet } from "./types";

const FOCUSABLE_SELECTOR =
  'button:not([disabled]), input:not([disabled]), [href], [tabindex]:not([tabindex="-1"])';

/**
 * Search + type filter panel. Desktop: an always-open sidebar (header,
 * search, type checkboxes, hint — stacked in that order). Below 900px: a
 * compact toolbar (search input + "Filters" button), and the header/type
 * checkboxes/hint move into a right-anchored slide-in drawer with a
 * backdrop and a close button, matching the design file's mobile/tablet
 * boards — the same tablet and phone treatment at every width in that
 * range, not two different button styles.
 *
 * Desktop vs. narrow don't just restyle the same DOM order — `.menu-header`,
 * `.search-field`, `fieldset` and `.hint` are independent flex children of
 * `.panel` with explicit `order` on desktop (header, search, fieldset,
 * hint) via `.menu-body { display: contents }`, which unwraps that wrapper
 * so its children promote into `.panel`'s own flex context. Below 900px
 * `.menu-body` becomes a real fixed-position drawer instead, and
 * `.search-field`/`.filters-toggle` move into a toolbar row.
 *
 * @fires query-change - `{ detail: { query: string } }`
 * @fires filter-change - `{ detail: { types: PokemonType[] } }` (the full new selection)
 * @fires clear - user asked to reset both query and types
 * @csspart panel - the outer container
 */
@customElement("prod-filter-panel")
export class ProdFilterPanel extends LitElement {
  @property({ type: Array }) types: TypeFacet[] = [];
  @property({ type: Array }) selected: PokemonType[] = [];
  @property() query = "";

  /** Only consulted below the 899px container breakpoint — see render(). */
  @state() private mobileOpen = false;

  @query(".filters-toggle") private toggleButtonEl?: HTMLButtonElement;
  @query(".close-button") private closeButtonEl?: HTMLButtonElement;
  @query(".menu-body") private drawerEl?: HTMLDivElement;

  connectedCallback() {
    super.connectedCallback();
    document.addEventListener("pointerdown", this.#onDocumentPointerDown);
    document.addEventListener("keydown", this.#onDocumentKeydown);
  }

  disconnectedCallback() {
    super.disconnectedCallback();
    document.removeEventListener("pointerdown", this.#onDocumentPointerDown);
    document.removeEventListener("keydown", this.#onDocumentKeydown);
    this.#setScrollLocked(false);
  }

  protected updated(changed: Map<PropertyKey, unknown>) {
    if (!changed.has("mobileOpen")) return;
    this.#setScrollLocked(this.mobileOpen);
    if (this.mobileOpen) this.closeButtonEl?.focus();
  }

  #setScrollLocked(locked: boolean) {
    document.documentElement.style.overflow = locked ? "hidden" : "";
  }

  static styles = css`
    :host {
      display: block;
      /* Own the light-only design regardless of host page or OS
         preference — otherwise the checkboxes render in native OS dark
         mode against colors that never got a dark variant. */
      color-scheme: light;
      ${TOKENS_CSS};
    }

    .panel {
      display: flex;
      flex-direction: column;
      gap: 22px;
      padding: 20px;
      border: 1px solid var(--mon-border);
      border-radius: 14px;
      background: var(--mon-surface);
      font-family: var(--mon-font-sans);
    }

    .menu-header {
      order: 1;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
    }

    .menu-header h3 {
      margin: 0;
      font-size: 15px;
      font-weight: 600;
      letter-spacing: 0.01em;
    }

    .close-button {
      display: none;
    }

    .clear-all {
      border: none;
      background: none;
      padding: 4px 2px;
      font: inherit;
      font-size: 13px;
      color: var(--mon-accent);
      cursor: pointer;
      border-radius: 6px;
    }

    .clear-all:hover {
      text-decoration: underline;
    }

    .search-field {
      order: 2;
      display: flex;
      flex-direction: column;
      gap: 8px;
    }

    .search-field label {
      font-size: 13px;
      font-weight: 500;
      color: oklch(0.4 0.012 70);
    }

    .search-field input {
      width: 100%;
      box-sizing: border-box;
      padding: 9px 12px;
      font: inherit;
      font-size: 14px;
      border: 1px solid oklch(0.84 0.008 90);
      border-radius: 9px;
      background: #fff;
      color: oklch(0.23 0.012 70);
    }

    .search-field input:focus-visible {
      outline: 2px solid var(--mon-accent);
      outline-offset: 1px;
      border-color: var(--mon-accent);
    }

    .filters-toggle {
      display: none;
    }

    fieldset {
      order: 3;
      border: none;
      margin: 0;
      padding: 0;
      display: flex;
      flex-direction: column;
      gap: 10px;
    }

    legend {
      padding: 0;
      font-size: 13px;
      font-weight: 500;
      color: oklch(0.4 0.012 70);
      margin-bottom: 2px;
    }

    .type-row {
      display: flex;
      align-items: center;
      gap: 10px;
      font-size: 14px;
      cursor: pointer;
      padding: 5px 6px;
      margin: 0 -6px;
      border-radius: 8px;
      min-height: 34px;
    }

    .type-row:hover {
      background: oklch(0.94 0.006 95);
    }

    .type-row input[type="checkbox"] {
      width: 16px;
      height: 16px;
      accent-color: var(--mon-accent);
      margin: 0;
      cursor: pointer;
      flex: none;
    }

    .type-row .dot {
      width: 9px;
      height: 9px;
      border-radius: 50%;
      flex: none;
    }

    .type-row .label {
      flex: 1;
    }

    .type-row .count {
      font-family: var(--mon-font-mono);
      font-size: 12px;
      color: oklch(0.58 0.012 70);
    }

    .hint {
      order: 4;
      border-top: 1px solid oklch(0.9 0.008 90);
      padding-top: 14px;
      margin: 0;
      font-size: 12.5px;
      line-height: 1.5;
      color: oklch(0.55 0.012 70);
    }

    .backdrop {
      display: none;
    }

    /* Unwraps on desktop: its children (.menu-header, fieldset, .hint)
       promote into .panel's own flex context and interleave with
       .search-field via the order values above. */
    .menu-body {
      display: contents;
    }

    /* Container query, not a media query: this reads the nearest ancestor
       that declares container-type — prod-catalog's own :host, when this
       panel is used inside it — not the browser viewport. Container
       queries cross shadow-DOM boundaries, so this still works from inside
       our shadow root even though that container lives outside it. With no
       such ancestor (e.g. this component rendered standalone) the query
       simply never matches and the panel stays in its always-open desktop
       layout. */
    @container (max-width: 899px) {
      .panel {
        flex-direction: row;
        /* Never wrap to a second row — .search-field is the only flexible
           item (flex: 1 1 auto + min-width: 0 below), so as .filters-toggle
           grows with a longer label ("Filters · 10"), the input shrinks to
           make room instead of the row wrapping. */
        flex-wrap: nowrap;
        align-items: center;
        gap: 8px;
        padding: 12px 16px;
      }

      .search-field {
        order: 1;
        flex: 1 1 auto;
        min-width: 0;
      }

      .search-field label {
        /* The placeholder carries the label in the compact toolbar — a
           visible label would crowd the row — but it's still announced to
           screen readers via the same <label for>. */
        position: absolute;
        width: 1px;
        height: 1px;
        padding: 0;
        margin: -1px;
        overflow: hidden;
        clip: rect(0, 0, 0, 0);
        white-space: nowrap;
        border: 0;
      }

      .search-field input {
        box-sizing: border-box;
        min-height: 44px;
      }

      /* Same treatment at every width in this range — tablet and phone
         share one Filters button design, not two. */
      .filters-toggle {
        order: 2;
        /* Never shrinks, regardless of how long the label gets — .panel's
           only flexible item is .search-field, above. */
        flex: none;
        display: inline-flex;
        align-items: center;
        gap: 6px;
        box-sizing: border-box;
        min-height: 44px;
        padding: 0 14px;
        font: inherit;
        font-size: 14px;
        font-weight: 600;
        color: #fff;
        border: 1px solid var(--mon-accent);
        background: var(--mon-accent);
        border-radius: 9px;
        cursor: pointer;
        white-space: nowrap;
      }

      .filters-toggle:hover {
        background: var(--mon-accent-hover);
        border-color: var(--mon-accent-hover);
      }

      /* Backdrop dims and blocks interaction with the page behind the
         drawer; it also gives touch users an obvious "tap to dismiss"
         target the full size of the screen. */
      .backdrop {
        display: block;
        position: fixed;
        inset: 0;
        background: oklch(0.15 0.01 70 / 0.4);
        z-index: 40;
      }

      /* A right-anchored slide-in drawer, not a dropdown anchored to the
         button: fixed to the viewport (not .panel), full height, and
         off-screen via transform rather than display so it can animate. */
      .menu-body {
        display: flex;
        flex-direction: column;
        gap: 22px;
        position: fixed;
        top: 0;
        right: 0;
        bottom: 0;
        width: min(340px, 88vw);
        box-sizing: border-box;
        padding: 20px;
        overflow-y: auto;
        background: #fff;
        border-left: 1px solid var(--mon-border);
        box-shadow: -12px 0 32px oklch(0.23 0.012 70 / 0.18);
        z-index: 50;
        transform: translateX(100%);
        /* Closed: stays visible (and tabbable) for the length of the
           slide-out animation, then visibility flips to hidden — removing
           it from hit-testing and tab order once it's actually off-screen,
           not before. Without the delay, closing would either cut the
           animation short (visibility can't be animated smoothly) or leave
           an invisible, off-screen drawer reachable by keyboard Tab. */
        visibility: hidden;
        transition:
          transform 0.25s ease,
          visibility 0s linear 0.25s;
      }

      .menu-body.is-open {
        transform: translateX(0);
        visibility: visible;
        transition: transform 0.25s ease;
      }

      .close-button {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        width: 32px;
        height: 32px;
        flex: none;
        border: none;
        background: none;
        border-radius: 8px;
        color: oklch(0.35 0.012 70);
        cursor: pointer;
      }

      .close-button:hover {
        background: oklch(0.94 0.006 95);
      }

      .close-button:focus-visible,
      .filters-toggle:focus-visible,
      .clear-all:focus-visible {
        outline: 2px solid var(--mon-accent);
        outline-offset: 2px;
      }

      .type-row {
        min-height: 44px;
      }
    }
  `;

  #onQueryInput = (event: Event) => {
    const query = (event.target as HTMLInputElement).value;
    this.dispatchEvent(
      new CustomEvent("query-change", {
        detail: { query },
        bubbles: true,
        composed: true,
      }),
    );
  };

  #toggleType(type: PokemonType) {
    const types = this.selected.includes(type)
      ? this.selected.filter((t) => t !== type)
      : [...this.selected, type];
    this.dispatchEvent(
      new CustomEvent("filter-change", {
        detail: { types },
        bubbles: true,
        composed: true,
      }),
    );
  }

  #clearAll = () => {
    this.dispatchEvent(
      new CustomEvent("clear", { bubbles: true, composed: true }),
    );
  };

  #toggleMobileOpen = () => {
    this.mobileOpen = !this.mobileOpen;
  };

  #closeMobileMenu(restoreFocus: boolean) {
    if (!this.mobileOpen) return;
    this.mobileOpen = false;
    if (restoreFocus) this.toggleButtonEl?.focus();
  }

  #onDocumentPointerDown = (event: PointerEvent) => {
    if (!this.mobileOpen) return;
    if (!event.composedPath().includes(this)) this.#closeMobileMenu(false);
  };

  #onDocumentKeydown = (event: KeyboardEvent) => {
    if (!this.mobileOpen) return;
    if (event.key === "Escape") {
      this.#closeMobileMenu(true);
      return;
    }
    if (event.key === "Tab") this.#trapFocus(event);
  };

  /** Keeps Tab cycling inside the open drawer, as a modal dialog should. */
  #trapFocus(event: KeyboardEvent) {
    const drawer = this.drawerEl;
    if (!drawer || !event.composedPath().includes(drawer)) return;

    const focusable = [
      ...drawer.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR),
    ];
    if (focusable.length === 0) return;

    const first = focusable[0];
    const last = focusable[focusable.length - 1];
    const active = this.shadowRoot?.activeElement;

    if (event.shiftKey && active === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && active === last) {
      event.preventDefault();
      first.focus();
    }
  }

  protected render() {
    return html`
      <div class="panel" part="panel">
        <div class="search-field">
          <label for="prod-filter-query">Search by name</label>
          <input
            id="prod-filter-query"
            type="search"
            placeholder="e.g. Pikachu"
            .value=${this.query}
            @input=${this.#onQueryInput}
          />
        </div>

        <button
          type="button"
          class="filters-toggle"
          aria-expanded=${this.mobileOpen}
          aria-controls="prod-filter-drawer"
          @click=${this.#toggleMobileOpen}
        >
          <span>Filters</span>
          ${this.selected.length > 0
            ? html`<span>· ${this.selected.length}</span>`
            : nothing}
        </button>

        ${this.mobileOpen
          ? html`<div
              class="backdrop"
              @click=${() => this.#closeMobileMenu(false)}
            ></div>`
          : nothing}

        <div
          id="prod-filter-drawer"
          class="menu-body ${this.mobileOpen ? "is-open" : ""}"
          role=${this.mobileOpen ? "dialog" : "group"}
          aria-modal=${this.mobileOpen ? "true" : "false"}
          aria-label="Filter products by type and name"
        >
          <div class="menu-header">
            <button
              type="button"
              class="close-button"
              aria-label="Close filters"
              @click=${() => this.#closeMobileMenu(true)}
            >
              <svg
                viewBox="0 0 20 20"
                width="18"
                height="18"
                aria-hidden="true"
              >
                <path
                  d="M5 5l10 10M15 5L5 15"
                  stroke="currentColor"
                  stroke-width="1.6"
                  stroke-linecap="round"
                  fill="none"
                />
              </svg>
            </button>
            <h3>Filter</h3>
            <button type="button" class="clear-all" @click=${this.#clearAll}>
              Clear all
            </button>
          </div>

          <fieldset>
            <legend>Type</legend>
            ${this.types.map(
              ({ type, count }) => html`
                <label class="type-row">
                  <input
                    type="checkbox"
                    .checked=${this.selected.includes(type)}
                    @change=${() => this.#toggleType(type)}
                  />
                  <span
                    class="dot"
                    aria-hidden="true"
                    style="background: ${typeColorVar(type)};"
                  ></span>
                  <span class="label">${capitalize(type)}</span>
                  <span class="count">${count}</span>
                </label>
              `,
            )}
          </fieldset>
        </div>
      </div>
    `;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    "prod-filter-panel": ProdFilterPanel;
  }
}
