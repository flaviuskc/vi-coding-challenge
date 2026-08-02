import "../src/index.css";
import type { Preview } from "@storybook/web-components-vite";

const preview: Preview = {
  // Generates a "Docs" page per component: description, a live Canvas of
  // its first story, a Controls table wired to that story's args, and a
  // "Show code" panel with the exact snippet to copy — the per-component
  // landing page + playground. Project-wide, not per-file, so every
  // existing and future *.stories.ts gets one without extra config.
  tags: ["autodocs"],
  parameters: {
    options: {
      storySort: {
        order: ["Introduction", "Components"],
      },
    },

    controls: {
      matchers: {
        color: /(background|color)$/i,
        date: /Date$/i,
      },
    },

    a11y: {
      // 'todo' - show a11y violations in the test UI only
      // 'error' - fail CI on a11y violations
      // 'off' - skip a11y checks entirely
      test: "todo",
    },
  },
};

export default preview;
