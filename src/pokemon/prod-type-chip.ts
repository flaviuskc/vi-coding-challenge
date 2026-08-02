import { LitElement, css, html } from 'lit';
import { customElement, property } from 'lit/decorators.js';
import { TOKENS_CSS } from './tokens';
import { typeColorVar } from './type-colors';
import { capitalize, isPokemonType, type PokemonType } from './types';

export type ChipSize = 'sm' | 'md';

/**
 * A single Pokémon type badge: a colored dot plus a text label — color is
 * never the only signal, so the chip stays legible without it (WCAG 1.4.1).
 *
 * @csspart chip - the outer badge
 * @csspart dot - the color swatch
 */
@customElement('prod-type-chip')
export class ProdTypeChip extends LitElement {
  @property() type: PokemonType = 'normal';
  @property({ reflect: true }) size: ChipSize = 'md';

  static styles = css`
    :host {
      display: inline-flex;
      ${TOKENS_CSS};
    }

    .chip {
      display: inline-flex;
      align-items: center;
      gap: 5px;
      padding: 3px 8px;
      font-family: var(--mon-font-sans);
      font-size: 11.5px;
      font-weight: 500;
      line-height: 1.4;
      border-radius: 999px;
      border: 1px solid var(--mon-border);
      background: var(--mon-surface);
      color: oklch(0.35 0.012 70);
      white-space: nowrap;
    }

    :host([size='sm']) .chip {
      padding: 2px 6px;
      font-size: 10.5px;
    }

    .dot {
      width: 7px;
      height: 7px;
      border-radius: 50%;
      flex: none;
    }
  `;

  protected render() {
    const type = isPokemonType(this.type) ? this.type : 'normal';
    return html`
      <span class="chip" part="chip">
        <span class="dot" part="dot" aria-hidden="true" style="background: ${typeColorVar(type)};"></span>
        <span>${capitalize(type)}</span>
      </span>
    `;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'prod-type-chip': ProdTypeChip;
  }
}
