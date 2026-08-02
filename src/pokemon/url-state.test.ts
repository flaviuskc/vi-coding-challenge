import { describe, expect, it } from 'vitest';
import { DEFAULT_CATALOG_STATE, parseSearchParams, serializeSearchParams } from './url-state';

describe('parseSearchParams', () => {
  it('returns defaults for an empty query string', () => {
    expect(parseSearchParams(new URLSearchParams(''))).toEqual(DEFAULT_CATALOG_STATE);
  });

  it('reads query, types and page', () => {
    const state = parseSearchParams(new URLSearchParams('q=char&types=fire,flying&page=3'));
    expect(state).toEqual({ query: 'char', types: ['fire', 'flying'], page: 3 });
  });

  it('drops unknown type ids instead of throwing', () => {
    const state = parseSearchParams(new URLSearchParams('types=fire,not-a-type'));
    expect(state.types).toEqual(['fire']);
  });

  it('falls back to page 1 for invalid page values', () => {
    expect(parseSearchParams(new URLSearchParams('page=0')).page).toBe(1);
    expect(parseSearchParams(new URLSearchParams('page=-3')).page).toBe(1);
    expect(parseSearchParams(new URLSearchParams('page=abc')).page).toBe(1);
  });

  it('trims whitespace from the search query', () => {
    expect(parseSearchParams(new URLSearchParams('q=%20char%20')).query).toBe('char');
  });
});

describe('serializeSearchParams', () => {
  it('produces an empty params object for default state', () => {
    expect(serializeSearchParams(DEFAULT_CATALOG_STATE).toString()).toBe('');
  });

  it('only writes non-default fields', () => {
    const params = serializeSearchParams({ query: '', types: ['water'], page: 1 });
    expect(params.toString()).toBe('types=water');
  });

  it('round-trips through parse', () => {
    const original = { query: 'pika', types: ['electric', 'fairy'] as const, page: 4 };
    const roundTripped = parseSearchParams(serializeSearchParams({ ...original, types: [...original.types] }));
    expect(roundTripped).toEqual({ ...original, types: [...original.types] });
  });
});
