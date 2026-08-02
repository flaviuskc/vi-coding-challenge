// Storybook-only sample data — a small, recognizable slice of the real Gen 1
// dex (correct types) so stories don't depend on the live network.
import type { GridItem } from './prod-grid';
import { officialArtworkUrl } from './pokeapi';
import type { PokemonType } from './types';

interface Seed {
  id: number;
  name: string;
  types: PokemonType[];
}

const SEED: Seed[] = [
  { id: 1, name: 'Bulbasaur', types: ['grass', 'poison'] },
  { id: 4, name: 'Charmander', types: ['fire'] },
  { id: 6, name: 'Charizard', types: ['fire', 'flying'] },
  { id: 7, name: 'Squirtle', types: ['water'] },
  { id: 9, name: 'Blastoise', types: ['water'] },
  { id: 25, name: 'Pikachu', types: ['electric'] },
  { id: 39, name: 'Jigglypuff', types: ['normal', 'fairy'] },
  { id: 68, name: 'Machamp', types: ['fighting'] },
  { id: 94, name: 'Gengar', types: ['ghost', 'poison'] },
  { id: 130, name: 'Gyarados', types: ['water', 'flying'] },
  { id: 131, name: 'Lapras', types: ['water', 'ice'] },
  { id: 143, name: 'Snorlax', types: ['normal'] },
  { id: 144, name: 'Articuno', types: ['ice', 'flying'] },
  { id: 150, name: 'Mewtwo', types: ['psychic'] },
];

export function sampleGridItems(count = SEED.length): GridItem[] {
  return SEED.slice(0, count).map((s) => ({
    id: s.id,
    name: s.name,
    sprite: officialArtworkUrl(s.id),
    types: s.types,
    href: `/pokemon/${s.id}`,
  }));
}
