"""Build report_assets/data.js, the numbers behind report.html.

Run after the notebook, from the repository root:
    uv run python scripts/build_report_data.py
"""
import json
from pathlib import Path

import numpy as np
import pandas as pd
import statsmodels.formula.api as smf
from scipy import stats
from statsmodels.stats.diagnostic import het_breuschpagan
from statsmodels.stats.outliers_influence import variance_inflation_factor

ROOT = Path(__file__).resolve().parent.parent
MARKETS = ("short", "monthly")
PRICE_BIN = 50
PRICE_BINS = 21  # $0-$1,000 plus a final $1,000+ column
DOT_EVERY = 12  # one dot on the map stands for about 12 listings
CATEGORIES = {
    "room_type": ["Entire home/apt", "Private room"],
    "property_group": ["apartment", "condo", "house", "townhouse", "guest suite/other"],
    "region": ["Toronto", "East York", "York", "North York", "Etobicoke", "Scarborough"],
}
PREDICTORS = ["accommodates", "bedrooms", "beds", "bath_n", "bath_shared", "n_amenities", "amen_pool",
              "amen_hot_tub", "amen_gym", "amen_free_parking", "amen_ac", "amen_dishwasher", "amen_washer",
              "amen_self_checkin", "amen_workspace", "dist_km", "review_scores_rating", "no_reviews",
              "log_n_reviews", "host_is_superhost", "host_identity_verified", "host_has_profile_pic",
              "host_years", "log_host_listings", "minimum_nights", "room_type", "property_group", "region"]
CORRELATED = ["log_price", "accommodates", "bedrooms", "beds", "bath_n", "n_amenities", "dist_km",
              "review_scores_rating", "log_n_reviews", "log_host_listings", "host_years", "minimum_nights"]


def formula(market, quadratic):
    terms = PREDICTORS + (["has_license"] if market == "monthly" else [])
    return "log_price ~ " + " + ".join(terms) + (" + I(dist_km ** 2)" if quadratic else "")


def round_list(values, digits):
    return [round(float(v), digits) for v in values]


def vif_top(result, n=6):
    exog = pd.DataFrame(result.model.exog, columns=result.model.exog_names)
    vifs = {c: variance_inflation_factor(exog.values, i) for i, c in enumerate(exog.columns) if c != "Intercept"}
    return [[term, round(value, 2)] for term, value in sorted(vifs.items(), key=lambda kv: -kv[1])[:n]]


def distance_curve(frame, result):
    km = np.linspace(0, frame["dist_km"].quantile(0.99), 49)
    b1, b2 = result.params["dist_km"], result.params["I(dist_km ** 2)"]
    return {"km": round_list(km, 2), "pct": round_list((np.exp(b1 * km + b2 * km ** 2) - 1) * 100, 2),
            "turning_km": round(float(-b1 / (2 * b2)), 1)}


def price_bin(price):
    return np.minimum((price // PRICE_BIN).astype(int), PRICE_BINS - 1)


def market_payload(frame, market, listing_coordinates, seed):
    linear = smf.ols(formula(market, False), frame).fit()
    final = smf.ols(formula(market, True), frame).fit(cov_type="HC3")
    rng = np.random.default_rng(seed)

    pick = rng.choice(len(frame), size=500, replace=False)
    probabilities = (np.arange(1, 121) - 0.5) / 120
    residuals = final.resid.to_numpy()

    dots = frame.sample(n=round(len(frame) / DOT_EVERY), random_state=seed).join(listing_coordinates, on="id")
    table = pd.DataFrame({"coef": final.params, "se": final.bse, "p": final.pvalues})
    effects = {term: {"coef": round(float(row.coef), 6), "pct": round(float((np.exp(row.coef) - 1) * 100), 2),
                      "low": round(float((np.exp(row.coef - 1.96 * row.se) - 1) * 100), 2),
                      "high": round(float((np.exp(row.coef + 1.96 * row.se) - 1) * 100), 2),
                      "p": float(f"{row.p:.3g}")}
               for term, row in table.iterrows()}

    return {
        "n": int(final.nobs), "median_price": float(frame["price"].median()),
        "r2": round(float(final.rsquared), 4), "adj_r2": round(float(final.rsquared_adj), 6),
        "licensed": round(float(frame["has_license"].mean() * 100), 1),
        "single_host": round(float((frame["log_host_listings"] == 0).mean() * 100), 1),
        "dishwasher": round(float(frame["amen_dishwasher"].mean() * 100), 1),
        "parking": round(float(frame["amen_free_parking"].mean() * 100), 1),
        "price_hist": np.bincount(price_bin(frame["price"]), minlength=PRICE_BINS).tolist(),
        "dots": [[round(float(d.longitude), 4), round(float(d.latitude), 4), int(b)]
                 for d, b in zip(dots.itertuples(), price_bin(dots["price"]))],
        "corr": round_list(frame[CORRELATED].corr().to_numpy().ravel(), 2),
        "vif": vif_top(linear),
        "bp_p": float(f"{het_breuschpagan(linear.resid, linear.model.exog)[1]:.2g}"),
        "fitted": round_list(final.fittedvalues.to_numpy()[pick], 2),
        "resid": round_list(residuals[pick], 2),
        "qq_theory": round_list(stats.norm.ppf(probabilities), 2),
        "qq_sample": round_list(np.quantile(residuals, probabilities), 3),
        "resid_sd": round(float(residuals.std()), 3),
        "curve": distance_curve(frame, final),
        "effects": effects,
    }


def main():
    clean = pd.read_csv(ROOT / "data/processed/listings_clean.csv")
    for column, order in CATEGORIES.items():
        clean[column] = pd.Categorical(clean[column], categories=order)
    raw = pd.read_csv(ROOT / "data/raw/listings.csv", low_memory=False,
                      usecols=["id", "latitude", "longitude"]).set_index("id")

    data = {
        "price_bin": PRICE_BIN, "corr_vars": CORRELATED,
        "outline": json.loads((ROOT / "data/reference/toronto_outline.json").read_text()),
        "cn_tower": [-79.3871, 43.6426],
        "markets": {m: market_payload(clean[clean["market"] == m], m, raw, seed)
                    for seed, m in enumerate(MARKETS, start=13)},
    }
    target = ROOT / "report_assets/data.js"
    target.write_text("window.REPORT_DATA = " + json.dumps(data, separators=(",", ":"), ensure_ascii=False) + ";\n")
    print(f"{target.relative_to(ROOT)}: {target.stat().st_size / 1024:.0f} KB")
    for m in MARKETS:
        d = data["markets"][m]
        print(m, d["n"], d["adj_r2"], len(d["dots"]), d["bp_p"], d["curve"]["turning_km"], d["vif"][:2],
              d["single_host"], d["licensed"], d["dishwasher"], d["effects"]["bedrooms"]["pct"])


if __name__ == "__main__":
    main()
