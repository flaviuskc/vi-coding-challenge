import type { Meta, StoryObj } from "@storybook/web-components-vite";
import { html } from "lit";
import { expect, fn, userEvent } from "storybook/test";
import "./prod-pagination";

interface PaginationArgs {
  page: number;
  totalPages: number;
  onPageChange: (event: Event) => void;
}

const meta: Meta<PaginationArgs> = {
  title: "Components/prod-pagination",
  component: "prod-pagination",
  args: {
    page: 1,
    totalPages: 3,
    onPageChange: fn(),
  },
  argTypes: {
    page: { control: { type: "number", min: 1 } },
    totalPages: { control: { type: "number", min: 1 } },
    // A callback, not a value — nothing to "control" via a widget.
    onPageChange: { table: { disable: true } },
  },
  render: (args) => html`
    <prod-pagination
      .page=${args.page}
      .totalPages=${args.totalPages}
      @page-change=${args.onPageChange}
    ></prod-pagination>
  `,
};
export default meta;

type Story = StoryObj<PaginationArgs>;

export const OnePage: Story = {
  name: "1 page",
  args: { totalPages: 1 },
};

export const ThreePages: Story = {
  name: "3 pages",
  args: { page: 2, totalPages: 3 },
};

export const ManyPagesWithEllipsis: Story = {
  name: "40 pages (ellipsis)",
  args: { page: 18, totalPages: 40 },
};

export const ClickingAPageFiresEvent: Story = {
  name: "Clicking a page fires page-change",
  args: { page: 1, totalPages: 5 },
  play: async ({ canvasElement, args }) => {
    const pagination = canvasElement.querySelector("prod-pagination")!;
    const button = [...pagination.shadowRoot!.querySelectorAll("button")].find(
      (b) => b.textContent?.trim() === "3",
    )!;
    await userEvent.click(button);
    await expect(args.onPageChange).toHaveBeenCalledOnce();
  },
};

export const FirstAndLastJumpToTheEnds: Story = {
  name: "First and Last jump straight to the ends",
  args: { page: 18, totalPages: 40 },
  play: async ({ canvasElement, args }) => {
    const pagination = canvasElement.querySelector("prod-pagination")!;
    const buttons = [...pagination.shadowRoot!.querySelectorAll("button")];
    const findByLabel = (label: string) =>
      buttons.find((b) => b.textContent?.trim() === label)!;

    await userEvent.click(findByLabel("Last"));
    await expect(args.onPageChange).toHaveBeenLastCalledWith(
      expect.objectContaining({ detail: { page: 40 } }),
    );

    await userEvent.click(findByLabel("First"));
    await expect(args.onPageChange).toHaveBeenLastCalledWith(
      expect.objectContaining({ detail: { page: 1 } }),
    );

    await expect(args.onPageChange).toHaveBeenCalledTimes(2);
  },
};

export const FirstAndLastDisabledAtTheEnds: Story = {
  name: "First and Last disable at the ends",
  args: { page: 1, totalPages: 5 },
  play: async ({ canvasElement }) => {
    const pagination = canvasElement.querySelector("prod-pagination")!;
    const buttons = [...pagination.shadowRoot!.querySelectorAll("button")];
    const first = buttons.find((b) => b.textContent?.trim() === "First")!;
    const last = buttons.find((b) => b.textContent?.trim() === "Last")!;

    // On page 1 of 5: First (and Previous) start disabled, Last does not.
    await expect(first.disabled).toBe(true);
    await expect(last.disabled).toBe(false);
  },
};
