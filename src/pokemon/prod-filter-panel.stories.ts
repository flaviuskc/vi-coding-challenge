import type { Meta, StoryObj } from "@storybook/web-components-vite";
import { html } from "lit";
import { expect, fn, userEvent } from "storybook/test";
import { sampleGridItems } from "./fixtures";
import "./prod-filter-panel";
import { POKEMON_TYPES, type PokemonType, type TypeFacet } from "./types";

interface FilterPanelArgs {
  types: TypeFacet[];
  selected: PokemonType[];
  query: string;
  onFilterChange: (event: Event) => void;
  onQueryChange: (event: Event) => void;
  onClear: (event: Event) => void;
}

function sampleFacets(): TypeFacet[] {
  const items = sampleGridItems();
  return POKEMON_TYPES.map((type) => ({
    type,
    count: items.filter((m) => m.types.includes(type)).length,
  }));
}

const meta: Meta<FilterPanelArgs> = {
  title: "Components/prod-filter-panel",
  component: "prod-filter-panel",
  args: {
    types: sampleFacets(),
    selected: [],
    query: "",
    onFilterChange: fn(),
    onQueryChange: fn(),
    onClear: fn(),
  },
  argTypes: {
    // Facet objects (type + count) aren't meaningfully editable as a
    // generic control — hidden rather than showing an unusable widget.
    types: { table: { disable: true } },
    selected: { control: "multi-select", options: POKEMON_TYPES },
    query: { control: "text" },
    onFilterChange: { table: { disable: true } },
    onQueryChange: { table: { disable: true } },
    onClear: { table: { disable: true } },
  },
  render: (args) => html`
    <div style="width:260px;">
      <prod-filter-panel
        .types=${args.types}
        .selected=${args.selected}
        .query=${args.query}
        @filter-change=${args.onFilterChange}
        @query-change=${args.onQueryChange}
        @clear=${args.onClear}
      ></prod-filter-panel>
    </div>
  `,
};
export default meta;

type Story = StoryObj<FilterPanelArgs>;

/** Every narrow/drawer story shares this — the panel needs a container-type
 * ancestor for its own @container query to have anything to read. */
function narrowRender(args: FilterPanelArgs) {
  return html`
    <div style="container-type: inline-size; width:390px;">
      <prod-filter-panel
        .types=${args.types}
        .selected=${args.selected}
        .query=${args.query}
        @filter-change=${args.onFilterChange}
        @query-change=${args.onQueryChange}
        @clear=${args.onClear}
      ></prod-filter-panel>
    </div>
  `;
}

export const Empty: Story = {};

export const SomeSelected: Story = {
  name: "Some selected",
  args: { selected: ["fire", "water"] },
};

export const AllSelected: Story = {
  name: "All selected",
  args: { selected: [...POKEMON_TYPES] },
};

export const MobileToolbar: Story = {
  name: "Mobile toolbar (closed)",
  args: { selected: ["electric", "flying"] },
  render: narrowRender,
};

export const DrawerOpen: Story = {
  name: "Mobile drawer (open)",
  args: { selected: ["electric", "flying"] },
  render: narrowRender,
  play: async ({ canvasElement }) => {
    const panel = canvasElement.querySelector("prod-filter-panel")!;
    const toggle = panel.shadowRoot!.querySelector(
      ".filters-toggle",
    ) as HTMLButtonElement;
    await userEvent.click(toggle);
    await expect(toggle.getAttribute("aria-expanded")).toBe("true");
  },
};

export const ManyFiltersSelected: Story = {
  name: "Many filters selected — toolbar never wraps",
  args: { selected: [...POKEMON_TYPES] },
  render: narrowRender,
  play: async ({ canvasElement }) => {
    const panel = canvasElement.querySelector("prod-filter-panel")!;
    const input = panel.shadowRoot!.querySelector('input[type="search"]')!;
    const toggle = panel.shadowRoot!.querySelector(".filters-toggle")!;
    // Same row means the same top offset — a wrap would push the button down.
    const inputTop = input.getBoundingClientRect().top;
    const toggleTop = toggle.getBoundingClientRect().top;
    await expect(Math.abs(inputTop - toggleTop)).toBeLessThan(2);
  },
};

export const FocusTrapWrapsFromLastToFirst: Story = {
  name: "Tab wraps from the last focusable element back to the first",
  args: { selected: ["fire"] },
  render: narrowRender,
  play: async ({ canvasElement }) => {
    const panel = canvasElement.querySelector("prod-filter-panel")!;
    const toggle = panel.shadowRoot!.querySelector(
      ".filters-toggle",
    ) as HTMLButtonElement;
    await userEvent.click(toggle);

    const drawer = panel.shadowRoot!.querySelector(".menu-body")!;
    const focusable = drawer.querySelectorAll<HTMLElement>("button, input");
    const first = focusable[0];
    const last = focusable[focusable.length - 1];

    last.focus();
    await expect(panel.shadowRoot!.activeElement).toBe(last);

    // Dispatched directly on the focused element, matching the real Tab
    // key: bubbles + composed so it reaches the document-level listener
    // that implements the trap.
    last.dispatchEvent(
      new KeyboardEvent("keydown", {
        key: "Tab",
        bubbles: true,
        composed: true,
      }),
    );
    await expect(panel.shadowRoot!.activeElement).toBe(first);
  },
};

export const TogglingATypeFiresEvent: Story = {
  name: "Toggling a type fires filter-change",
  play: async ({ canvasElement, args }) => {
    const panel = canvasElement.querySelector("prod-filter-panel")!;
    const checkbox = panel.shadowRoot!.querySelector(
      'input[type="checkbox"]',
    ) as HTMLInputElement;
    await userEvent.click(checkbox);
    await expect(args.onFilterChange).toHaveBeenCalledOnce();
  },
};

export const ClearAllFiresClearEvent: Story = {
  name: "Clear all fires clear",
  args: { selected: ["fire"], query: "char" },
  play: async ({ canvasElement, args }) => {
    const panel = canvasElement.querySelector("prod-filter-panel")!;
    const clearButton = panel.shadowRoot!.querySelector(
      ".clear-all",
    ) as HTMLButtonElement;
    await userEvent.click(clearButton);
    await expect(args.onClear).toHaveBeenCalledOnce();
  },
};
