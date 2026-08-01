# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## What this is

A static, mobile-first travel guide website (in Korean) for a 4-person family trip to Sapporo, Aug 10–13, 2026. All content lives in `sapporo-family-guide/`. There is no build step, no npm, no tests — plain HTML/CSS/JS deployed via GitHub Pages (Deploy from a branch, `main` / root). The contents of `sapporo-family-guide/` are meant to be uploaded to a GitHub Pages repo root so `index.html` sits at the top level.

## Running locally

Serve the folder statically (opening files directly also works, since all links are relative):

```bash
python3 -m http.server 8000 --directory sapporo-family-guide
```

## Architecture

- One HTML page per screen: `index.html` (overview + city map + flights), `day1.html`–`day4.html` (one per trip day), `404.html`. Each page carries `<body data-page="...">` and duplicates the shared header/bottom-nav markup — changes to shared chrome must be replicated across all pages.
- `assets/css/style.css` — single shared stylesheet. Font scaling is driven by the `--font-scale` CSS variable on `:root`.
- `assets/js/app.js` — single shared IIFE script handling:
  - **Storage**: a localStorage wrapper that falls back to an in-memory Map when localStorage is unavailable. Keys are prefixed `sapporo-` (`sapporo-font-scale`, `sapporo-note-<id>`, `sapporo-check-<group>-<id>`).
  - **Notes/checklists**: declarative via `data-note-id`, `data-check-id`/`data-check-group` attributes in HTML — no per-page JS needed.
  - **Day-3 tour map**: Leaflet + OpenStreetMap loaded lazily from unpkg with a 7s timeout; falls back to a simple static route diagram when offline. Tour stop times live in the `schedule` object in app.js.
- The overview city map is a static image (`assets/images/sapporo-city-map.jpg`, user-supplied annotated map) — works offline. Its `src` carries its own `?v=N` query; bump it when the image content changes.
- Images are kept small for mobile data use: photos are resized to ~720px wide, JPEG quality ~65.
- Asset URLs use a `?v=N` cache-busting query (`style.css?v=6`, `app.js?v=6`). Bump the version in **all** HTML pages when editing CSS or JS.
- `.nojekyll` must stay so GitHub Pages serves files as-is.

## Conventions

- All content and UI text is Korean; pages declare `lang="ko"`.
- All internal links are relative paths so the site works under a repo subpath on GitHub Pages.
- Day 3 (Aug 12) shows only the confirmed premium bus tour itinerary; Aug 11 is Japan's Mountain Day holiday (fixed date, cited in the sub-README).
- Images in `assets/images/` are Creative Commons–licensed; attribution is listed in `sapporo-family-guide/README.md` and must be preserved when adding/replacing photos.
