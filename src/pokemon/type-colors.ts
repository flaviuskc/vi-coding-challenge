import type { PokemonType } from './types';

/**
 * Default swatch per type, in the design file's OKLCH convention
 * (fire/water/grass/ground/flying/poison are lifted directly from it;
 * the remaining 12 real PokéAPI types extend the same L/C formula).
 * Consumers can override any of these via the matching `--mon-type-*`
 * custom property — see `typeColorVar`.
 */
export const TYPE_COLORS: Record<PokemonType, string> = {
  normal: 'oklch(0.72 0.02 90)',
  fire: 'oklch(0.62 0.15 40)',
  water: 'oklch(0.62 0.15 245)',
  electric: 'oklch(0.85 0.16 95)',
  grass: 'oklch(0.62 0.15 140)',
  ice: 'oklch(0.85 0.08 210)',
  fighting: 'oklch(0.55 0.15 25)',
  poison: 'oklch(0.62 0.15 310)',
  ground: 'oklch(0.62 0.15 80)',
  flying: 'oklch(0.62 0.12 200)',
  psychic: 'oklch(0.62 0.18 350)',
  bug: 'oklch(0.68 0.15 115)',
  rock: 'oklch(0.55 0.08 70)',
  ghost: 'oklch(0.45 0.12 290)',
  dragon: 'oklch(0.5 0.18 275)',
  dark: 'oklch(0.4 0.03 60)',
  steel: 'oklch(0.65 0.03 240)',
  fairy: 'oklch(0.78 0.1 20)',
};

/** `var(--mon-type-fire, <default>)` — themeable, but never undefined. */
export function typeColorVar(type: PokemonType): string {
  return `var(--mon-type-${type}, ${TYPE_COLORS[type]})`;
}
