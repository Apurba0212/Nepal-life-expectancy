# Video script: target about 4 minutes

Record your screen (OBS, QuickTime, or Zoom with screen share + recording). Upload to YouTube as **Unlisted** and link it in the README.

| Time | Show on screen | Say (roughly) |
|---|---|---|
| 0:00–0:30 | README / title | "I'm Apurba. My family is from Nepal, and I wanted to see how Nepal changed between 1952 and 2007, my grandparents' and parents' lifetimes. I used the Gapminder dataset from Kaggle: 142 countries, every five years, with life expectancy, income and population. I filtered it to the 33 Asian countries." |
| 0:30–1:15 | Altair notebook: **connected scatter** | "Here's my best static chart. Each line is a country's path. Nepal is red, India is blue. You can see Nepal's line is almost vertical. But ask yourself: *when* did India pull ahead? When did the two split? Which dot is 1977?" Pause. "You can't tell." |
| 1:15–1:45 | Scroll to **small multiples**, then **two line charts** | "Small multiples give exact years, but you have to find the red dot twelve times. The line charts are precise, but the story is split across two charts. You have to line up years by eye." |
| 1:45–2:45 | Observable notebook: press **Play**, don't talk over the first few seconds | Let it run. Then: "In 1952 they're on top of each other. Watch: India rises faster. By 1977 it's seven and a half years ahead, on almost the same income. *Now* India starts moving right, getting richer, but Nepal keeps climbing straight up. By 2007 India is more than twice as rich, and Nepal is less than one year behind." **← the aha moment** |
| 2:45–3:30 | Live demo: drag the **scrubber** back to 1977 and to 1997; **hover** Nepal and India for tooltips; hover a grey bubble to show its dashed path; switch the dropdown to **Bangladesh** | "I can scrub to any year. Hovering gives exact numbers and the path so far. And to be fair, Nepal isn't alone: switch to Bangladesh and it's almost the same story." |
| 3:30–4:10 | Back to the chart, or the Design Decisions section of the report | **Design decision:** "I used linear easing so a bubble's speed matches how fast the country really changed. With cubic easing every country would seem to speed up and slow down every five years, and that pattern isn't in the data." **Limitation:** "The data is only every five years, so the motion in between is invented. The real path wasn't this smooth." |
| 4:10–4:20 | Title | "Nepal got healthier long before it got richer. Thanks for watching." |

Tips: do one practice run with a timer. Keep the browser zoomed so the chart fills the screen. Close other tabs and notifications.
