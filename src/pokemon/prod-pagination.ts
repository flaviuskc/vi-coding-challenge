import { LitElement, css, html } from "lit";
import { customElement, property } from "lit/decorators.js";
import { TOKENS_CSS } from "./tokens";

type PageEntry = number | "ellipsis";

/**
 * Purely presentational numbered pagination. Collapses long ranges with an
 * ellipsis so 40 pages doesn't mean 40 buttons, and First/Last sit outside
 * Previous/Next so a deep page range is never more than one click from
 * either end.
 *
 * @fires page-change - `{ detail: { page: number } }`
 */
@customElement("prod-pagination")
export class ProdPagination extends LitElement {
  @property({ type: Number }) page = 1;
  @property({ type: Number }) totalPages = 1;

  static styles = css`
    :host {
      display: block;
      ${TOKENS_CSS};
    }

    nav {
      display: flex;
      align-items: center;
      justify-content: center;
      flex-wrap: wrap;
      gap: 6px;
      font-family: var(--mon-font-sans);
    }

    button {
      min-width: 40px;
      padding: 8px 10px;
      font: inherit;
      font-size: 14px;
      font-variant-numeric: tabular-nums;
      border: 1px solid var(--mon-border);
      background: #fff;
      color: oklch(0.3 0.012 70);
      border-radius: 9px;
      cursor: pointer;
    }

    button.nav-button {
      padding: 8px 14px;
    }

    button:hover:not(:disabled) {
      border-color: oklch(0.6 0.05 265);
    }

    button:focus-visible {
      outline: 2px solid var(--mon-accent);
      outline-offset: 2px;
    }

    button:disabled {
      opacity: 0.45;
      cursor: not-allowed;
    }

    button.current {
      background: var(--mon-accent);
      border-color: var(--mon-accent);
      color: #fff;
    }

    .ellipsis {
      padding: 0 4px;
      color: oklch(0.55 0.012 70);
    }

    @media (max-width: 640px) {
      button {
        min-height: 44px;
      }
    }
  `;

  private go(page: number) {
    if (page < 1 || page > this.totalPages || page === this.page) return;
    this.dispatchEvent(
      new CustomEvent("page-change", {
        detail: { page },
        bubbles: true,
        composed: true,
      }),
    );
  }

  private pageEntries(): PageEntry[] {
    const total = Math.max(1, this.totalPages);
    if (total <= 7) return Array.from({ length: total }, (_, i) => i + 1);

    const keep = new Set<number>([
      1,
      total,
      this.page - 1,
      this.page,
      this.page + 1,
    ]);
    const sorted = [...keep]
      .filter((p) => p >= 1 && p <= total)
      .sort((a, b) => a - b);

    const entries: PageEntry[] = [];
    let previous = 0;
    for (const p of sorted) {
      if (previous && p - previous > 1) entries.push("ellipsis");
      entries.push(p);
      previous = p;
    }
    return entries;
  }

  protected render() {
    return html`
      <nav aria-label="Pagination" part="nav">
        <button
          type="button"
          class="nav-button"
          ?disabled=${this.page <= 1}
          @click=${() => this.go(1)}
        >
          First
        </button>
        <button
          type="button"
          class="nav-button"
          ?disabled=${this.page <= 1}
          @click=${() => this.go(this.page - 1)}
        >
          Previous
        </button>
        ${this.pageEntries().map((entry) =>
          entry === "ellipsis"
            ? html`<span class="ellipsis" aria-hidden="true">…</span>`
            : html`
                <button
                  type="button"
                  class=${entry === this.page ? "current" : ""}
                  aria-current=${entry === this.page ? "page" : "false"}
                  @click=${() => this.go(entry)}
                >
                  ${entry}
                </button>
              `,
        )}
        <button
          type="button"
          class="nav-button"
          ?disabled=${this.page >= this.totalPages}
          @click=${() => this.go(this.page + 1)}
        >
          Next
        </button>
        <button
          type="button"
          class="nav-button"
          ?disabled=${this.page >= this.totalPages}
          @click=${() => this.go(this.totalPages)}
        >
          Last
        </button>
      </nav>
    `;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    "prod-pagination": ProdPagination;
  }
}
