# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Stack

Vite + React + TypeScript app featuring a reusable media uploader component and an interactive demo page.

## Users

Developers and product teams embedding a tactile image/video uploader widget in web applications, as well as end-users uploading a photo or video clip and watching upload progress directly inside the preview itself.

## Product Purpose

Pixload turns media upload progress from a detached progress bar into a direct physical reveal of the uploaded asset. When a user selects an image or video and triggers Upload, the preview renders as a hollow outline/frame of that media and fills in horizontally across 100 discrete 1×1 square pixel cells (1 cell = 1% progress) until the full media is revealed. For video files, the uploader extracts and uses the first frame as the preview canvas.

## Positioning

Instead of generic dropzones with separate spinner rings or linear bars, progress is mapped 1:1 onto 100 square units forming the uploaded image or video's opening frame, housed inside `react-liquid-glass-card`.

## Operating Context

Interactive web workspace / showcase page where users can drag-and-drop or browse for an image or video, inspect the selected asset, trigger the upload flow (built-in simulated upload for live preview or custom `onUpload` callback for real backend integration), pause/reset/retry, and observe each 1% increment filling the hollow preview horizontally.

## Capabilities and Constraints

- Must support both image files (`image/*`) and video files (`video/*`).
- For video uploads, extract the first frame of the video to drive the hollow preview and 100-square fill animation.
- Upon hitting Upload, render a hollow form of the picture/first-frame and fill it in horizontally using 100 total 1×1 squares (each square = 1% upload progress).
- Card container must use `react-liquid-glass-card` (`https://github.com/kevinschmidt777/react-liquid-glass-card`).
- Reusable React + TypeScript component exposing an `onUpload` hook (receiving file and progress callback) while defaulting to a smooth built-in simulated upload for standalone testing/demoing.
- Client-side frame extraction and preview generation (no required backend server).

## Brand Commitments

- Name: Pixload
- Card primitive: `react-liquid-glass-card` (`LiquidGlassCard`)
- Palette commitment: Dark, purple visual theme (plum-black grounds, violet shell surfaces, ultraviolet accents)

## Evidence on Hand

No pre-existing codebase or media assets in `/home/genie/github/pixload`. Demo sample assets (if provided) are synthetic/client-generated for interactive testing alongside real user file selection.

## Product Principles

- **Progress is the picture:** Every 1% of upload progress corresponds strictly to 1 of 100 squares revealing the asset—never decorative fake percentages disconnected from the grid.
- **Honest media handling:** Images and videos behave consistently; video frame extraction must cleanly handle aspect ratios, metadata loading, and errors without stalling the UI.
- **Drop-in reusability:** The uploader component cleanly separates transport (`onUpload` hook / default simulator) from the visual state machine (`idle`, `ready`, `uploading`, `complete`, `error`).
- **Tactile clarity:** Inside the liquid glass card, interactive states (dropzone, selected preview, hollow state, active 100-square horizontal fill, completed state) remain legible across varied uploaded imagery.
