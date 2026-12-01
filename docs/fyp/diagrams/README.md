# FYP diagrams

Figures for the Excelerate SRS and SDS. Each figure exists in three forms, all built from one description:

| File | Use |
| --- | --- |
| `*.drawio` | Editable source. Open in draw.io, the VS Code Draw.io Integration extension, or Lucidchart (import). |
| `*.svg` | Vector image for print and for documents that accept SVG. |
| `*.png` | 2× raster for Word and slide decks. |

The palette and typography follow the product's warm tokens in `src/styles.css` (ink `#191918`, warm panels, brand red `#a71d31`, Arial for portability). Fonts are bundled by name only; no external assets are referenced.

## Current figures

| Figure | Caption | Document section | Files |
| --- | --- | --- | --- |
| 1 | Context diagram | SRS §2.3 | `srs-figure-01-context-diagram.*` |
| 2 | Use case diagram | SRS §4.2 | `srs-figure-02-use-case-diagram.*` |

Naming is `srs-figure-NN-slug` for SRS figures and `sds-figure-NN-slug` for SDS figures, so the two documents' numbering can coexist in this folder.

## Rebuild

```bash
node docs/fyp/diagrams/build-figures.mjs
```

The script needs Node.js 18+. It writes the `.drawio` and `.svg` with no dependencies, then renders the 2× PNG with an installed Chrome or Edge. If no browser is found, the PNG step is skipped and the other two files are still written.

## Editing

`build-figures.mjs` is the source of truth: every coordinate, label and style is declared there once, and the `.drawio`, `.svg` and `.png` are generated from it, so the three cannot drift apart. Edit the description and re-run the script.

If a diagram is instead edited by hand in draw.io, export from draw.io (`File ▸ Export as ▸ SVG`/`PNG`) and stop re-running the script for that figure, or the next run will overwrite the hand edits.
