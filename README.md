# Sound Pads

An interactive soundboard web app — an expandable grid of colourful pads that play sound effects. Comes with 8 default meme sounds; add your own custom pads with custom colours, keybinds, and audio files (MP3, WAV, OGG, FLAC, AAC, M4A, WebM). Built with React 19, TypeScript and Vite.

**English** | [简体中文](./README.zh.md)

[![Demo](./media/demo-video.gif)](./media/demo-video.mp4)

## ▶️ Live Demo

<a href="https://gotham-citizen.github.io/Sound-Pads/">
  <img src="./media/demo.png" alt="Sound Pads Screenshot" width="600">
</a>

Click the image above or [here](https://gotham-citizen.github.io/Sound-Pads/) to try it!

## Features

- **Interactive pads** in a responsive CSS Grid layout (8/4/3/2 columns), each with a unique colour and sound
- **Click to toggle** — click a pad to play/stop its sound
- **Keyboard shortcuts** — press assigned keys to toggle pads (when not focused on an input); letter case does not matter
- **Visual feedback** — pads glow at full opacity when active, dim when off
- **Global volume slider** — adjust playback volume (0–100%, default 50%)
- **Volume keyboard controls** — Arrow keys increment/decrement volume by 5%
- **Custom pads** — add your own pads via the AddPad form: set a name, a short description, colour, keybinding, and upload an audio file (max 3 MB). The duplicate-key check ignores letter case, the same way shortcuts do
- **Persistent storage** — custom pads are saved to localStorage automatically
- **Delete custom pads** — hover (or tap on touch devices) a custom pad to reveal its delete button
- **Drag reorder** — drag custom pads to reorder them (works on mobile via Pointer Events)
- **Keyboard reorder** — focus a custom pad and press Ctrl + Arrow Left/Right; screen readers announce the new position
- **Accessible controls** — pads are toggle buttons, each pad has a text description that screen readers read after the pad name, form labels are tied to inputs, warnings are announced, a “Skip to pads” link comes first in the tab order, keyboard reorder announces the new position, the Add Pad button has a 44px touch target, the colour input keeps its focus ring while its warning shows, and the delete × has a 28px hit area close to the symbol (above the 24px WCAG 2.5.8 minimum) with its focus ring drawn around the ×
- **Lazy audio loading** — sound files load on first play, not at page load
- **Content Security Policy** — the production build adds a CSP meta tag; the dev server does not, so HMR still works. A meta tag cannot set `frame-ancestors`, so clickjacking protection must come from the host
- **Input validation** — saved custom pads are checked on load. Unknown fields, invalid colours, over-long values, and sounds that are not a base64 data URL for an allowed audio format are skipped

## Resource Usage & Browser Compatibility

| Metric | Value |
|---|---|
| localStorage (no custom pads) | 0 KB |
| RAM (no custom pads) | ~0.156 GB |
| Browser localStorage limit | ~5 MB |
| Max audio file size per pad | 3 MB (enforced) |
| Max custom pads storage | ~5 MB (limited by browser) |
| localStorage requirement | Required for adding custom pads |

Default pads are loaded from source code, not localStorage, so zero storage is consumed until you add a custom pad. Since localStorage is capped at ~5 MB across all major browsers, the total space available for custom pad audio data is approximately 5 MB.

> **Note:** Adding custom pads **requires localStorage**. If localStorage is disabled, full, or unavailable (e.g., private browsing with strict restrictions), the Add Pad form will silently fail and your custom pads will not be saved. The app will display a warning when storage is full.

### Tested Browsers

| Browser | Version |
|---|---|
| Google Chrome | 150.0.7871.129 |
| Brave | 1.92.141 |
| Firefox | 152.0.6 |

## Tech Stack

| Technology | Version |
|---|---|
| React | 19.2.7 |
| Vite | 8.1.1 |
| TypeScript | 6.0.3 |
| CSS Grid + Flexbox | — |
| HTML5 Audio | — |
| Vitest | 5.1.2 |
| React Testing Library | 16.3.3 |
| axe-core | 4.14.1 |
| Playwright | 1.66.1 |

## Project Structure

```
Sound Pads/
├── components/
│   ├── Pad.tsx              # Individual sound pad component
│   └── AddPad.tsx           # Custom pad form (name, colour, key, audio upload)
├── src/
│   ├── App.tsx              # Main app component (state, keyboard handling)
│   ├── Index.tsx            # React entry point (mounts to #root)
│   ├── padStyles.ts         # Runtime stylesheet for pad colours and drag offset
│   ├── pads.ts              # Pad configuration (colours, sounds, keys)
│   ├── types.ts             # Shared pad types (Pad, CustomPad, NewPadInput)
│   └── test/                # Vitest tests and test setup
├── styles/
│   └── Index.css            # Global styles (dark theme, grid layout, CSS tokens)
├── spacing-layout/
│   └── tokens.json          # Spacing, grid, breakpoint, z-index and typography tokens
├── public/
│   └── sounds/              # 8 MP3 sound effect files
│       ├── amaterasu.mp3
│       ├── dexter-meme.mp3
│       ├── fahhhhhhhhhhhhhh.mp3
│       ├── jojos-bizarre-adventure-ay-ay-ay-ay-_-sound-effect.mp3
│       ├── loading-lost-connection-green-screen-with-sound-effect-2_K8HORkT.mp3
│       ├── oh-no_7.mp3
│       ├── okachan.mp3
│       └── spiderman-meme-song.mp3
├── media/
│   ├── demo-video.mp4
│   ├── demo-video.gif
│   └── demo.png
├── e2e/
│   ├── drag.spec.ts         # Playwright drag reorder test
│   └── skip-link.spec.ts    # Playwright skip link focus test
├── .github/
│   └── workflows/
│       └── deploy.yml       # GitHub Pages workflow (typecheck, lint, tests, build)
├── index.html               # HTML shell
├── tsconfig.json            # TypeScript compiler options
├── vite.config.ts           # Vite configuration (also injects the CSP meta on build)
├── playwright.config.ts     # Playwright configuration
├── eslint.config.js         # ESLint flat config
└── package.json             # Project metadata & scripts
```

## Design Tokens & Layout

Token names in [`spacing-layout/tokens.json`](./spacing-layout/tokens.json) match the CSS variables in `styles/Index.css`.
Use these names in new components. Do not use raw pixel values.

| File | Purpose |
| --- | --- |
| `spacing-layout/tokens.json` | Source of truth for spacing, grid, breakpoint, z-index and typography names and values |
| `styles/Index.css` | CSS variables in `:root` that match `tokens.json` |

When you change a token, change `tokens.json` and `:root` in `styles/Index.css` together.
New components must use the token names from `tokens.json` as CSS variables, for example `var(--space-4)` or `var(--z-sticky)`.

### Typography

The type scale is a 1.25 major-third scale with a 16px body base.
Use `var(--text-h1)`, `var(--leading-tight)` and the other CSS variables from the `typography` block in `tokens.json`.

| Token | CSS variable | Value | Use |
| --- | --- | --- | --- |
| `font-sans` | `--font-sans` | `system-ui, -apple-system, "Segoe UI", "Helvetica Neue", Arial, sans-serif` | All text |
| `font-mono` | `--font-mono` | `ui-monospace, "Cascadia Mono", Consolas, monospace` | Reserved for code |
| `text-h1` | `--text-h1` | 25px | Page title (16 × 1.25²) |
| `text-h2` | `--text-h2` | 20px | Section title (16 × 1.25¹) |
| `text-pad` | `--text-pad` | 20px | Pad face label |
| `text-body` | `--text-body` | 16px | Body copy |
| `text-small` | `--text-small` | 13px | Labels, inputs, warnings (16 ÷ 1.25¹) |
| `text-overline` | `--text-overline` | 11px | Minimum text size (16 ÷ 1.25² = 10.24px, rounded up) |
| `text-icon` | `--text-icon` | 32px | Delete × glyph |
| `leading-tight` | `--leading-tight` | 32px | h1 |
| `leading-snug` | `--leading-snug` | 28px | h2, pad button |
| `leading-normal` | `--leading-normal` | 24px | Body |
| `leading-small` | `--leading-small` | 20px | Small text |
| `leading-overline` | `--leading-overline` | 16px | Pad label |
| `weight-regular` | `--weight-regular` | 400 | Body copy |
| `weight-medium` | `--weight-medium` | 500 | Form labels, add button |
| `weight-semibold` | `--weight-semibold` | 600 | Headings, pad label |
| `tracking-normal` | `--tracking-normal` | 0 | Body text |
| `tracking-tight` | `--tracking-tight` | -0.01em | Headings |
| `tracking-wide` | `--tracking-wide` | 0.05em | All-caps text only |

### Spacing

The scale uses an 8pt system. `space-1` (4px) is the only half-step.
It is for small offsets such as icon spacing.

| Token | Value | Use |
| --- | --- | --- |
| `space-0` | 0px | Reset |
| `space-1` | 4px | Icon spacing, small offsets |
| `space-2` | 8px | Compact related elements |
| `space-3` | 12px | Tight gaps, inline elements |
| `space-4` | 16px | Base padding, mobile gap and margin |
| `space-5` | 20px | Comfortable spacing |
| `space-6` | 24px | Desktop gap between components |
| `space-8` | 32px | Group separation, tablet side margin |
| `space-10` | 40px | Section padding |
| `space-12` | 48px | Desktop side margin |
| `space-16` | 64px | Large section padding |
| `space-20` | 80px | Page block separation |
| `space-24` | 96px | Hero sections |

In CSS, write `var(--space-4)`, not `16px`.

Breakpoint tokens are listed in `:root` for reference only. CSS media queries cannot read custom properties, so write the same pixel value in the query, for example `@media (min-width: 768px)` for `md`. Do not use other values without adding them to `tokens.json` first.

### Grid

The pad grid fills the container and stays square. Each pad cell uses `aspect-ratio: 1`.

| Width | Columns | Gap | Side margin |
| --- | --- | --- | --- |
| `< 640px` (base) | 2 | 16px | 16px |
| `>= 640px` (`sm`) | 3 | 16px | 32px |
| `>= 768px` (`md`) | 4 | 24px | 32px |
| `>= 1024px` (`lg`) | 8 | 24px | 48px |

Grid rules:
- Use `repeat(n, minmax(0, 1fr))` so cells shrink with the container.
- The container has `max-width: 1200px` and is centered with `margin-inline: auto`.
- Keep one gutter size on a page at the same width.

### Baseline and line-height

The baseline grid is 4px. Every `line-height` must divide by 4.

| Text | Font size | Line-height |
| --- | --- | --- |
| Body, volume label | 16px | 24px |
| App title | 25px | 32px |
| Form heading | 20px | 28px |
| Form label | 13px | 20px |
| Form input | 13px | 20px |
| Warning | 13px | 20px |
| Pad label | 13px | 16px |
| Pad button | 20px | 28px |
| Add toggle | 20px | 24px |

### Responsive patterns

- Mobile-first: base CSS targets the smallest width. Add larger widths with `@media (min-width: ...)`.
- Use only the breakpoint values in `tokens.json`: 640, 768, 1024, 1280, 1536px.
- The pad grid follows the mostly fluid pattern: 2 columns on mobile, up to 8 on desktop.
- The add-pad form spans the full grid row (`grid-column: 1 / -1`) and has `width: 100%; max-width: 340px`.

### Internal ≤ external

Space inside a component (padding) must be less than or equal to space between components (gap).
Example: the add-pad form has 16px padding. The grid gap is 16px on mobile and 24px on desktop.
This rule stays true at every width.

### Radius

Corner radius uses its own tokens. Do not use spacing tokens for corners.

| Token | Value | Use |
| --- | --- | --- |
| `radius-xs` | 2px | Off-pad overlay |
| `radius-sm` | 4px | Text inputs, delete button |
| `radius-md` | 5px | Buttons |
| `radius-lg` | 8px | Add-pad form |
| `radius-full` | 50% | Round add toggle |

### Z-index

| Token | Value | Use |
| --- | --- | --- |
| `z-base` | 0 | Normal content |
| `z-dropdown` | 100 | Delete button, popovers |
| `z-sticky` | 200 | Pad while dragging, sticky headers |
| `z-overlay` | 300 | Backdrops |
| `z-modal` | 400 | Dialogs |
| `z-toast` | 500 | Notifications |
| `z-tooltip` | 600 | Tooltips |

Pad local layers use the same scale:
- The pad label uses `z-base` (0).
- `.pad-btn` sets `isolation: isolate`, and the dark overlay on an inactive pad uses `z-index: -1`. This keeps the overlay above the pad colour but below the label. It is a local layer inside the button, not a page layer.
- The delete button uses `z-dropdown` (100), so it stays above the pad label.

Do not invent new z-index values. If a new page layer is needed, add it to `tokens.json` and to `:root` in `styles/Index.css` together.

## Getting Started

### Prerequisites

- Node.js 20.19+ or 22.12+ (the minimum for Vite 8)
- npm

### Installation

```bash
npm install
```

### Development

```bash
npm run dev
```

Opens at `http://localhost:5173` by default.

### Build & Preview

```bash
npm run build
npm run preview
```

### Type Check

```bash
npm run typecheck
```

`npm run build` runs the type check before bundling.

### Lint

```bash
npm run lint
```

### Tests

```bash
npm test          # unit, component and axe accessibility tests (Vitest + React Testing Library)
npm run test:e2e  # browser drag test (Playwright)
```

`npm run test:e2e` uses Playwright's Chromium. Run `npx playwright install chromium` once before the first e2e run. The test builds the app and serves the production preview on port 4317. It never reuses a server that is already running, so it always tests the current build. The CI workflow in `.github/workflows/deploy.yml` runs `typecheck`, `lint`, `npm test`, `npx playwright install --with-deps chromium`, `npm run test:e2e` and `build` before deploy.

## Usage

| Action | Method |
|---|---|
| Toggle pad on/off | Click a pad button |
| Toggle pad via keyboard | Press the pad's assigned key |
| Adjust volume | Drag the slider |
| Increase volume | Arrow Right / Arrow Up |
| Decrease volume | Arrow Left / Arrow Down |
| Open AddPad form | Click the **+** / **−** button |
| Add a custom pad | Fill in the form fields and click **Add Pad** |
| Delete a custom pad | Hover (or tap on mobile) the pad and click **×** (the hit area is 28px around the ×) |
| Reorder custom pads | Drag a custom pad to a new position (touch supported) |
| Reorder a custom pad (keyboard) | Focus the pad, press Ctrl + Arrow Left/Right |
| Skip to the pads | Press Tab first and follow the **Skip to pads** link |

## Sound descriptions

Every sound pad has a short text description, so each sound clip has a text alternative. Screen readers read the description after the pad name (through `aria-describedby`) when the pad gets focus. This covers WCAG 2.2 success criterion 1.2.1 (Audio-only, Level A) for the sound clips.

- Default pads: set the `description` field in `src/pads.ts`.
- Custom pads: fill the **Description** field in the Add Pad form. It is required and limited to 200 characters.
- Saved custom pads without a description still load. They simply have no description.

## Configuration

Edit `src/pads.ts` to change default pads. Each pad object has these properties:

| Property | Type | Description |
|---|---|---|
| `id` | `number` | Unique identifier |
| `color` | `string` | Hex colour code |
| `on` | `boolean` | Initial state |
| `sound` | `string` | Path to MP3 file in `/public/sounds/` |
| `description` | `string` | Short text description of the sound, read by screen readers |
| `key` | `string` | Keyboard key for triggering |

Custom pads added via the AddPad form are stored in `localStorage` under the key `sound-pads-custom` and persist across sessions. Each custom pad includes:

| Property | Type | Description |
|---|---|---|
| `id` | `number` | Unique identifier (timestamp plus a random fraction) |
| `color` | `string` | Hex colour code |
| `label` | `string` | Display name shown on the pad |
| `description` | `string` | Short text description of the sound, read by screen readers (optional for older pads, max 200 characters) |
| `key` | `string` | Keyboard key for triggering (optional) |
| `sound` | `string` | Base64-encoded data URL of the uploaded audio file |
| `on` | `boolean` | Initial state (always `false`) |
| `isCustom` | `boolean` | Always `true` |

The app loads up to 8 default pads plus any saved custom pads. On load, each saved pad is checked. A pad is skipped if it has extra fields, an invalid colour, an over-long label or sound, or a sound that is not a base64 data URL for an allowed format. The grid wraps to additional rows as needed. The AddPad form accepts common audio formats: **MP3, WAV, OGG, FLAC, AAC, M4A, WebM** (max 3 MB). A 3 MB file becomes about 4.2 million characters as a data URL. Chrome's localStorage holds about 5.24 million characters, so every accepted file fits. Older versions accepted 4 MB files, and the load check still accepts them, so old pads still load. Sound files load on first play (`preload="none"`).

