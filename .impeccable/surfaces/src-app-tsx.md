---
version: 1
slug: "src-app-tsx"
primary_target: "src/App.tsx"
related_targets: []
---

# Pixload Workspace

- **Scope & Visitor Mode:** Primary interactive workspace (`src/App.tsx`, `operate` mode).
- **Audience & Job:** Developers and end-users testing or operating a tactile media uploader that visualizes upload progress as 100 discrete 1×1 square units horizontally filling a hollow representation of the uploaded photo or video's first frame.
- **Signature Interaction:** Hitting Upload transforms the selected image or extracted video frame into a hollow edge/luminance frame, then snaps 100 square tiles (10×10 grid, 1 square = 1%) from hollow to full-color media horizontally left-to-right, row-by-row inside `LiquidGlassCard`.

## Direction contract

THESIS: Rejects the generic SaaS dashed-box + detached progress bar; makes upload progress literally assemble the uploaded asset itself, 1% per 1×1 square across a 10×10 horizontal fill inside `LiquidGlassCard`.

OWN-WORLD: Ultraviolet Darkroom Studio — deep plum-black ground (`#0D0A14`), violet-obsidian inspector shell (`#161124`), ultraviolet primary accent (`#9D6CFF`), soft lavender secondary text (`#C8BCE8`), emerald completion (`#22C55E`), coral error (`#F43F5E`), Barlow grotesk UI type paired with JetBrains Mono tabular telemetry (`00%`–`100%`, `[X, Y]`).

STORY: Visitor selects or drops an image or video (or loads a synthetic sample), sees the clean preview inside the `LiquidGlassCard`, hits Upload, watches the asset turn hollow and fill horizontally cell-by-cell (`01/100` to `100/100`), and inspects live `onUpload` hook telemetry.

FIRST VIEWPORT: 64px `#161124` header rail with Pixload identity and live cell/state telemetry; below, a two-column desktop workspace (`1.35fr` primary `LiquidGlassCard` upload stage with the 10×10 hollow-to-color square grid and Choose/Upload/Reset controls, `0.85fr` darkroom inspector rail with sample photo/video triggers, upload speed/mode selector, and live `onUpload(file, progress)` log).

FORM: Ultraviolet Darkroom Studio, candidate 1 (safer-steered grounded dark-purple direction), seed:a6fecb0ef8e37635.

FINISH: unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance
