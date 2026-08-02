// The 18 official PokéAPI types. The client's brief only gave examples
// ("fire, water, earth, air") — filters must cover the real, full set.
export const POKEMON_TYPES = [
  'normal',
  'fire',
  'water',
  'electric',
  'grass',
  'ice',
  'fighting',
  'poison',
  'ground',
  'flying',
  'psychic',
  'bug',
  'rock',
  'ghost',
  'dragon',
  'dark',
  'steel',
  'fairy',
] as const;

export type PokemonType = (typeof POKEMON_TYPES)[number];

export function isPokemonType(value: string): value is PokemonType {
  return (POKEMON_TYPES as readonly string[]).includes(value);
}

export function capitalize(name: string): string {
  return name.charAt(0).toUpperCase() + name.slice(1);
}

export interface PokemonSummary {
  id: number;
  name: string;
  types: PokemonType[];
}

export interface TypeFacet {
  type: PokemonType;
  count: number;
}
