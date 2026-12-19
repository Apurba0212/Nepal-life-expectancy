"""
Prepare the Gapminder data for the Nepal life-expectancy project.

Input : data/raw/gapminder.csv  (download from Kaggle:
        https://www.kaggle.com/datasets/tklimonova/gapminder-datacamp-2007)
        If that file is missing, the script falls back to the `gapminder`
        Python package (pip install gapminder), which ships the same
        1,704-row table from Jenny Bryan's gapminder R package.
Output: data/gapminder_asia.csv  (33 Asian countries x 12 years = 396 rows)
        data/summary_1952_2007.csv (change per country, used in the report)

Run from the repository root:  python prep/prepare_data.py
"""
from pathlib import Path
import pandas as pd

ROOT = Path(__file__).resolve().parents[1]
RAW = ROOT / "data" / "raw" / "gapminder.csv"
OUT = ROOT / "data"


def load_raw() -> pd.DataFrame:
    if RAW.exists():
        df = pd.read_csv(RAW)
        print(f"Loaded Kaggle file {RAW} -> {df.shape}")
    else:
        from gapminder import gapminder as df
        print(f"{RAW} not found; using the gapminder package -> {df.shape}")
    # Kaggle copies sometimes differ in column case; normalise to the package names.
    rename = {c: c for c in df.columns}
    for c in df.columns:
        lc = c.lower().replace("_", "")
        if lc == "lifeexp":
            rename[c] = "lifeExp"
        elif lc == "gdppercap":
            rename[c] = "gdpPercap"
        elif lc in ("country", "continent", "year", "pop"):
            rename[c] = lc
    return df.rename(columns=rename)


def main():
    df = load_raw()
    expected = {"country", "continent", "year", "lifeExp", "pop", "gdpPercap"}
    missing = expected - set(df.columns)
    assert not missing, f"missing columns: {missing}"

    asia = (df[df["continent"] == "Asia"]
            .loc[:, ["country", "year", "lifeExp", "gdpPercap", "pop"]]
            .sort_values(["country", "year"])
            .reset_index(drop=True))

    # Sanity checks: a full, balanced panel with no gaps.
    assert asia["country"].nunique() == 33, asia["country"].nunique()
    assert len(asia) == 33 * 12, len(asia)
    assert asia.isna().sum().sum() == 0
    assert sorted(asia["year"].unique()) == list(range(1952, 2008, 5))

    asia["lifeExp"] = asia["lifeExp"].round(2)
    asia["gdpPercap"] = asia["gdpPercap"].round(1)
    asia["pop"] = asia["pop"].astype("int64")
    asia.to_csv(OUT / "gapminder_asia.csv", index=False)

    first = asia[asia.year == 1952].set_index("country")
    last = asia[asia.year == 2007].set_index("country")
    summary = pd.DataFrame({
        "lifeExp_1952": first.lifeExp, "lifeExp_2007": last.lifeExp,
        "lifeExp_gain": (last.lifeExp - first.lifeExp).round(1),
        "gdp_1952": first.gdpPercap.round(0), "gdp_2007": last.gdpPercap.round(0),
        "gdp_multiple": (last.gdpPercap / first.gdpPercap).round(2),
    }).sort_values("gdp_multiple")
    summary.to_csv(OUT / "summary_1952_2007.csv")

    print(f"Wrote {len(asia)} rows to data/gapminder_asia.csv")
    print(summary.loc[["Nepal", "India", "Bangladesh", "China"]])


if __name__ == "__main__":
    main()
