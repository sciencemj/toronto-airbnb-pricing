# What Drives Airbnb Prices in Toronto?

**English** | [한국어](README.ko.md)

Regression analysis of 16,170 Toronto Airbnb listings. It estimates what each listing feature is worth, and tests whether the same feature carries the same value for short-term and monthly stays.

**Result:** the features explain 72% of price variation in the short-term market and 69% in the monthly market. Privacy is the largest driver in both, but many other features differ widely between the markets, and some change sign.

→ [Scroll through the results](https://sciencemj.github.io/toronto-airbnb-pricing/report.html) · [Full analysis notebook](notebooks/toronto_airbnb_price_analysis.ipynb)

## Key findings

![Effect of listing features on price by market, with 95% confidence intervals](reports/figures/effects_by_market.png)

| Feature | Short-term | Monthly |
|---|---:|---:|
| Private room (vs. entire home) | −31.0% | −30.9% |
| Shared bathroom | −28.1% | −13.5% |
| +1 bedroom | +16.1% | +7.9% |
| +1 guest capacity | +4.0% | +11.2% |
| Dishwasher | +5.1% | +10.0% |
| Condo (vs. apartment) | +3.8% | +13.5% |
| Superhost | +3.2% | −4.2% |
| Self check-in | +3.0% | −3.0% |

All effects above are significant at the 5% level and hold the other features constant. The market differences are compared by size and sign, not by a formal test.

- **Privacy matters most.** A private room prices about 31% below an entire home in both markets.
- **Short-term guests pay for separate bedrooms and trust signals.** Superhost status and self check-in both carry a premium here, and a discount in the monthly market.
- **Monthly guests pay for capacity and everyday facilities.** Dishwashers and free parking earn about twice as much in the monthly market, yet fewer monthly listings offer them (44.5% vs. 61.4% and 43.7% vs. 50.3%).
- **Location works differently.** Short-term prices keep falling across the city, while monthly prices bottom out about 18 km from downtown.

![Modelled price by distance from the CN Tower in each market](reports/figures/distance_curve.png)

## Approach

1. **Define the target.** `price` is quoted for a listing's minimum stay, and listings with a minimum of 28+ nights quote a discounted monthly rate. Each market therefore gets its own model.
2. **Clean the data.** Removed inactive listings, broken long-stay quotes (over 31 nights), and hotel and shared rooms. Filled or dropped missing values by rule, then removed price outliers with a 1.5×IQR fence on log price per market.
3. **Engineer features.** Parsed bathrooms, amenities and licences; computed distance to the CN Tower; grouped 140 neighbourhoods into 6 former municipalities and 57 property types into 5 groups.
4. **Estimate the model.** OLS on `log(price)` with the same specification in both markets, a quadratic distance term, and HC3 robust standard errors.
5. **Check assumptions.** All VIFs are below 10. Breusch–Pagan rejects constant variance in both markets, which is why the final models use robust errors. Q–Q plots show heavier tails than normal, especially in the monthly market.

| Market | Listings | Median price | Adj. R² |
|---|---:|---:|---:|
| Short-term (under 28 nights) | 7,759 | $320 | 0.720 |
| Monthly (28–31 nights) | 8,411 | $118 | 0.685 |

These results are associations, not causal effects, and they describe asking prices rather than revenue. The [notebook's last section](notebooks/toronto_airbnb_price_analysis.ipynb) lists the limitations.

## Repository

```
├── data/
│   ├── raw/          # Inside Airbnb files (not tracked)
│   ├── reference/    # neighbourhood → region lookup
│   └── processed/    # listings_clean.csv
├── notebooks/        # full analysis
├── report.html       # scroll-through results page
├── report_assets/
├── scripts/          # builds the page data
├── reports/
│   ├── figures/
│   ├── coefficients.csv
│   └── toronto_airbnb_slides.pdf
├── pyproject.toml
└── uv.lock
```

## Reproduce

Requires Python 3.13+ and [uv](https://docs.astral.sh/uv/).

1. Download the Toronto `listings.csv.gz` (snapshot of 15 June 2026) from [Inside Airbnb](https://insideairbnb.com/get-the-data/), decompress it, and save it as `data/raw/listings.csv`.
2. Run the notebook:

```bash
uv sync
cd notebooks
uv run jupyter-execute --inplace toronto_airbnb_price_analysis.ipynb
```

This regenerates `data/processed/listings_clean.csv`, `reports/coefficients.csv` and all figures. If that snapshot is no longer available, the committed notebook still shows every output.

## Background

This project began as a two-person team assignment for Business Analytics II at Korea University (Fall 2026). The notebook here is my solo rewrite. It keeps the team's research design (market split, cleaning rules and model specification) and reproduces the team's final sample and coefficients. The slides are from the team's class presentation.

Data: [Inside Airbnb](https://insideairbnb.com/), licensed under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/).
