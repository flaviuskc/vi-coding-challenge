import type { Meta, StoryObj } from "@storybook/web-components-vite";
import { html } from "lit";
import "./prod-catalog";

interface CatalogArgs {
  headline: string;
  limit: number;
  pageSize: number;
  apiBase: string;
  detailPath: string;
}

const meta: Meta<CatalogArgs> = {
  title: "Components/prod-catalog",
  component: "prod-catalog",
  args: {
    headline: "These are our products",
    limit: 151,
    pageSize: 12,
    apiBase: "https://pokeapi.co/api/v2",
    detailPath: "/pokemon/{id}",
  },
  argTypes: {
    headline: { control: "text" },
    limit: {
      control: { type: "number", min: 1, max: 1302, step: 1 },
      description: "How many Pokémon to load, from #1",
    },
    pageSize: { control: { type: "number", min: 1 }, name: "page-size" },
    apiBase: { control: "text", name: "api-base" },
    detailPath: {
      control: "text",
      name: "detail-path",
      description: "Card link template — {id} and {name} are substituted per Pokémon",
    },
  },
  // Every story starts from a clean URL — stories that need query params
  // (Prefiltered) add their own loader after this one to set them back up,
  // so browsing between stories in the same session never leaks state.
  loaders: [
    async () => {
      window.history.replaceState(null, "", window.location.pathname);
      return {};
    },
  ],
  render: (args) => html`
    <prod-catalog
      headline=${args.headline}
      limit=${args.limit}
      page-size=${args.pageSize}
      api-base=${args.apiBase}
      detail-path=${args.detailPath}
    ></prod-catalog>
  `,
};
export default meta;

type Story = StoryObj<CatalogArgs>;

export const Default: Story = {};

export const NoHeadline: Story = {
  name: "No headline",
  args: { headline: "" },
};

export const Prefiltered: Story = {
  name: "Prefiltered (via URL)",
  loaders: [
    async () => {
      const params = new URLSearchParams({ types: "fire,water", q: "char" });
      window.history.replaceState(
        null,
        "",
        `${window.location.pathname}?${params}`,
      );
      return {};
    },
  ],
};

export const SlowApi: Story = {
  name: "Slow API",
  loaders: [
    async () => {
      const realFetch = window.fetch;
      window.fetch = (async (...fetchArgs: Parameters<typeof fetch>) => {
        await new Promise((resolve) => setTimeout(resolve, 3000));
        window.fetch = realFetch;
        return realFetch(...fetchArgs);
      }) as typeof fetch;
      return {};
    },
  ],
};

export const ApiError: Story = {
  name: "API error",
  args: { apiBase: "https://pokeapi.invalid.example/api/v2" },
};
