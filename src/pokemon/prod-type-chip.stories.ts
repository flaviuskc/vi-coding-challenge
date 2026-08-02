import type { Meta, StoryObj } from "@storybook/web-components-vite";
import { html } from "lit";
import "./prod-type-chip";
import type { ChipSize } from "./prod-type-chip";
import { POKEMON_TYPES, type PokemonType } from "./types";

interface ChipArgs {
  type: PokemonType;
  size: ChipSize;
}

const meta: Meta<ChipArgs> = {
  title: "Components/prod-type-chip",
  component: "prod-type-chip",
  argTypes: {
    type: { control: "select", options: POKEMON_TYPES },
    size: { control: "inline-radio", options: ["sm", "md"] },
  },
  args: { type: "fire", size: "md" },
  render: (args) =>
    html`<prod-type-chip .type=${args.type} .size=${args.size}></prod-type-chip>`,
};
export default meta;

type Story = StoryObj<ChipArgs>;

export const Default: Story = {};

export const Small: Story = {
  args: { size: "sm" },
};

export const AllTypes: Story = {
  render: () => html`
    <div style="display:flex; flex-wrap:wrap; gap:8px; max-width:520px;">
      ${POKEMON_TYPES.map(
        (type) => html`<prod-type-chip .type=${type}></prod-type-chip>`,
      )}
    </div>
  `,
};

export const InNarrowContainer: Story = {
  name: "Narrow container",
  render: () => html`
    <div style="width:80px; border:1px dashed oklch(0.7 0.01 90); padding:6px;">
      <prod-type-chip type="fighting"></prod-type-chip>
    </div>
  `,
};
