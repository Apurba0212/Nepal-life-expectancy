# Nepal's Climb in Life Expectancy, 1952–2007

**Apurba Acharya** · CSCI 39579 Intro to Data Visualization · Final Project Report · December 2026

## 1. Question and Data

All of my family were born and lived in Nepal, so 1952–2007 is roughly the lifetime of my grandparents and my parents. I was interested in how much the country had improved over those 55 years, and particularly whether improvements in health and wealth went hand in hand. The usual story is that countries become wealthier first, and then people start living longer. I was curious to find out whether this applied to Nepal, and to compare it with other countries, in particular its neighbors.

I downloaded the Gapminder data from Kaggle (https://www.kaggle.com/datasets/tklimonova/gapminder-datacamp-2007, CC0: Public Domain). This is the same data included in the `gapminder` package on CRAN (and available from gapminder.org). There are 1,704 observations: 142 countries over 12 years, 1952–2007, in 5-year intervals. Each row contains the country name, `continent`, `year`, `lifeExp` (expected years of life at birth), `pop` (total population) and `gdpPercap` (GDP per person, adjusted for inflation, in US dollars). For details of all variables, see the help file for the `gapminder` package.

The `prepare_data.py` script in the `prep` directory reads this file (falling back to the `gapminder` Python package if the file is not found), standardizes the column names, and filters for Asia. There are 33 Asian countries, so 33 × 12 = 396 rows. The script verifies that every country has all 12 years with no missing values, rounds the relevant variables, and saves the result to `data/gapminder_asia.csv`. A second file, `data/summary_1952_2007.csv`, gives the change between 1952 and 2007 for each country; these figures appear throughout the report. There was no need to join any tables, and 396 rows load into Observable almost instantly.

## 2. The Insight

Nepal and India had very similar starting points in 1952: around $546 GDP per capita each, and life expectancies of 36.2 and 37.4 years. Over the following 25 years, India's life expectancy rose much faster while its income stayed close to Nepal's. By 1977 India's life expectancy was 7.5 years higher than Nepal's (54.2 compared to 46.7), on just 17% higher GDP per capita. **After that the pattern flipped: India's GDP per capita grew dramatically, to 2.25 times Nepal's by 2007 ($2,452 vs. $1,091), while Nepal nearly closed the life-expectancy gap, ending only 0.9 years behind India (63.8 vs. 64.7).** Overall, Nepal's bubble rises almost vertically, with life expectancy increasing 27.6 years for only a doubling of income. Nepal became much healthier well before it became significantly wealthier.

This is more specific than the idea in my proposal. I had imagined Nepal rising almost vertically and India rising diagonally. In fact, both rise almost vertically until the mid-1980s, and it is only in the 1990s and after that India starts to move to the right. So the story is really about which direction each country moves, and when.

Nepal is not the only country with this pattern. Bangladesh (+26.6 years on 2.03× income) and West Bank and Gaza (+30.3 years on 2.00× income) followed similar paths, and both can be chosen in the comparison dropdown. Nepal is a clear example of a wider pattern among the poorest Asian countries, not a one-off.

## 3. Static vs. Animated

I built three static versions in Altair (`altair/static_charts.ipynb`) and tried to make each one as good as I could.

![Connected scatter plot](figures/static_connected_scatter.png)

**Attempt 1: connected scatter plot.** The chart plots the trajectory of each Asian country from 1952 to 2007 as a line on income (log scale) versus life expectancy. Nepal is in red, India is in blue, the other 31 countries are in grey, and the start and end points are labeled. This is the strongest static chart, and it does show something real: the line for Nepal is almost vertical, and the line for India bends right at the top. If I only wanted to show the final shape of the path, this chart would be enough.

But it doesn't show *when* things happened. The dots are five years apart, but there's no way of knowing which dot is which year, so the most important part of the story is lost. You can't see that India rose faster at first (the gap was 7.5 years in 1977), that the turn to the right happened only after 1987, or that Nepal's income was flat from 1967 to 1982 ($676 to $718) while its life expectancy kept going up. The grey paths are a tangle with no time on them, so you can't compare Nepal to the crowd in any one year either.

![Small multiples by year](figures/static_small_multiples.png)

**Attempt 2: small multiples.** This is the Gapminder bubble chart divided into 12 panels, one for each year. Every year is exact and nothing is interpolated, which is a real advantage over the animation. However, the reader has to find the small red dot twelve times and remember where it was in the previous panel. In 1952 Nepal sits right on top of India, because the two countries had the same income. The main point, the vertical climb, only appears when you stack the panels in your head.

![Two line charts over time](figures/static_two_line_charts.png)

**Attempt 3: two line charts over time.** Life expectancy and GDP per capita are each plotted against year, side by side. This is the most precise static chart: you can read exact values, and you can see the life-expectancy gap open and close on the left while the incomes separate on the right. But the insight is in the relationship between the two measures, and here it is split across two charts. You have to line up the same year on both charts to see that Nepal's income was flat while its life expectancy rose.

![Animation, 1982 frame](figures/animation_1982.png) ![Animation, 2007 frame](figures/animation_2007.png)

**The animation.** In the D3 version, both measures are on one chart and time is shown by motion. When you press play, the two bubbles start on top of each other. India rises faster at first, so the bubbles separate vertically. Around 1987 India begins to move to the right while Nepal keeps rising, so they drift apart horizontally and come back together vertically. The viewer doesn't need to read a year label off a dot or line up two charts: the direction of travel *is* the insight. The fading trails keep the recent path on screen, so at the end you can still see the overall shape, like the connected scatter, plus the timing.

**Where the static charts are better.** The line charts make exact numbers easier to read, and the small multiples don't invent values between data points. The connected scatter shows the overall pattern at a glance, without making the viewer wait. That's why I kept the tooltip in the animation, for precise values, and the trails, which make the overall shape easier to follow.

## 4. Design Decisions

**Encoding.** I kept the familiar Gapminder setup: x shows GDP per capita on a log scale, from $250 to $120,000; y shows life expectancy, from 25 to 85 years; bubble area represents population on a square-root scale; and the year sits behind everything as a large, faint watermark. The log scale is important. With a linear scale, Kuwait's $113,523 in 1957 would push the poorer countries into a few pixels at the left edge. A log scale also means each doubling of income covers the same horizontal distance, wherever a country starts.

**Color.** Nepal uses crimson (#d6455a, close to the color of Nepal's flag), the comparison country is blue (#2a6fdb), and the remaining countries are light grey. I checked that the red and blue stay distinguishable for colorblind viewers. The other 31 countries stay as context without pulling focus. I set a 7 px minimum radius for the two focus countries, since Nepal's population (8–29 million) would otherwise make it one of the smallest bubbles.

**Key function.** The bubbles and labels are joined with `d => d.country`, so each circle stays the same country for the whole animation (object constancy). Without a key, D3 would match circles by position in the array, and circles could swap countries between frames. The trail segments and dots are keyed by country and year, so each one is created once and then only fades.

**Speed and easing.** Each 5-year step uses a 900 ms transition with linear easing, and the play button advances one step every 1,000 ms. Linear easing makes a bubble's speed proportional to how quickly the country changed from one five-year step to the next, so when Nepal's life expectancy sped up in the 1990s, Nepal visibly moves faster. A cubic ease would make every country speed up and slow down at each year, inventing changes in pace that aren't in the data. The full animation takes 11 seconds, short enough to watch twice. If the viewer drags the year slider across several years, the transition drops to 350 ms so they aren't left waiting.

**Interactivity.** (1) A play/pause button and a year slider, so the viewer controls time. (2) A comparison dropdown: India is the default because it started from the same place, but the viewer can test my claim against Bangladesh, Pakistan, China or any other Asian country. (3) Hover tooltips with country, year, life expectancy, GDP per capita and population, plus a dashed line showing that country's path up to the current year. This gives the viewer exact numbers and lets them follow any grey bubble without me highlighting everything.

**Prior work.** The chart builds on Mike Bostock's *The Wealth & Health of Nations* (Observable) and the Gapminder bubble chart from Lecture 18. I changed it to show only Asia, highlight one country against a grey crowd, add the fading trails and the comparison dropdown, and use keyed transitions instead of continuous interpolation.

## 5. Limitations

- **Invented in-between values.** Gapminder only has data every five years. The transition draws a straight line between two data points, so what the viewer sees in between is made up; no real country moved that smoothly from 1977 to 1982. The dots on the trail mark the actual data years, but a casual viewer might not realize that.
- **Early data are estimates.** For many countries, including Nepal, the 1950s values are modeled estimates rather than measurements, so the starting point is less certain than the end point.
- **National averages hide inequality.** Life expectancy at birth is strongly affected by infant mortality. Much of Nepal's gain is likely children surviving rather than adults living longer, and the chart can't show that difference. It also says nothing about regional differences within Nepal.
- **Correlation, not causation.** The chart shows health improving with little rise in income, but not why. Explaining that would need other data, such as vaccination, sanitation or health-spending data.
- **Moving scenes are easy to miss.** With 33 bubbles moving at the same time, a first-time viewer can miss Nepal. The color, the label and the trail help, and the pause button lets them stop.
- **The data stop in 2007.** It would be interesting to see how the 2015 earthquake and the years since changed the picture.

**With more time,** I would extend the data past 2007 using Gapminder's current datasets, add infant mortality as a second view (linking two views: the bubble chart transforming into a child-mortality chart), and add short captions that appear at key years ("1977: India is 7.5 years ahead").

## 6. References

- Gapminder World dataset, Kaggle. https://www.kaggle.com/datasets/tklimonova/gapminder-datacamp-2007 (CC0: Public Domain)
- Bryan, J. *gapminder: Data from Gapminder* (R package documentation). https://cran.r-project.org/web/packages/gapminder/refman/gapminder.html
- Gapminder Foundation. https://www.gapminder.org
- Bostock, M. *The Wealth & Health of Nations*. Observable. https://observablehq.com/@mbostock/the-wealth-health-of-nations
- CSCI 39579 Lecture 18 (animation, object constancy, Gapminder bubble chart and bar chart race).
