// =====================================================================
// Observable notebook cells: paste each block into its OWN cell, in order.
// Before cell 2, attach data/gapminder_asia.csv to the notebook
// (paperclip icon / "File attachments" in the right-hand pane).
// =====================================================================

// ---- Cell 1 (switch this cell to Markdown) --------------------------
// # Nepal got healthier long before it got richer
// In 1952 Nepal and India had the same income (about $546 per person) and almost the same life expectancy (36 vs 37 years).
// Press **Play** and watch Nepal (red) against India (blue) and the rest of Asia (grey).
// Data: Gapminder via Kaggle (CC0). Built on Mike Bostock's *The Wealth & Health of Nations*.

// ---- Cell 2: data ---------------------------------------------------
data = FileAttachment("gapminder_asia.csv").csv({typed: true})

// ---- Cell 3: Scrubber import (play/pause + slider) ------------------
import {Scrubber} from "@mbostock/scrubber"

// ---- Cell 4: viewer control #1: play/pause + scrubber ---------------
viewof year = Scrubber(chart.years, {delay: 1000, loop: false, autoplay: false, format: y => y})

// ---- Cell 5: viewer control #2: comparison dropdown -----------------
viewof compare = Inputs.select(
  Array.from(new Set(data.map(d => d.country))).filter(c => c !== "Nepal").sort(),
  {label: "Compare Nepal with", value: "India"}
)

// ---- Cell 6: the chart (built once; it does NOT depend on year) -----
chart = buildChart(data, d3)

// ---- Cell 7: drive the animation from the controls ------------------
chart.update(year, compare)

// ---- Cell 8: the chart function -------------------------------------
function buildChart(data, d3, {width = 900, height = 560, nepal = "Nepal"} = {}) {
  // ---- constants ------------------------------------------------------------
  const NEPAL_COLOR = "#d6455a", COMPARE_COLOR = "#2a6fdb", OTHER_COLOR = "#c9c9c9";
  const margin = {top: 20, right: 30, bottom: 50, left: 60};
  const years = Array.from(new Set(data.map(d => d.year))).sort(d3.ascending);
  const byCountry = d3.group(data, d => d.country);          // country -> rows (sorted by year)
  for (const rows of byCountry.values()) rows.sort((a, b) => a.year - b.year);
  const frame = year => data.filter(d => d.year === year);    // one row per country

  // ---- scales -----------------------------------------------------------------
  const x = d3.scaleLog([250, 120000], [margin.left, width - margin.right]);
  const y = d3.scaleLinear([25, 85], [height - margin.bottom, margin.top]);
  const r = d3.scaleSqrt([0, d3.max(data, d => d.pop)], [2, 42]);
  const radius = d => Math.max(isFocus(d.country) ? 7 : 3, r(d.pop)); // keep Nepal visible
  let compare = "India";
  const isFocus = c => c === nepal || c === compare;
  const colorOf = c => c === nepal ? NEPAL_COLOR : c === compare ? COMPARE_COLOR : OTHER_COLOR;

  // ---- container --------------------------------------------------------------
  const wrapper = d3.create("div").style("position", "relative").style("font-family", "system-ui, sans-serif");
  const svg = wrapper.append("svg").attr("viewBox", [0, 0, width, height])
      .attr("width", width).attr("height", height).style("max-width", "100%").style("height", "auto");
  const tooltip = wrapper.append("div")
      .style("position", "absolute").style("pointer-events", "none").style("opacity", 0)
      .style("background", "white").style("border", "1px solid #ddd").style("border-radius", "6px")
      .style("padding", "6px 9px").style("font-size", "12px").style("line-height", "1.4")
      .style("box-shadow", "0 2px 6px rgba(0,0,0,.12)");

  // ---- axes -------------------------------------------------------------------
  svg.append("g").attr("transform", `translate(0,${height - margin.bottom})`)
      .call(d3.axisBottom(x).ticks(width / 80, "$,~s"))
      .call(g => g.select(".domain").remove())
      .call(g => g.selectAll(".tick line").clone().attr("y2", -(height - margin.top - margin.bottom)).attr("stroke-opacity", 0.08))
      .call(g => g.append("text").attr("x", width - margin.right).attr("y", 38).attr("fill", "#333")
          .attr("text-anchor", "end").text("GDP per capita (inflation-adjusted US$, log scale) →"));
  svg.append("g").attr("transform", `translate(${margin.left},0)`)
      .call(d3.axisLeft(y))
      .call(g => g.select(".domain").remove())
      .call(g => g.selectAll(".tick line").clone().attr("x2", width - margin.left - margin.right).attr("stroke-opacity", 0.08))
      .call(g => g.append("text").attr("x", -margin.left + 4).attr("y", margin.top - 6).attr("fill", "#333")
          .attr("text-anchor", "start").text("↑ Life expectancy (years)"));

  const yearLabel = svg.append("text").attr("x", width - margin.right).attr("y", height - margin.bottom - 14)
      .attr("text-anchor", "end").attr("font-size", 96).attr("font-weight", 700)
      .attr("fill", "#000").attr("fill-opacity", 0.07).text(years[0]);

  // Layers: hover path < bubbles < trails (on top, so big bubbles never hide a trail) < labels
  const hoverLayer = svg.append("g").attr("pointer-events", "none");
  const bubbleLayer = svg.append("g").attr("stroke", "white").attr("stroke-width", 1);
  const trailLayer = svg.append("g").attr("pointer-events", "none");
  const labelLayer = svg.append("g").attr("font-size", 13).attr("font-weight", 700).attr("pointer-events", "none")
      .attr("stroke", "white").attr("stroke-width", 4).attr("paint-order", "stroke");  // white halo

  let currentYear = years[0];

  // ---- fading trail for Nepal + comparison country ------------------------------
  function drawTrails(year, t) {
    const pts = data.filter(d => isFocus(d.country) && d.year <= year);
    const segs = [];
    for (const c of [nepal, compare]) {
      const rows = (byCountry.get(c) || []).filter(d => d.year <= year);
      for (let i = 1; i < rows.length; i++) segs.push({country: c, a: rows[i - 1], b: rows[i]});
    }
    // Older parts of the trail fade out; the newest segment is darkest.
    const age = d => (year - d.year) / (years[years.length - 1] - years[0]);
    const fade = d => 0.25 + 0.75 * (1 - age(d));

    trailLayer.selectAll("line").data(segs, d => `${d.country}-${d.b.year}`)  // key: country + year
      .join(
        enter => enter.append("line")
          .attr("x1", d => x(d.a.gdpPercap)).attr("y1", d => y(d.a.lifeExp))
          .attr("x2", d => x(d.a.gdpPercap)).attr("y2", d => y(d.a.lifeExp))  // grows from the previous point
          .attr("stroke-width", 2.5).attr("stroke-linecap", "round"),
        update => update,
        exit => exit.remove())
      .attr("stroke", d => colorOf(d.country))
      .transition(t)
      .attr("x2", d => x(d.b.gdpPercap)).attr("y2", d => y(d.b.lifeExp))
      .attr("stroke-opacity", d => fade(d.b));

    trailLayer.selectAll("circle").data(pts.filter(d => d.year < year), d => `${d.country}-${d.year}`)
      .join(enter => enter.append("circle").attr("r", 3).attr("opacity", 0)
              .attr("cx", d => x(d.gdpPercap)).attr("cy", d => y(d.lifeExp)),
            update => update, exit => exit.remove())
      .attr("fill", d => colorOf(d.country))
      .transition(t).attr("opacity", d => fade(d));
  }

  // ---- the bubbles: key function = country (object constancy) -------------------
  function drawBubbles(year, t) {
    const rows = frame(year).sort((a, b) => (isFocus(a.country) - isFocus(b.country)) || (b.pop - a.pop));
    bubbleLayer.selectAll("circle").data(rows, d => d.country)
      .join(enter => enter.append("circle")
              .attr("cx", d => x(d.gdpPercap)).attr("cy", d => y(d.lifeExp)).attr("r", radius)
              .on("mouseenter", onEnter).on("mousemove", onMove).on("mouseleave", onLeave))
      .order()  // focus countries drawn last = on top
      .attr("fill", d => colorOf(d.country))
      .attr("fill-opacity", d => d.country === nepal ? 0.95 : d.country === compare ? 0.7 : 0.6)
      .transition(t)
      .attr("cx", d => x(d.gdpPercap)).attr("cy", d => y(d.lifeExp)).attr("r", radius);

    labelLayer.selectAll("text").data(rows.filter(d => isFocus(d.country)), d => d.country)
      .join(enter => enter.append("text").attr("x", d => x(d.gdpPercap)).attr("y", d => y(d.lifeExp)))
      .attr("fill", d => colorOf(d.country))
      .attr("text-anchor", d => d.country === nepal ? "end" : "start")
      .attr("dy", "0.35em")
      .text(d => d.country)
      .transition(t)
      .attr("x", d => x(d.gdpPercap)).attr("y", d => y(d.lifeExp))
      .attr("dx", d => (d.country === nepal ? -1 : 1) * (radius(d) + 5));  // sit just outside the bubble
  }

  // ---- hover: tooltip + that country's path so far ------------------------------
  function rowFor(country) { return (byCountry.get(country) || []).find(d => d.year === currentYear); }
  function onEnter(event, d) {
    const row = rowFor(d.country);
    d3.select(this).attr("stroke", "#222").attr("stroke-width", 2);
    const path = (byCountry.get(d.country) || []).filter(p => p.year <= currentYear);
    hoverLayer.selectAll("path").data([path]).join("path")
      .attr("fill", "none").attr("stroke", isFocus(d.country) ? colorOf(d.country) : "#888")
      .attr("stroke-dasharray", "3 3").attr("stroke-width", 1.5)
      .attr("d", d3.line(p => x(p.gdpPercap), p => y(p.lifeExp)));
    tooltip.style("opacity", 1).html(
      `<strong>${row.country}</strong> · ${row.year}<br>` +
      `Life expectancy: <strong>${row.lifeExp.toFixed(1)}</strong> years<br>` +
      `GDP per capita: <strong>${d3.format("$,.0f")(row.gdpPercap)}</strong><br>` +
      `Population: ${d3.format(".3~s")(row.pop).replace("G", "B")}`);
    onMove(event);
  }
  function onMove(event) {
    const [mx, my] = d3.pointer(event, wrapper.node());
    const box = wrapper.node().getBoundingClientRect();
    tooltip.style("left", `${Math.min(mx + 14, box.width - 190)}px`).style("top", `${my - 10}px`);
  }
  function onLeave() {
    d3.select(this).attr("stroke", null).attr("stroke-width", null);
    hoverLayer.selectAll("path").remove();
    tooltip.style("opacity", 0);
  }

  // ---- public update ------------------------------------------------------------
  function update(year, compareCountry = compare) {
    const step = Math.abs(year - currentYear);
    const compareChanged = compareCountry !== compare;
    compare = compareCountry;
    // One 5-year step = 900 ms with linear easing (time drives the motion, so constant speed).
    // Bigger jumps from the scrubber are quick so the viewer is never kept waiting.
    const duration = compareChanged || step === 0 ? 300 : step === 5 ? 900 : 350;
    const t = svg.transition().duration(duration).ease(d3.easeLinear);
    currentYear = year;
    yearLabel.text(year);
    if (compareChanged) trailLayer.selectAll("*").remove();
    drawTrails(year, t);
    drawBubbles(year, t);
  }

  update(years[0], compare);
  return Object.assign(wrapper.node(), {update, years});
}

