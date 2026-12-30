# splitId Interface Design System

## Direction & Feel

- **Direction:** Warmth & Approachability with razor-sharp scannable numbers (*Live Thermal Ledger*).
- **Voice & Language:** Casual Indonesian using `"kamu"`, direct, relaxed, confident, zero startup jargon.
- **Physical Reference:** Clean thermal receipt paper with dashed tear dividers, crisp right-aligned Rupiah figures, and a bright highlighter-lime primary action accent.
- **Mobile-first Ergonomics:** Built from `360px` upward for one-handed WhatsApp link visitors, placing primary actions in a sticky bottom thumb dock (`48px` button height, `44px+` minimum hit targets).

## Tokens & Palette

All color and typography tokens live in `client/src/tokens.css` (shared identically with the landing page):

- **Paper (`--color-paper`):** `oklch(98.8% 0.005 152)` — crisp clean white subtly cooled toward pine.
- **Raised Well (`--color-paper-2`):** `oklch(96.2% 0.010 152)` — soft warm sage-white receipt panels and secondary sections.
- **Hover / Inset (`--color-paper-3`):** `oklch(93.2% 0.015 152)` — interactive hover and skeleton blocks.
- **Primary Ink (`--color-ink`):** `oklch(20% 0.052 156)` — very dark forest pine green (also used as the high-contrast hero summary surface inside `/g/:token`).
- **Secondary Ink (`--color-ink-2`):** `oklch(38% 0.038 156)` — supporting labels, participant breakdowns, and metadata.
- **Muted Ink (`--color-muted`):** `oklch(48% 0.028 155)` — receipt codes and subtle captions.
- **Rule (`--color-rule`):** `oklch(84% 0.018 152)` — dashed tear lines and input outlines.
- **Accent (`--color-accent`):** `oklch(86% 0.195 124)` — bright electric chartreuse-lime, paired strictly with `--color-accent-ink` (`oklch(20% 0.052 156)`).
- **Focus (`--color-focus`):** `oklch(50% 0.175 136)` — high-contrast emerald focus ring (`5.43:1` on paper, `3.18:1` on dark pine).
- **Semantic Statuses:** `--color-success` + `--color-success-bg` for settled/receivable amounts; `--color-error` + `--color-error-bg` for owed amounts and validation alerts.

## Typography & Hierarchy

- **Display & Headline Totals:** `"Bricolage Grotesque"` (`600`, `700`), tight tracking (`-0.02em`), balanced line wraps.
- **Body, Controls & Tabular Figures:** `"Plus Jakarta Sans"` (`400`, `600`, `700`).
- **Numeric Scanning:** Every Rupiah amount, balance badge, and input total uses `font-variant-numeric: tabular-nums` (`.num`) and right-aligned columns so sums compare vertically without visual jitter.
- **Type Scale:** `1.25` modular steps from `16px` body (`--text-xs: 0.8125rem` up to `--text-3xl: 2.441rem`).

## Depth & Spacing

- **Depth Strategy:** Surface-color shifts (`--color-paper` -> `--color-paper-2` -> `--color-paper`) combined with `1px dashed var(--color-rule)` receipt tear dividers and `1px solid` outlines on interactive inputs/rows. No heavy drop shadows, no glassmorphism, no multi-hue gradients.
- **Base Spacing Unit:** `4px` (`--space-2xs: 4px`, `--space-xs: 8px`, `--space-sm: 12px`, `--space-md: 16px`, `--space-lg: 24px`, `--space-xl: 40px`).
- **App Container:** `max-width: 760px` centered with `16px` mobile side gutters so mobile and desktop feel focused and scannable.
- **Radius Scale:** `--radius-card: 6px` consistently across panels, buttons, inputs, and chips.

## Key Component Patterns

- **Thumb Dock (`.thumb-dock`):** Sticky bottom bar (`padding-block: 12px`, safe-area inset aware) hosting the page's primary `48px` CTA (`.btn--primary`) and optional quick summary (`Total dicatat` / secondary action).
- **Primary Button (`.btn--primary`):** `48px` min-height · `0 24px` padding · `6px` radius · `16px/600` · `--color-accent` fill · `--color-accent-ink` text · `1px` `--color-ink` border · `translateY(1px)` press feedback.
- **Group Sub-navigation (`.app-subnav`):** Horizontal scrollable tab row (`Ringkasan`, `Tambah`, `Scan struk`, `Lunas`), `44px` min-height tabs, dark-pine active pill.
- **Ledger Balance & Expense Rows (`.balance-row`, `.expense-row`):** Left-aligned title + participant metadata, right-aligned `tabular-nums` Rupiah figure / semantic status pill, separated by `1px dashed var(--color-rule)`.
- **Four-State Coverage (`AppShell` + `PageStateViews`):** Every app route implements `normal`, `loading` (`.skeleton-receipt` matching receipt structure), `empty` (warm explanation + single primary recovery button), and `error` (`role="alert"` + clear retry action), inspectable via `?state=loading|empty|error` or the footer state switcher.
