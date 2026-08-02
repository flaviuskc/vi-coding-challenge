import { POKEMON_TYPES, capitalize, type PokemonSummary, type PokemonType } from './types';

export const DEFAULT_API_BASE = 'https://pokeapi.co/api/v2';

const SPRITE_BASE =
  'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork';

interface NamedApiResource {
  name: string;
  url: string;
}

interface NamedApiResourceList {
  count: number;
  results: NamedApiResource[];
}

interface TypePokemonEntry {
  pokemon: NamedApiResource;
  slot: number;
}

interface TypeResponse {
  pokemon: TypePokemonEntry[];
}

export interface TypeResult {
  type: PokemonType;
  entries: NamedApiResource[];
}

export interface Pokedex {
  pokemon: PokemonSummary[];
  typeCounts: Map<PokemonType, number>;
}

/** PokéAPI resource URLs end in `/{id}/` — this is the only place the id lives. */
export function idFromUrl(url: string): number {
  const match = /\/(\d+)\/?$/.exec(url);
  if (!match) throw new Error(`Could not parse a numeric id from url: ${url}`);
  return Number(match[1]);
}

export function officialArtworkUrl(id: number): string {
  return `${SPRITE_BASE}/${id}.png`;
}

/**
 * Pure, network-free: cross-references the base dex list against each type's
 * pokemon list and builds { id -> types[] }. Kept separate from fetchPokedex
 * so the indexing logic is unit-testable without mocking the network.
 */
export function buildPokedex(baseList: NamedApiResource[], typeResults: TypeResult[]): Pokedex {
  const baseIds = new Set(baseList.map((r) => idFromUrl(r.url)));
  const typesById = new Map<number, Set<PokemonType>>();

  for (const { type, entries } of typeResults) {
    for (const entry of entries) {
      const id = idFromUrl(entry.url);
      if (!baseIds.has(id)) continue; // type lists include forms/gens outside our dex
      if (!typesById.has(id)) typesById.set(id, new Set());
      typesById.get(id)!.add(type);
    }
  }

  const pokemon: PokemonSummary[] = baseList
    .map((r) => {
      const id = idFromUrl(r.url);
      return {
        id,
        name: capitalize(r.name),
        types: Array.from(typesById.get(id) ?? []),
      };
    })
    .sort((a, b) => a.id - b.id);

  const typeCounts = new Map<PokemonType, number>();
  for (const p of pokemon) {
    for (const t of p.types) {
      typeCounts.set(t, (typeCounts.get(t) ?? 0) + 1);
    }
  }

  return { pokemon, typeCounts };
}

export interface FetchPokedexOptions {
  /** How many Pokémon to load, from national dex #1. Defaults to Gen 1 (151). */
  limit?: number;
  apiBase?: string;
  fetchImpl?: typeof fetch;
}

/**
 * One request for the base list + one request per type (cached by the
 * browser's HTTP cache thereafter) — no per-Pokémon detail fetches at all.
 * Id and sprite are derived from the list url; types come from cross-
 * referencing the /type/{name} endpoints.
 */
export async function fetchPokedex({
  limit = 151,
  apiBase = DEFAULT_API_BASE,
  fetchImpl = fetch,
}: FetchPokedexOptions = {}): Promise<Pokedex> {
  const listRes = await fetchImpl(`${apiBase}/pokemon?limit=${limit}&offset=0`);
  if (!listRes.ok) {
    throw new Error(`Failed to load the Pokémon list (${listRes.status})`);
  }
  const list = (await listRes.json()) as NamedApiResourceList;

  const typeResults = await Promise.all(
    POKEMON_TYPES.map(async (type): Promise<TypeResult> => {
      const res = await fetchImpl(`${apiBase}/type/${type}`);
      if (!res.ok) {
        throw new Error(`Failed to load type "${type}" (${res.status})`);
      }
      const data = (await res.json()) as TypeResponse;
      return { type, entries: data.pokemon.map((entry) => entry.pokemon) };
    }),
  );

  return buildPokedex(list.results, typeResults);
}
