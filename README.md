# Nepal's Climb in Life Expectancy, 1952–2007

**CSCI 39579 Intro to Data Visualization, Final Project · Hunter College, Fall 2026**
**Team:** Apurba Acharya

**Insight:** In 1952 Nepal and India had the same income and almost the same life expectancy. India pulled ahead in health first, then in wealth. But from 1977 to 2007 Nepal closed a 7.5-year life-expectancy gap to 0.9 years while India's income grew to 2.25× Nepal's. Nepal got healthier long before it got richer.

- **Animated visualization (Observable):** https://observablehq.com/@apurba-acharya/nepals-climb-in-life-expectancy-1952-2007
- **Video presentation:** TODO: paste YouTube (unlisted) link
- **Report:** [REPORT.md](REPORT.md)

![Animation, 2007 frame](figures/animation_2007.png)

## Repository layout

```
data/
  gapminder_asia.csv        processed data used by both visualizations (33 countries × 12 years = 396 rows)
  summary_1952_2007.csv     1952→2007 change per country (used in the report)
  raw/                      put the Kaggle CSV here (git-ignored)
prep/
  prepare_data.py           cleaning + filtering script (reproduces the files in data/)
altair/
  static_charts.ipynb       three static Altair attempts (connected scatter, small multiples, two line charts)
observable/
  observable_cells.js       the Observable notebook, cell by cell
  chart_core.js             the D3 chart function
  preview.html              standalone local preview running the same D3 code
  nepal_observable_export.html   exported notebook (TODO)
figures/                    PNGs of the static charts and animation frames used in the report
REPORT.md                   project report
VIDEO_SCRIPT.md             outline for the 3–5 minute video
```

## Reproducing

```bash
pip install -r requirements.txt
# Optional: download gapminder.csv from Kaggle into data/raw/
#   https://www.kaggle.com/datasets/tklimonova/gapminder-datacamp-2007
# Without it, the script uses the identical table from the `gapminder` Python package.
python prep/prepare_data.py
cd altair && jupyter notebook static_charts.ipynb
```

To view the animation locally, open `observable/preview.html` in a browser.
To rebuild the Observable notebook, follow `observable/README.md`.

## Data

Gapminder World (Kaggle, CC0: Public Domain), originally from gapminder.org via Jenny Bryan's `gapminder` R package.
Columns: country, continent, year, lifeExp, pop, gdpPercap. 1,704 rows; filtered to Asia (396 rows).
