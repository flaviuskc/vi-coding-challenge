import { unsafeCSS } from 'lit';

/**
 * Shared design tokens, lifted from the Claude Design mock. Each component
 * declares these as its own `--mon-*` custom properties (via TOKENS_CSS
 * below), so any one of them stays themeable and usable standalone — a host
 * page can override any `--mon-*` property without touching shadow DOM.
 */
export const TOKENS = {
  fontSans: "'Space Grotesk', system-ui, sans-serif",
  fontMono: "'IBM Plex Mono', ui-monospace, monospace",
  bg: 'oklch(0.995 0.003 95)',
  surface: 'oklch(0.985 0.004 95)',
  text: 'oklch(0.23 0.012 70)',
  textMuted: 'oklch(0.45 0.012 70)',
  textFaint: 'oklch(0.55 0.012 70)',
  border: 'oklch(0.88 0.008 90)',
  accent: 'oklch(0.55 0.14 265)',
  accentHover: 'oklch(0.47 0.14 265)',
  radius: '14px',
} as const;

function toKebabCase(key: string): string {
  return key.replace(/[A-Z]/g, (letter) => `-${letter.toLowerCase()}`);
}

/**
 * `--mon-font-sans: ...; --mon-border: ...; ...` for every token above.
 * `unsafeCSS` is safe here: the values are our own hardcoded constants
 * above, never user input — Lit's `css` tag otherwise refuses to splice
 * plain strings into a stylesheet, by design, to prevent CSS injection.
 */
export const TOKENS_CSS = unsafeCSS(
  Object.entries(TOKENS)
    .map(([key, value]) => `--mon-${toKebabCase(key)}: ${value};`)
    .join('\n'),
);
