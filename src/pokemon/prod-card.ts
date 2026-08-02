import { LitElement, css, html, type PropertyValues } from "lit";
import { customElement, property, state } from "lit/decorators.js";
import "./prod-type-chip";
import { TOKENS_CSS } from "./tokens";
import type { PokemonType } from "./types";

/**
 * A single, purely presentational Pokémon card. It never fetches — the
 * catalog hands it everything it needs, including the sprite url, so it
 * only has to handle that url failing to load.
 *
 * The whole card is one link, not a stack of nested interactive elements
 * (WCAG 4.1.2 / simpler keyboard nav).
 *
 * @csspart card - the outer link
 * @csspart image - the sprite container
 * @csspart title - the name text
 */
@customElement("prod-card")
export class ProdCard extends LitElement {
  @property() name = "";
  @property() sprite = "";
  @property({ type: Array }) types: PokemonType[] = [];
  @property() href = "#";

  @state() private spriteFailed = false;

  protected willUpdate(changed: PropertyValues<this>) {
    if (changed.has("sprite")) this.spriteFailed = false;
  }

  static styles = css`
    :host {
      display: flex;
      /* Explicit, not relied on via flex stretch alone: this host sits
         inside prod-grid's <li>, which CSS Grid stretches to the tallest
         card in its row whenever a neighbor's type chips wrap to a
         second line. Percentage height, resolved against <li>'s
         grid-stretched (definite) height, is what actually keeps this
         card's own border filling that cell instead of floating short
         inside it. */
      height: 100%;
      /* Flex items default to min-width: auto, which refuses to shrink
         below content's natural width — exactly what .title's ellipsis
         below needs to not happen. Overriding it lets this host (and
         .card, same reasoning) shrink to <li>'s actual track width
         instead of stretching the whole grid wider to fit a long name. */
      min-width: 0;
      ${TOKENS_CSS};
    }

    .card {
      display: flex;
      flex-direction: column;
      width: 100%;
      height: 100%;
      min-width: 0;
      border: 1px solid var(--mon-border);
      border-radius: var(--mon-radius);
      background: #fff;
      overflow: hidden;
      text-decoration: none;
      color: inherit;
      transition:
        box-shadow 0.15s ease,
        transform 0.15s ease,
        border-color 0.15s ease;
    }

    .card:hover {
      border-color: oklch(0.72 0.05 265);
      box-shadow: 0 8px 20px oklch(0.23 0.012 70 / 0.09);
      transform: translateY(-2px);
    }

    .card:focus-visible {
      outline: 2px solid var(--mon-accent);
      outline-offset: 2px;
    }

    .image {
      position: relative;
      aspect-ratio: 1 / 1;
      background: oklch(0.965 0.005 95);
      display: flex;
      align-items: center;
      justify-content: center;
    }

    .image img {
      width: 100%;
      height: 100%;
      padding: 10%;
      box-sizing: border-box;
      object-fit: contain;
    }

    .no-sprite {
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      gap: 8px;
      width: 100%;
      height: 100%;
      min-height: 214px;
      min-width: 214px;
      color: oklch(0.55 0.012 70);
    }

    .no-sprite .ring {
      width: 34px;
      height: 34px;
      border-radius: 50%;
      border: 2px dashed oklch(0.75 0.01 70);
    }

    .no-sprite span:last-child {
      font-family: var(--mon-font-mono);
      font-size: 11px;
    }

    .body {
      display: flex;
      flex-direction: column;
      gap: 8px;
      padding: 12px 14px 14px;
      border-top: 1px solid oklch(0.91 0.008 90);
      font-family: var(--mon-font-sans);
    }

    .title {
      display: block;
      min-width: 0;
      font-size: 15.5px;
      font-weight: 600;
      letter-spacing: -0.005em;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }

    .types {
      display: flex;
      flex-wrap: wrap;
      gap: 6px;
    }
  `;

  private handleSpriteError = () => {
    this.spriteFailed = true;
  };

  protected render() {
    const showSprite = this.sprite && !this.spriteFailed;

    return html`
      <a class="card" part="card" href=${this.href}>
        <div class="image" part="image">
          ${showSprite
            ? html`<img
                src=${this.sprite}
                alt=""
                loading="lazy"
                @error=${this.handleSpriteError}
              />`
            : html`
                <div class="no-sprite">
                  <span class="ring" aria-hidden="true"></span>
                  <span>No image available</span>
                </div>
              `}
        </div>
        <div class="body">
          <span class="title" part="title">${this.name}</span>
          <span class="types">
            ${this.types.map(
              (type) =>
                html`<prod-type-chip .type=${type} size="sm"></prod-type-chip>`,
            )}
          </span>
        </div>
      </a>
    `;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    "prod-card": ProdCard;
  }
}
