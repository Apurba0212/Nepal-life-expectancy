# Observable notebook

| File | What it is |
|---|---|
| `observable_cells.js` | The notebook, cell by cell. Paste each block into its own cell on observablehq.com. |
| `chart_core.js` | Just the `buildChart` function (same code as Cell 8). |
| `preview.html` | A standalone page running the **same D3 code**, for testing locally. Open it in a browser. |
| `nepal_observable_export.html` | **TODO:** your exported notebook (see step 6). |

Published notebook: **TODO: paste your observablehq.com link here**

## Setting it up on Observable (about 10 minutes)

1. Go to observablehq.com → **New notebook**.
2. Open the right-hand pane → **File attachments** → upload `../data/gapminder_asia.csv`.
   The file name must stay `gapminder_asia.csv`.
3. Paste the 8 cells from `observable_cells.js`, each into its own cell, in order. Cell 1 is Markdown
   (switch the cell type, and remove the `// ` at the start of each line).
4. Run all cells. Order doesn't matter to Observable; it resolves dependencies itself.
   Cell 7 shows `undefined` under it. That's fine: it only calls `chart.update`.
5. **Publish** (top right) → set it to public, and copy the link into this README and the main README.
6. Export: notebook menu (`…`) → **Export** → **Download code** (or *Print/Save page as HTML*), and save the
   file here as `nepal_observable_export.html`.

## How the requirements are met

- **D3 SVG main animation**: `buildChart` creates an `<svg>` with `d3.create` and draws with joins.
- **Key function / object constancy**: `.data(rows, d => d.country)` for bubbles and labels;
  trail segments and dots are keyed `country-year`.
- **Transitions + easing**: `svg.transition().duration(900).ease(d3.easeLinear)` per 5-year step;
  linear because time drives the motion. Scrubber jumps use 350 ms so the viewer never waits.
- **Viewer control**: `Scrubber` (play/pause + slider).
- **Extra interactions**: comparison-country dropdown, hover tooltip (country, year, life expectancy,
  GDP per capita, population), hover highlight + dashed path of any country up to the current year.
