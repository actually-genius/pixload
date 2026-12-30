# Pixload

A React + TypeScript media uploader built inside [`react-liquid-glass-card`](https://github.com/kevinschmidt777/react-liquid-glass-card) where upload progress literally assembles the uploaded asset across **100 discrete `1×1` squares** (`1` square = `1%`), filling horizontally left-to-right, row-by-row.

## Preview

| 1. Empty Stage | 2. Hollow Edge Contour (`0%`) |
| :---: | :---: |
| ![Empty Stage](docs/01-empty-stage.png) | ![Hollow Ready Preview](docs/02-hollow-ready-preview.png) |
| **3. Mid-Upload (`37/100` Squares)** | **4. Complete (`100/100`)** |
| ![Mid-Upload Optical Grid](docs/03-hollow-mid-upload.png) | ![Upload Complete](docs/04-photo-complete.png) |

## Features

- **100-Square Horizontal Fill (`10 × 10`)**: Each `1%` increment snaps the next `1×1` square into full color from top-left to bottom-right.
- **Hollow Contour or Empty Stage (`unfilledMode`)**: Choose between `'hollow'` (a client-side 3×3 Sobel edge-traced outline of the image beneath the unfilled cells) or `'empty'` (clean darkroom stage with zero preview underneath non-uploaded cells).
- **Image & Video First-Frame Support**: Accepts `image/*` and `video/*`. For videos, automatically decodes frame `0` (`currentTime = 0`) and uses it for both the preview and the hollow outline.
- **Liquid Glass Container**: Built on `LiquidGlassCard` from `react-liquid-glass-card`.
- **Drop-In `onUpload` Hook**: Includes a built-in simulated 1%-step uploader for demos and accepts a custom `onUpload(file, { onProgress, signal })` handler for real backends.
- **Interactive Inspector Demo**: Includes synthetic client-side Sample Photo and Sample Video generators, Frame Fit (`contain` / `cover`), Grid Seams (`visible` / `seamless`), Upload Pace controls, and a live `onUpload` event stream.

## Getting Started

```bash
npm install
npm run dev
```

### Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Start Vite development server |
| `npm test` | Run Vitest unit tests |
| `npm run build` | Type-check (`tsc -b`) and build production bundle |
| `npm run preview` | Preview the production build locally |

## Component Usage

```tsx
import { PixloadUploader } from './components/PixloadUploader';

export function MediaStep() {
  return (
    <PixloadUploader
      unfilledMode="hollow" // or "empty"
      fitMode="contain"     // or "cover"
      showSeams={true}
      onUpload={async (file, { onProgress, signal }) => {
        // Wire to your XHR/fetch upload and call onProgress(0..100)
        // Respect signal.aborted for cancellation
      }}
    />
  );
}
```

### Props (`PixloadUploaderProps`)

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `onUpload` | `(file: File, helpers: { onProgress: (pct: number) => void; signal: AbortSignal }) => Promise<void>` | Built-in simulator | Custom upload handler; receives `file`, `onProgress`, and `AbortSignal`. |
| `unfilledMode` | `'hollow' \| 'empty'` | `'hollow'` | Renders either the Sobel hollow outline or an empty stage under un-uploaded squares. |
| `fitMode` | `'contain' \| 'cover'` | `'contain'` | Controls how non-square images or video frames fit inside the `1:1` `10 × 10` canvas. |
| `showSeams` | `boolean` | `true` | Toggles subtle `1px` seams between filled squares. |
| `stepDelayMs` | `number` | `36` | Delay per `1%` square when using the built-in simulated uploader. |
| `onStatusChange` | `(status: UploadStatus, progress: number) => void` | — | Callback for lifecycle state and progress updates. |
| `onMediaChange` | `(media: ProcessedMedia \| null) => void` | — | Callback fired when media is decoded or cleared. |
| `onTelemetry` | `(event: UploadTelemetryEvent) => void` | — | Structured event stream for inspector/logging UIs. |

## Project Structure

```text
src/
├── App.tsx                       # Interactive workspace & inspector rail
├── main.tsx                      # App entry & self-hosted Barlow / JetBrains Mono fonts
├── index.css                     # Ultraviolet Darkroom design system styles
├── index.ts                      # Component & utility barrel exports
├── components/
│   ├── PixloadUploader.tsx       # Core LiquidGlassCard uploader state machine
│   ├── HollowSquareGrid.tsx      # 10x10 horizontal square reveal & hollow/empty layer
│   └── PixloadUploader.test.tsx  # Vitest + Testing Library unit tests
├── types/
│   └── uploader.ts               # TypeScript definitions
└── utils/
    ├── mediaFrame.ts             # Image/video frame-0 extraction & Sobel hollow outline
    └── sampleAssets.ts           # Client-side synthetic photo & video generators
```
