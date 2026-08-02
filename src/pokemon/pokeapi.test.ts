import { describe, expect, it } from "vitest";
import {
  buildPokedex,
  idFromUrl,
  officialArtworkUrl,
  type TypeResult,
} from "./pokeapi";
import { capitalize } from "./types";

describe("idFromUrl", () => {
  it("extracts the trailing numeric id", () => {
    expect(idFromUrl("https://pokeapi.co/api/v2/pokemon/25/")).toBe(25);
    expect(idFromUrl("https://pokeapi.co/api/v2/pokemon/1")).toBe(1);
  });

  it("throws on a url with no numeric id", () => {
    expect(() => idFromUrl("https://pokeapi.co/api/v2/pokemon/")).toThrow();
  });
});

describe("officialArtworkUrl", () => {
  it("builds the predictable sprite CDN url from an id", () => {
    expect(officialArtworkUrl(25)).toBe(
      "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/25.png",
    );
  });
});

describe("capitalize", () => {
  it("capitalizes the first letter only", () => {
    expect(capitalize("pikachu")).toBe("Pikachu");
  });
});

describe("buildPokedex", () => {
  const baseList = [
    { name: "bulbasaur", url: "https://pokeapi.co/api/v2/pokemon/1/" },
    { name: "charmander", url: "https://pokeapi.co/api/v2/pokemon/4/" },
    { name: "squirtle", url: "https://pokeapi.co/api/v2/pokemon/7/" },
  ];

  const typeResults: TypeResult[] = [
    {
      type: "grass",
      entries: [
        { name: "bulbasaur", url: "https://pokeapi.co/api/v2/pokemon/1/" },
        // gigantamax/alt-form style entry with an id outside the base list
        {
          name: "bulbasaur-gmax",
          url: "https://pokeapi.co/api/v2/pokemon/10195/",
        },
      ],
    },
    {
      type: "poison",
      entries: [
        { name: "bulbasaur", url: "https://pokeapi.co/api/v2/pokemon/1/" },
      ],
    },
    {
      type: "fire",
      entries: [
        { name: "charmander", url: "https://pokeapi.co/api/v2/pokemon/4/" },
      ],
    },
    {
      type: "water",
      entries: [
        { name: "squirtle", url: "https://pokeapi.co/api/v2/pokemon/7/" },
      ],
    },
  ];

  it("cross-references type lists against the base dex, dropping out-of-range forms", () => {
    const { pokemon } = buildPokedex(baseList, typeResults);
    expect(pokemon).toEqual([
      { id: 1, name: "Bulbasaur", types: ["grass", "poison"] },
      { id: 4, name: "Charmander", types: ["fire"] },
      { id: 7, name: "Squirtle", types: ["water"] },
    ]);
  });

  it("sorts by dex number regardless of base list order", () => {
    const shuffled = [baseList[2], baseList[0], baseList[1]];
    const { pokemon } = buildPokedex(shuffled, typeResults);
    expect(pokemon.map((p) => p.id)).toEqual([1, 4, 7]);
  });

  it("builds per-type counts across the resulting dex", () => {
    const { typeCounts } = buildPokedex(baseList, typeResults);
    expect(typeCounts.get("grass")).toBe(1);
    expect(typeCounts.get("poison")).toBe(1);
    expect(typeCounts.get("fire")).toBe(1);
    expect(typeCounts.get("water")).toBe(1);
    expect(typeCounts.get("electric")).toBeUndefined();
  });

  it("gives a product with no matching type entries an empty types array", () => {
    const { pokemon } = buildPokedex(baseList, []);
    expect(pokemon.every((p) => p.types.length === 0)).toBe(true);
  });
});
