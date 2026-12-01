---
name: "Pixload"
description: "Ultraviolet Darkroom Studio design system for Pixload's 100-square optical media uploader inside LiquidGlassCard."
colors:
  ultraviolet-primary: "#9D6CFF"
  ultraviolet-hover: "#AE85FF"
  ultraviolet-ink: "#0D0A14"
  electric-lilac: "#D8B4FE"
  emerald-complete: "#22C55E"
  coral-error: "#F43F5E"
  plum-black-ground: "#0D0A14"
  violet-obsidian-shell: "#161124"
  elevated-violet: "#201933"
  darkroom-stage-black: "#0A0710"
  liquid-glass-surface: "rgba(34, 24, 58, 0.56)"
  phosphor-white: "#F4F1FF"
  soft-lavender: "#C8BCE8"
  muted-lavender: "#9C8EC4"
  border-subtle: "rgba(157, 108, 255, 0.24)"
  border-strong: "rgba(196, 174, 255, 0.42)"
typography:
  headline:
    fontFamily: "'Barlow', system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif"
    fontSize: "1.35rem"
    fontWeight: 700
    lineHeight: 1.2
    letterSpacing: "-0.02em"
  title:
    fontFamily: "'Barlow', system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif"
    fontSize: "1.05rem"
    fontWeight: 700
  body:
    fontFamily: "'Barlow', system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif"
    fontSize: "0.92rem"
    fontWeight: 400
    lineHeight: 1.45
  label:
    fontFamily: "'Barlow', system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif"
    fontSize: "0.85rem"
    fontWeight: 600
  mono:
    fontFamily: "'JetBrains Mono', ui-monospace, SFMono-Regular, Menlo, monospace"
    fontSize: "1.38rem"
    fontWeight: 700
    lineHeight: 1
    fontFeature: "tnum"
rounded:
  xs: "5px"
  sm: "6px"
  md: "8px"
  lg: "10px"
  stage: "14px"
  rail: "18px"
  card: "1.25rem"
  pill: "999px"
spacing:
  xs: "0.35rem"
  sm: "0.65rem"
  md: "1.05rem"
  lg: "1.35rem"
  xl: "1.75rem"
  2xl: "2rem"
components:
  button-primary:
    backgroundColor: "{colors.ultraviolet-primary}"
    textColor: "{colors.ultraviolet-ink}"
    typography: "{typography.label}"
    rounded: "{rounded.lg}"
    padding: "0.68rem 1.15rem"
  button-primary-hover:
    backgroundColor: "{colors.ultraviolet-hover}"
  button-secondary:
    backgroundColor: "rgba(22, 17, 36, 0.85)"
    textColor: "{colors.phosphor-white}"
    typography: "{typography.label}"
    rounded: "{rounded.lg}"
    padding: "0.68rem 1.15rem"
  button-secondary-hover:
    backgroundColor: "{colors.elevated-violet}"
  button-danger:
    backgroundColor: "rgba(22, 17, 36, 0.85)"
    textColor: "#FDA4AF"
    typography: "{typography.label}"
    rounded: "{rounded.lg}"
    padding: "0.68rem 1.15rem"
  card-glass:
    backgroundColor: "{colors.liquid-glass-surface}"
    textColor: "{colors.phosphor-white}"
    rounded: "{rounded.card}"
    padding: "1.75rem"
  panel-inspector:
    backgroundColor: "{colors.violet-obsidian-shell}"
    textColor: "{colors.phosphor-white}"
    rounded: "{rounded.rail}"
    padding: "1.35rem 1.5rem"
  stage-frame:
    backgroundColor: "{colors.darkroom-stage-black}"
    rounded: "{rounded.stage}"
  status-pill:
    backgroundColor: "rgba(157, 108, 255, 0.14)"
    textColor: "{colors.phosphor-white}"
    typography: "{typography.label}"
    rounded: "{rounded.pill}"
    padding: "0.3rem 0.7rem"
  segmented-active:
    backgroundColor: "{colors.ultraviolet-primary}"
    textColor: "{colors.ultraviolet-ink}"
    rounded: "{rounded.sm}"
    padding: "0.35rem 0.65rem"
---

# Design System: Pixload

## Overview

**Creative North Star: "The Ultraviolet Darkroom Studio"**

Pixload treats media upload as a calibrated optical darkroom reveal rather than a generic SaaS dropzone. Deep plum-black grounds and recessed stage wells anchor colorful photography and video frames, while a translucent `LiquidGlassCard` refracts subtle ambient ultraviolet glow behind the primary upload stage.

Every visual surface is engineered for high-legibility operational telemetry: tabular monospace coordinates track cell-by-cell progress (`1 square = 1%`) across a crisp 10×10 hollow-to-color matrix, leaving decorative chrome and detached progress bars behind.

**Key Characteristics:**
- Dark-purple optical palette anchored on plum-black grounds, violet-obsidian shells, and high-contrast ultraviolet accents.
- Barlow grotesk UI typography paired with tabular JetBrains Mono readouts (`tabular-nums`) for live coordinates and byte telemetry.
- Translucent `LiquidGlassCard` stage container (`14px` blur, `1.08` brightness) paired with flat, sharp-bordered darkroom inspector panels.
- Strict 1:1 optical mapping where upload progress reveals the asset itself across 100 discrete square cells.

## Colors

A dark, ultraviolet-calibrated palette built to preserve media color fidelity inside recessed black-plum wells while keeping controls and telemetry unmistakable.

### Primary
- **Ultraviolet Primary** (`ultraviolet-primary` / `--accent-uv`): Drives primary upload actions, active segmented toggles, focus-visible rings (`2px solid`), percentage readouts, and the geometric 2×2 brand mark.
- **Ultraviolet Hover** (`ultraviolet-hover` / `--accent-uv-hover`): Brightens primary buttons on pointer hover without shifting hue.
- **Ultraviolet Ink** (`ultraviolet-ink` / `--accent-uv-ink`): Dark ink paired exclusively on solid ultraviolet surfaces (`.btn-primary`, active `.segmented` buttons) for crisp AA/AAA contrast.

### Secondary
- **Electric Lilac** (`electric-lilac` / `--accent-lilac`): Soft secondary accent for media-type pills, the dropzone icon ring, and the hollow cell in the brand mark.
- **Emerald Complete** (`emerald-complete` / `--status-complete`): Reserved strictly for the `100%` completion state on the percentage readout and completion status pill (`#86EFAC` text on `rgba(34, 197, 94, 0.14)` fill).
- **Coral Error** (`coral-error` / `--status-error`): Reserved strictly for upload/decode failures, cancel/danger buttons, and alert banners (`#FDA4AF` and `#FFE4E6` text on `rgba(244, 63, 94, 0.14)` fill).

### Neutral
- **Plum-Black Ground** (`plum-black-ground` / `--bg-ground`): Full-viewport canvas base (`#0D0A14`), layered beneath two subtle radial ultraviolet ambient glows (`rgba(157, 108, 255, 0.22)` and `rgba(124, 58, 237, 0.16)`).
- **Violet-Obsidian Shell** (`violet-obsidian-shell` / `--bg-shell`): Structural shell surfaces for the 64px top header rail and the side inspector rail.
- **Elevated Violet** (`elevated-violet` / `--bg-elevated`): Hover fill for secondary buttons over dark shells.
- **Darkroom Stage Black** (`darkroom-stage-black` / `--bg-stage`): Deepest recessed surface for the `1:1` media preview stage, Sobel hollow-outline canvas backdrop, and `onUpload` hook log well.
- **Liquid Glass Surface** (`liquid-glass-surface`): Translucent frosted fill (`rgba(34, 24, 58, 0.56)`) passed to `LiquidGlassCard`.
- **Phosphor White** (`phosphor-white` / `--text-primary`): High-contrast primary copy, headings, telemetry values, and secondary button text.
- **Soft Lavender** (`soft-lavender` / `--text-secondary`): Supporting labels, metadata, inactive segmented options, and dropzone helper copy.
- **Muted Lavender** (`muted-lavender` / `--text-muted`): Timestamps in the hook log and empty-state placeholder prompts.
- **Border Subtle & Border Strong** (`border-subtle`, `border-strong`): Semi-transparent ultraviolet hairlines (`1px`) separating shells, pills, stage edges, and interactive buttons.

### Named Rules
**The Optical Contrast Rule.** Keep the `1:1` media stage (`--bg-stage`) darker than both the viewport ground and the glass card so user photography and Sobel-traced contours remain isolated from surrounding chrome.
**The Status Purity Rule.** Never use emerald or coral outside `complete` and `error`/destructive-cancel states; ultraviolet carries all neutral active telemetry.

## Typography

**Display & Body Font:** `'Barlow'` (bundled weights `400`, `500`, `600`, `700` via `@fontsource/barlow`, falling back to `system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif`).
**Telemetry & Mono Font:** `'JetBrains Mono'` (bundled weights `400`, `500`, `600`, `700` via `@fontsource/jetbrains-mono`, falling back to `ui-monospace, SFMono-Regular, Menlo, monospace`) with `font-variant-numeric: tabular-nums`.

**Character:** Compact grotesk headings with tight `-0.02em` tracking give the studio tool an architectural precision, while fixed-width tabular numerals prevent jitter during rapid 1% square increments.

### Hierarchy
- **Headline** (`700`, `1.35rem` on desktop / `1.15rem` below `640px`, `1.2` line-height, `-0.02em` tracking): Card filename / stage header (`.uploader-heading`) and top-rail wordmark (`1.25rem`, `700`, `-0.02em`).
- **Title** (`600`–`700`, `1.05rem`–`1.2rem`): Inspector section headings (`1.05rem`, `700`) and empty-dropzone callout (`1.2rem`, `600`).
- **Body** (`400`, `0.92rem`–`0.94rem`, `1.45` line-height): Dropzone instructions (capped at `34ch` max-width) and error banner copy (`0.9rem`).
- **Label** (`600`, `0.75rem`–`0.88rem`): Media pills (`0.75rem`), segmented options (`0.8rem`), top-rail telemetry (`0.85rem`), and inspector row labels (`0.88rem`).
- **Mono Telemetry** (`700` / `600` / `400`, `0.78rem`–`1.38rem`, `tabular-nums`): Live percentage readout (`1.38rem`, `700`, `1` line-height), cell counter (`0.8rem`), rail coordinate readout, and `onUpload` event log (`0.78rem`, `1.4` line-height).

### Named Rules
**The Tabular Telemetry Rule.** Every changing numeric readout (percentages, `X/100` cell counts, row/column coordinates, pixel dimensions, file sizes, timestamps) must use `.mono-tabular` so numbers never shift horizontally mid-upload.

## Layout

The workspace uses a full-viewport (`min-height: 100vh`) flex column combining a compact `64px` (`min-height`) top header rail with a centered `1300px` max-width two-column workspace (`padding: 1.5rem 2rem`, `gap: 2rem`, vertically centered).

- **Desktop Grid (`> 980px`):** `grid-template-columns: minmax(0, 1.3fr) minmax(300px, 0.9fr)` — pairs the primary `LiquidGlassCard` uploader stage on the left with the darkroom inspector rail on the right. *(Note: the surface brief originally sketched `1.35fr` / `0.85fr`; the shipped CSS stabilized on `1.3fr` / `0.9fr` with a `300px` inspector floor.)*
- **Tablet & Narrow Collapse (`<= 980px`):** Collapses `.workspace-main` to a single `1fr` column (`padding: 1.25rem`, `gap: 1.25rem`, top-aligned).
- **Mobile Rail (`<= 640px`):** Stacks `.top-rail` vertically (`padding: 0.75rem 1rem`), hides the desktop status pill in favor of an inline header pill, and shrinks `.uploader-heading` to `1.15rem`.
- **Mobile Controls (`<= 540px`):** Stacks `.sample-actions` into a single column and expands `.controls-group` buttons to equal-width full-row controls.
- **Stage Geometry:** `.stage-frame` locks to `aspect-ratio: 1 / 1` with `max-width: 480px` centered horizontally inside the card.

### Named Rules
**The Single-Viewport Calibration Rule.** Keep the primary `1:1` stage (`max-width: 480px`) and its primary action bar compact enough to sit cleanly beside the inspector rail on standard desktop viewports without vertical scrolling.

## Elevation & Depth

Pixload uses a hybrid depth model: flat, hairline-bordered studio shells (`--bg-shell`) sit over a darkroom ground (`--bg-ground`), while only the primary uploader surface floats above the ambient ultraviolet field inside `LiquidGlassCard`.

### Shadow Vocabulary
- **Card Outer Drop Shadow** (`filter: drop-shadow(0 24px 60px rgba(4, 2, 10, 0.62))`): Applied to `.uploader-card-wrap` to separate the translucent glass card from the radial background glow.
- **Liquid Glass Surface Shadow** (`box-shadow: 0 28px 60px rgba(4, 2, 10, 0.55), inset 0 1px 0 rgba(196, 174, 255, 0.25)`): Combines a deep plum-black ambient shadow with a `1px` top specular rim highlight.
- **Drag-Over Focus Ring** (`box-shadow: 0 0 0 3px rgba(157, 108, 255, 0.35)`): Signals an active file drop target on `.stage-frame[data-dragging='true']`.
- **Grid Cell Inset Strokes:** Hollow cells carry `inset 0 0 0 1px rgba(157, 108, 255, 0.22)`; filled cells drop the violet stroke (`box-shadow: none`) or show subtle dark seams (`inset 0 0 0 1px rgba(13, 10, 20, 0.24)`); the active filling cell highlights with `inset 0 0 0 2px #E9D5FF`.

### Named Rules
**The One-Glass Hero Rule.** Reserve `LiquidGlassCard` (`blur(14px)`, `brightness(1.08)`) exclusively for the primary upload stage container; never layer a second glass card inside the inspector rail or header.

## Shapes

Pixload pairs disciplined architectural rounding (`5px`–`18px` across nested containers) with strict `1:1` square geometry inside the optical matrix:

- **Concentric Radius Ladder:** Outer `LiquidGlassCard` (`1.25rem` / `20px`) > Inspector Rail (`18px`) > Stage Frame & Dropzone Icon Ring (`14px`) > Buttons, Error Banner, Hook Log (`10px`) > Progress Counter & Segmented Track (`8px`) > Brand Mark & Segmented Button (`6px`) > Media Pill (`5px`) > Status Pill (`999px`).
- **Square Grid Discipline:** Every cell in `.squares-grid` is an unrounded `1:1` square (`grid-template-columns: repeat(10, 1fr); grid-template-rows: repeat(10, 1fr)`), echoing the `2×2` square grid inside `.brand-mark`.
- **Motion Timing:** State transitions use `--ease-out-expo` (`cubic-bezier(0.16, 1, 0.3, 1)`): `180ms` on `.stage-frame` border/shadow and `@keyframes squareSnap` (`opacity: 0.25 -> 1`, `scale(0.84) -> 1`), `140ms–150ms` on `.square-cell` and `.btn` hover states, and `120ms` for active button press (`translateY(1px)`). All transitions and animations disable cleanly under `prefers-reduced-motion: reduce`.

### Named Rules
**The Unrounded Cell Rule.** Individual matrix cells inside `.squares-grid` never take a `border-radius`; crisp right angles ensure adjacent revealed tiles stitch back into a seamless photograph or video frame.

## Components

### Buttons
Tactile, crisp-bordered studio controls with `10px` radius, `0.68rem 1.15rem` padding, and `1px` downward press feedback (`translateY(1px)`). Disabled buttons drop to `0.45` opacity.
- **Shape:** Gently rounded rectangle (`10px` radius), `0.94rem` weight `600` Barlow, `0.5rem` icon-to-label gap.
- **Primary (`.btn-primary`):** Solid ultraviolet fill (`#9D6CFF`), dark plum ink (`#0D0A14`), matching border; hovers to `#AE85FF`.
- **Secondary (`.btn`):** Semi-opaque obsidian fill (`rgba(22, 17, 36, 0.85)`), phosphor white text (`#F4F1FF`), strong border (`rgba(196, 174, 255, 0.42)`); hovers to `#201933` with `#9D6CFF` border.
- **Danger / Cancel (`.btn-danger`):** Secondary fill with coral border (`rgba(244, 63, 94, 0.45)`) and soft coral text (`#FDA4AF`); hovers to `rgba(244, 63, 94, 0.16)` with `#F43F5E` border.

### Chips & Pills
- **Status Pill (`.status-pill`):** Full pill (`999px` radius), `0.3rem 0.7rem` padding, `0.85rem` weight `600`, neutral ultraviolet tint at rest; shifts to emerald tint (`#86EFAC` text) on `data-state='complete'` and coral tint (`#FDA4AF` text) on `data-state='error'`.
- **Media Pill (`.media-pill`):** Compact tag (`5px` radius), `0.16rem 0.5rem` padding, `0.75rem` weight `600`, Electric Lilac (`#D8B4FE`) text on `rgba(157, 108, 255, 0.16)` fill.
- **Segmented Control (`.segmented`):** Grounded `#0D0A14` pill track (`8px` radius, `2px` padding, subtle border) holding `6px`-radius option buttons (`0.35rem 0.65rem` padding, `0.8rem` weight `600`); `aria-pressed='true'` activates solid `#9D6CFF` fill with `#0D0A14` ink.

### Cards & Containers
- **Primary Stage Card (`LiquidGlassCard`):** `1.25rem` (`20px`) corner radius, `1.75rem` internal padding, `rgba(34, 24, 58, 0.56)` translucent fill, `blur(14px)`, `brightness(1.08)`, ambient drop shadow + top specular inset highlight.
- **Inspector Rail (`.inspector-rail`):** `18px` radius, `#161124` flat background, `1px` subtle ultraviolet border, `1.35rem 1.5rem` padding, `1.2rem` vertical section rhythm.
- **Progress Counter (`.progress-counter`):** `8px` radius, `rgba(10, 7, 16, 0.76)` background, `1px` subtle border, `0.35rem 0.7rem` padding pairing `1.38rem` percentage with `0.8rem` `X/100` count.
- **Hook Stream Log (`.hook-log`):** `10px` radius, `#0A0710` background, `1px` subtle border, `0.75rem` padding, `180px` max height with custom `8px` pill scrollbar.

### Signature Component: 10×10 Hollow Square Grid Stage (`.stage-frame` + `.squares-grid`)
- **Stage Well (`.stage-frame`):** `1:1` square (`max-width: 480px`, `14px` radius, `#0A0710` ground, `1px` strong border). Empty state renders a subtle `10% × 10%` ultraviolet grid backdrop (`rgba(157, 108, 255, 0.06)`).
- **Hollow & Reveal Layers:** Before upload, displays the crisp `640×640` media preview. Upon upload, swaps to the Sobel edge-traced hollow contour layer underneath a 10×10 CSS Grid (`.squares-grid`, `z-index: 2`).
- **1:1 Cell Reveal:** Each `.square-cell` represents exactly `1%` progress (`index < Math.floor(progress)`), revealing its `1000% × 1000%` aligned slice via `squareSnap` (`180ms` expo ease) horizontally left-to-right, row-by-row, while the leading frontier cell (`index === clamped`) carries a `2px` `#E9D5FF` inset cursor.

## Do's and Don'ts

### Do:
- **Do** map every `1%` of upload progress to exactly one square cell in the `10×10` grid, revealing cells strictly left-to-right, row-by-row.
- **Do** apply `.mono-tabular` (`JetBrains Mono` + `tabular-nums`) to every live counter, coordinate, dimension, byte size, and timestamp.
- **Do** keep `LiquidGlassCard` exclusively on the primary upload stage while keeping the header rail and inspector rail flat `#161124` shells.
- **Do** respect `prefers-reduced-motion: reduce` by disabling `.square-cell`, `.btn`, and `.stage-frame` animations and transitions.

### Don't:
- **Don't** add a detached linear progress bar or spinner ring—the `10×10` hollow-to-color grid is the progress indicator.
- **Don't** round the corners of individual `.square-cell` tiles inside `.squares-grid`.
- **Don't** introduce light-mode surfaces or non-ultraviolet decorative accents; emerald (`#22C55E`) and coral (`#F43F5E`) are strictly for `complete` and `error`/cancel states.
- **Don't** hardcode inline one-off button sizes or divider overrides when adding new controls—use the documented `.btn` and `.telemetry-row` tokens.
