# Nepal's Climb in Life Expectancy, 1952–2007

**Apurba Acharya** · CSCI 39579 Intro to Data Visualization · Final Project Report · December 2026

## 1. Question and Data

My family is from Nepal, and the years 1952 to 2007 cover my grandparents' and parents' lives. I wanted to know how much the country changed in that time, and whether its health and its wealth changed together. The usual story is that countries get richer and then live longer. I wanted to see whether Nepal followed that story or broke it, and how it compares with its neighbors, especially India.

**Data source.** I used the Gapminder World dataset from Kaggle (https://www.kaggle.com/datasets/tklimonova/gapminder-datacamp-2007, CC0: Public Domain). It is the same table that ships with Jenny Bryan's `gapminder` R package, which comes from gapminder.org. It has 1,704 rows and 6 columns: one row per country per year for 142 countries and 12 years (1952 to 2007 in 5-year steps). The columns are `country`, `continent`, `year`, `lifeExp` (life expectancy at birth, in years), `pop` (population) and `gdpPercap` (GDP per capita in inflation-adjusted US dollars). The package documentation serves as the data dictionary.

**Preparation.** The script `prep/prepare_data.py` loads the Kaggle CSV (or, if it is missing, the identical table from the `gapminder` Python package), normalizes the column names, and keeps only `continent == "Asia"`. That leaves 33 countries × 12 years = 396 rows. The script checks that the panel is complete (every country has all 12 years and there are no missing values), rounds the values, and writes `data/gapminder_asia.csv`. It also writes `data/summary_1952_2007.csv` with each country's change from 1952 to 2007, which I used for the numbers in this report. No merging was needed, and 396 rows load instantly in Observable.

## 2. The Insight

In 1952 Nepal and India started in the same place: about $546 GDP per capita each, and life expectancies of 36.2 and 37.4 years. Over the next 25 years India pulled ahead in health while their incomes stayed almost the same. By 1977 India's life expectancy was 7.5 years higher (54.2 vs. 46.7) on only 17% more income. **Then the pattern flipped. From 1977 to 2007 India's income took off, reaching 2.25× Nepal's ($2,452 vs. $1,091), yet Nepal closed the life-expectancy gap from 7.5 years to 0.9 (64.7 vs. 63.8).** Nepal's bubble moves almost straight up the whole time: +27.6 years of life expectancy while income only doubled. Nepal got healthier long before it got richer.

This is a slightly sharper version of my proposal's hypothesis. I expected "Nepal goes up, India goes diagonally." The data shows that India *also* went almost straight up until the mid-1980s, and the two countries only split apart sideways in the 1990s. The story is about **timing**: which country moved in which direction, and when.

I also want to be honest that Nepal is not unique. Bangladesh (+26.6 years on 2.03× income) and West Bank and Gaza (+30.3 years on 2.00× income) followed similar paths. You can pick either one in the comparison dropdown. Nepal is a clear example of a wider pattern among the poorest Asian countries, not a one-off.

## 3. Static vs. Animated

I built three static versions in Altair (`altair/static_charts.ipynb`), and I tried to make each one as good as I could.

![Connected scatter plot](figures/static_connected_scatter.png)

**Attempt 1: connected scatter plot.** Every Asian country's path from 1952 to 2007 is drawn as a line on income (log scale) vs. life expectancy. Nepal is red, India is blue, the other 31 countries are grey, and the start and end points are labeled. This is the strongest static chart, and it does show something real: Nepal's path is nearly vertical and India's bends to the right at the top. If I only wanted to show *the final shape of the path*, this chart would be enough.

What it cannot show is *when* things happened. The dots are five years apart, but nothing tells you which dot is which year, so the most important part of the story disappears. You can't see that India rose faster at first (the gap grew to 7.5 years by 1977), or that the turn to the right happened only after 1987, or that Nepal's income was flat from 1967 to 1982 ($676 to $718) while its life expectancy kept climbing. The grey paths are a tangle with no time on them, so you also can't compare Nepal to the crowd in any one year.

![Small multiples by year](figures/static_small_multiples.png)

**Attempt 2: small multiples.** This is the Gapminder bubble chart split into 12 panels, one per year. Every year is exact and nothing is interpolated, which is a real advantage over the animation. But the reader has to find the small red dot 12 times and remember where it was in the last panel. In 1952 Nepal is drawn on top of India because they sit at the same income. The vertical climb, the main point, only appears if you stack the panels in your head.

![Two aligned line charts](figures/static_two_line_charts.png)

**Attempt 3: two line charts over time.** Life expectancy and GDP per capita are plotted against year, side by side. This is the most precise static chart: you can read exact values, and you can see the life-expectancy gap open and close on the left while the incomes separate on the right. But the insight is about the *relationship* between the two measures, and here it is split across two charts. To see that "Nepal's income was flat *while* its life expectancy rose," you have to line up the same year on both charts.

![Animation, 1982 frame](figures/animation_1982.png) ![Animation, 2007 frame](figures/animation_2007.png)

**The animation.** In the D3 version both measures are on one chart, and time is shown by motion. When you press play, the two bubbles start on top of each other. India rises faster at first, so the bubbles separate *vertically*. After about 1987 India starts sliding to the right while Nepal keeps climbing, so they separate *horizontally* and come back together vertically. The viewer does not have to read a year label off a dot or line up two charts: the direction of motion *is* the insight. The fading trails keep the recent path on screen, so you can still see the overall shape at the end, like the connected scatter, plus the timing.

**Where the static charts are better.** The line charts are better for reading exact numbers, and the small multiples never show made-up in-between values. The connected scatter gives the overall shape at a glance without any waiting. That's why I kept the tooltip in the animation (for exact values) and the trails (for the overall shape).

## 4. Design Decisions

**Encoding.** I kept the Gapminder encoding that people know: x = GDP per capita on a **log scale** (from $250 to $120,000), y = life expectancy (25 to 85 years), bubble area = population (square-root scale), and the year as a large faint watermark. The log scale matters here: on a linear scale, Kuwait's $113,523 (1957) would squeeze every poor country into a few pixels on the left, and a doubling of income would look different depending on where it starts. On a log scale, "income doubled" is the same horizontal distance for every country.

**Color.** Nepal is crimson (#d6455a, close to the color of Nepal's flag), the comparison country is blue (#2a6fdb), and everything else is light grey. I checked that the red–blue pair stays distinguishable for colorblind viewers. Grey for the other 31 countries keeps them as context without competing for attention. I also enforced a minimum radius of 7 px for the two focus countries, because Nepal's population (8–29 million) would otherwise make it one of the smallest bubbles.

**Key function.** The bubbles and labels are joined with `d => d.country`, so each circle is the same country for the whole animation (object constancy). Without a key, D3 would match circles by index, and circles would swap countries between frames. The trail segments and dots are keyed with `` `${country}-${year}` `` so each segment is created once and then only fades.

**Speed and easing.** Each 5-year step is a 900 ms transition with **linear easing**, and the Scrubber advances every 1,000 ms. Linear easing makes the speed of a bubble proportional to how fast that country actually changed, so "Nepal's life expectancy sped up in the 1990s" shows up as Nepal visibly moving faster. A cubic ease would make every country speed up and slow down at every year, which would invent changes in pace that aren't in the data. The full run takes 11 seconds, short enough to watch twice. When the viewer drags the scrubber across several years, the transition shortens to 350 ms so they're never stuck waiting.

**Interaction.** (1) A **Scrubber** with play/pause, so the viewer controls time. (2) A **comparison dropdown**: India is the default because it started in the same place, but the viewer can test my claim against Bangladesh, Pakistan, China or anyone else. (3) **Hover tooltips** with country, year, life expectancy, GDP per capita and population, plus a dashed line showing that country's path up to the current year. This lets the viewer get exact numbers and follow any grey bubble without me having to highlight everything.

**Prior work.** The chart is built on Mike Bostock's *The Wealth & Health of Nations* (Observable) and the Gapminder bubble chart from Lecture 18. I changed it to show only Asia, highlight one country against the grey crowd, add the fading trails and the comparison dropdown, and use keyed transitions instead of continuous interpolation.

## 5. Limitations

- **Invented in-between values.** Gapminder only has data every 5 years. The transition draws a straight line between two data points, so what the viewer sees in between is made up. A real country did not move smoothly from 1977 to 1982. The trail dots mark the actual data years, but a casual viewer may not notice.
- **Early data are estimates.** Many of the 1950s values for countries like Nepal are modeled estimates, not measurements. The starting point is less certain than the end point.
- **National averages hide inequality.** Life expectancy at birth is strongly affected by infant mortality. A large part of Nepal's gain is likely children surviving, not adults living longer, and the chart can't show that difference. It also says nothing about the differences between regions within Nepal.
- **Correlation, not cause.** The chart shows that health improved without much income growth. It doesn't show *why*. Explaining that would need other data, such as vaccination, sanitation or health-spending data.
- **Moving scenes are easy to miss.** With 33 bubbles moving at once, a first-time viewer can miss Nepal. The color, the label and the trail help, and the pause button lets them stop.
- **The data stops in 2007.** It would be interesting to see how 2015's earthquake and the years since changed the picture.

**With more time** I would extend the data past 2007 using Gapminder's current datasets, add infant mortality as a second view (connecting two views: the bubble chart morphing into a child-mortality chart), and add short captions that appear at key years ("1977: India is 7.5 years ahead").

## 6. References

- Gapminder World dataset, Kaggle. https://www.kaggle.com/datasets/tklimonova/gapminder-datacamp-2007 (CC0: Public Domain)
- Bryan, J. *gapminder: Data from Gapminder* (R package documentation). https://cran.r-project.org/web/packages/gapminder/refman/gapminder.html
- Gapminder Foundation. https://www.gapminder.org
- Bostock, M. *The Wealth & Health of Nations*. Observable. https://observablehq.com/@mbostock/the-wealth-health-of-nations
- Bostock, M. *Scrubber*. Observable. https://observablehq.com/@mbostock/scrubber
- CSCI 39579 Lecture 18 (animation, object constancy, Gapminder bubble chart and bar chart race).
