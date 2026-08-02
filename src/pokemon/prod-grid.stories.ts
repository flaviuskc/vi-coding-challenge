import type { Meta, StoryObj } from "@storybook/web-components-vite";
import { html } from "lit";
import { sampleGridItems } from "./fixtures";
import "./prod-grid";
import type { GridItem } from "./prod-grid";

interface GridArgs {
  monsters: GridItem[];
  loading: boolean;
  columns: number;
}

const meta: Meta<GridArgs> = {
  title: "Components/prod-grid",
  component: "prod-grid",
  args: {
    monsters: sampleGridItems(8),
    loading: false,
    columns: 4,
  },
  argTypes: {
    // A nested object array isn't meaningfully editable via a generic
    // control — hidden rather than showing a broken/unusable widget.
    monsters: { table: { disable: true } },
    loading: { control: "boolean" },
    columns: { control: { type: "number", min: 1, max: 6, step: 1 } },
  },
  render: (args) => html`
    <div style="width:960px;">
      <prod-grid
        .monsters=${args.monsters}
        ?loading=${args.loading}
        .columns=${args.columns}
      ></prod-grid>
    </div>
  `,
};
export default meta;

type Story = StoryObj<GridArgs>;

export const Loaded: Story = {};

export const Loading: Story = {
  args: { loading: true },
};
