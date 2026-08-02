import type { Meta, StoryObj } from "@storybook/web-components-vite";
import { html } from "lit";
import "./prod-card";
import { officialArtworkUrl } from "./pokeapi";
import { POKEMON_TYPES, type PokemonType } from "./types";

interface CardArgs {
  name: string;
  sprite: string;
  types: PokemonType[];
  href: string;
}

const meta: Meta<CardArgs> = {
  title: "Components/prod-card",
  component: "prod-card",
  args: {
    name: "Pikachu",
    sprite: officialArtworkUrl(25),
    types: ["electric"],
    href: "/pokemon/25",
  },
  argTypes: {
    name: { control: "text" },
    sprite: { control: "text", description: "Image URL — try an invalid one to see the fallback state" },
    types: { control: "multi-select", options: POKEMON_TYPES, description: "1–2 in practice, but not enforced here" },
    href: { control: "text" },
  },
  render: (args) => html`
    <div style="width:220px;">
      <prod-card
        .name=${args.name}
        .sprite=${args.sprite}
        .types=${args.types}
        .href=${args.href}
      ></prod-card>
    </div>
  `,
};
export default meta;

type Story = StoryObj<CardArgs>;

export const Default: Story = {};

export const HoverAndFocus: Story = {
  name: "Hover / focus",
  play: async ({ canvasElement }) => {
    const card = canvasElement.querySelector("prod-card");
    const link = card?.shadowRoot?.querySelector("a");
    link?.focus();
  },
};

export const NoSprite: Story = {
  name: "No sprite / API error",
  args: {
    name: "Missingno",
    sprite: "https://example.invalid/does-not-exist.png",
    types: ["normal"],
  },
};

export const DualType: Story = {
  name: "Dual type",
  args: {
    name: "Bulbasaur",
    sprite: officialArtworkUrl(1),
    types: ["grass", "poison"],
  },
};

export const LongName: Story = {
  args: {
    name: "Chlorobloomlingsupreme",
    types: ["grass", "poison"],
  },
};
