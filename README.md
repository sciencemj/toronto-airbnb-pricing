# What Drives Airbnb Prices in Toronto?

**English** | [한국어](README.ko.md)

Regression analysis of 16,170 Toronto Airbnb listings. It estimates what each listing feature is worth, and tests whether the same feature carries the same value for short-term and monthly stays.

**Result:** the features explain 72% of price variation in the short-term market and 69% in the monthly market. Privacy is the largest driver in both, but many other features differ widely between the markets, and some change sign.

→ [Scroll through the results](https://sciencemj.github.io/toronto-airbnb-pricing/report.html) · [Full analysis notebook](notebooks/toronto_airbnb_price_analysis.ipynb)

**Follow-up:** [Project 2](#project-2-predicting-superhosts) uses the same data to predict which hosts are Superhosts.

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

## Project 2: Predicting Superhosts

A classification follow-up on the same June 2026 snapshot: given a listing's details, is its host a Superhost? Five models were tuned and compared on 22,197 listings and 134 predictors, using the same five stratified folds.

**Result:** Random Forest is the most accurate at 84.9%, 19 points above always predicting "not a Superhost" (65.9%). For hosts the model has never seen, expect about 81%.

→ [Full analysis notebook](notebooks/toronto_superhost_prediction.ipynb)

![Accuracy of each model on a random split and on unseen hosts](reports/figures/superhost_unseen_hosts.png)

| Model | Selected setting | 5-fold CV accuracy | Accuracy on unseen hosts |
|---|---|---:|---:|
| **Random Forest** | 200 trees | **84.9%** | **81.4%** |
| SVM | RBF, C = 1, γ = 0.01 | 83.2% | 79.3% |
| Neural network | 1 hidden layer, 100 nodes | 82.9% | 79.6% |
| Decision tree | depth 7 | 81.6% | 80.2% |
| Logistic regression | – | 79.8% | 78.1% |
| Baseline (majority class) | – | 65.9% | 65.1% |

- **Unseen hosts are harder.** All listings of a host share one label, so a random split lets a model recognise hosts. The last column comes from a single 70/30 split that keeps each host on one side only.
- **Resampling did not help.** Down-sampling raised Random Forest recall from 71.5% to 83.9% but cost 1.7 points of accuracy, so the final model keeps the original 34:66 class ratio.
- **Prediction, not cause.** Reviews and occupancy rank highest, but they are close to the Superhost criteria and may also rise because of the badge.

## Repository

```
├── data/
│   ├── raw/          # Inside Airbnb files (not tracked)
│   ├── reference/    # neighbourhood → region lookup
│   └── processed/    # listings_clean.csv
├── notebooks/        # price analysis, Superhost prediction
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

For Project 2, run `toronto_superhost_prediction.ipynb` the same way. It reads the same `listings.csv` and regenerates its figure; the run takes about 20 minutes on a 10-core machine.

## Background

This project began as a two-person team assignment for Business Analytics II at Korea University (Fall 2026). The notebook here is my solo rewrite. It keeps the team's research design (market split, cleaning rules and model specification) and reproduces the team's final sample and coefficients. The slides are from the team's class presentation.

Project 2 was the second team assignment in the same course. The notebook here was rewritten from scratch for this repository: the code and text are new, while the feature rules, model choices and evaluation design come from the team's work, and it reproduces the team's results.

Data: [Inside Airbnb](https://insideairbnb.com/), licensed under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/).
