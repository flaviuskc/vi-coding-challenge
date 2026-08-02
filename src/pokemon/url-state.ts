import { isPokemonType, type PokemonType } from './types';

export interface CatalogState {
  query: string;
  types: PokemonType[];
  page: number;
}

export const DEFAULT_CATALOG_STATE: CatalogState = { query: '', types: [], page: 1 };

/** Pure — no DOM/window access, so it's directly unit-testable. */
export function parseSearchParams(params: URLSearchParams): CatalogState {
  const query = params.get('q')?.trim() ?? DEFAULT_CATALOG_STATE.query;

  const types = (params.get('types') ?? '')
    .split(',')
    .map((t) => t.trim())
    .filter(isPokemonType);

  const pageParam = Number(params.get('page'));
  const page = Number.isInteger(pageParam) && pageParam > 0 ? pageParam : DEFAULT_CATALOG_STATE.page;

  return { query, types, page };
}

/** Pure — omits defaults so a clean state produces a clean (paramless) URL. */
export function serializeSearchParams(state: CatalogState): URLSearchParams {
  const params = new URLSearchParams();
  if (state.query) params.set('q', state.query);
  if (state.types.length > 0) params.set('types', state.types.join(','));
  if (state.page > 1) params.set('page', String(state.page));
  return params;
}
