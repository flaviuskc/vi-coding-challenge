import { LitElement, css, html } from "lit";
import { customElement, property } from "lit/decorators.js";
import { repeat } from "lit/directives/repeat.js";
import "./prod-card";
import type { PokemonType } from "./types";

export interface GridItem {
  id: number;
  name: string;
  sprite: string;
  types: PokemonType[];
  href: string;
}

/**
 * Purely presentational: renders monsters as a card grid, or a shimmering
 * skeleton while `loading`. Rendering "no results" messaging with a call to
 * action belongs to `prod-catalog`, which knows about clearing filters —
 * this component's contract is just "render what you're given."
 *
 * @csspart grid - the `<ul>`
 */
@customElement("prod-grid")
export class ProdGrid extends LitElement {
  @property({ type: Array }) monsters: GridItem[] = [];
  @property({ type: Boolean, reflect: true }) loading = false;
  @property({ type: Number }) columns = 4;

  static styles = css`
    :host {
      display: block;
      /* Own responsive breakpoints below, based on the grid's own rendered
         width rather than the viewport — the "columns" prop is only the
         desktop-and-up default. */
      container-type: inline-size;
    }

    ul {
      list-style: none;
      margin: 0;
      padding: 0;
      display: grid;
      grid-template-columns: repeat(var(--mon-columns), minmax(0, 1fr));
      gap: 18px;
    }

    @container (max-width: 900px) {
      ul {
        grid-template-columns: repeat(3, minmax(0, 1fr));
      }
    }

    @container (max-width: 620px) {
      ul {
        grid-template-columns: repeat(2, minmax(0, 1fr));
      }
    }

    @container (max-width: 360px) {
      ul {
        grid-template-columns: repeat(1, minmax(0, 1fr));
      }
    }

    li {
      display: flex;
      min-width: 0;
    }

    .skeleton {
      width: 100%;
      border: 1px solid oklch(0.9 0.008 90);
      border-radius: 14px;
      background: #fff;
      overflow: hidden;
    }

    .skeleton .image {
      aspect-ratio: 1 / 1;
      background: linear-gradient(
        90deg,
        oklch(0.945 0.005 95) 0px,
        oklch(0.975 0.004 95) 160px,
        oklch(0.945 0.005 95) 320px
      );
      background-size: 640px 100%;
      animation: shimmer 1.4s linear infinite;
    }

    .skeleton .body {
      display: flex;
      flex-direction: column;
      gap: 9px;
      padding: 14px;
      border-top: 1px solid oklch(0.93 0.008 90);
    }

    .skeleton .line {
      height: 13px;
      border-radius: 5px;
      background: linear-gradient(
        90deg,
        oklch(0.94 0.005 95) 0px,
        oklch(0.975 0.004 95) 160px,
        oklch(0.94 0.005 95) 320px
      );
      background-size: 640px 100%;
      animation: shimmer 1.4s linear infinite;
    }

    .skeleton .line.short {
      width: 45%;
      height: 11px;
    }

    @keyframes shimmer {
      0% {
        background-position: -320px 0;
      }
      100% {
        background-position: 320px 0;
      }
    }

    @media (prefers-reduced-motion: reduce) {
      .skeleton .image,
      .skeleton .line {
        animation: none;
      }
    }
  `;

  protected render() {
    if (this.loading) {
      const count = this.columns * 3;
      return html`
        <ul
          part="grid"
          style="--mon-columns:${this.columns}"
          aria-hidden="true"
        >
          ${repeat(
            Array.from({ length: count }),
            (_, i) => i,
            () => html`
              <li>
                <div class="skeleton">
                  <div class="image"></div>
                  <div class="body">
                    <div class="line"></div>
                    <div class="line short"></div>
                  </div>
                </div>
              </li>
            `,
          )}
        </ul>
      `;
    }

    return html`
      <ul part="grid" style="--mon-columns:${this.columns}">
        ${repeat(
          this.monsters,
          (m) => m.id,
          (m) => html`
            <li>
              <prod-card
                .name=${m.name}
                .sprite=${m.sprite}
                .types=${m.types}
                .href=${m.href}
              ></prod-card>
            </li>
          `,
        )}
      </ul>
    `;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    "prod-grid": ProdGrid;
  }
}
