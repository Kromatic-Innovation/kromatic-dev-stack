# Bayesian Prioritization

## Model
For each entity (a route, repo, page, segment) in window:
- observed visitors: `n = denominator`
- observed successes: `y = numerator`
- prior: `Beta(alpha0=1, beta0=999)` (assumes a rate near 0.1%; set the prior to your own base rate)
- posterior: `Beta(posterior_alpha, posterior_beta)` where:
  - `posterior_alpha = alpha0 + y`
  - `posterior_beta = beta0 + n - y`

## Posterior Outputs
- `posterior_mean = posterior_alpha / (posterior_alpha + posterior_beta)`
- posterior variance:
  - `var = (posterior_alpha * posterior_beta) / (((posterior_alpha + posterior_beta)^2) * (posterior_alpha + posterior_beta + 1))`
- `credible_interval_90` = [`ci_low`, `ci_high`] (normal approximation):
  - `sd = sqrt(var)`
  - `ci_low = max(0, posterior_mean - 1.645 * sd)`
  - `ci_high = min(1, posterior_mean + 1.645 * sd)`

## Baseline
- Compare each entity to its group baseline (e.g. the surface or segment it belongs to) over same window.
- Compute baseline posterior with same prior and formulas.

## Underperformance Probability
- minimum practical gap: `delta = 0.0005` (0.05 pp)
- define:
  - `mu_diff = posterior_mean_entity - posterior_mean_baseline`
  - `var_diff = var_entity + var_baseline`
  - `sd_diff = sqrt(var_diff)`
- compute:
  - if `sd_diff > 0`: `p_underperform = P(diff <= -delta)` using normal CDF
  - else: `p_underperform = 1` when `mu_diff <= -delta`, else `0`

## Expected Lost Conversions (Primary Ranking Metric)
- `expected_lost_conversions = max(0, (posterior_mean_baseline - posterior_mean_entity) * denominator)  # over the window`

## Priority Bands
- `critical`: `expected_lost_conversions >= 10` and `p_underperform >= 0.90` and `denominator >= 200`
- `high`: `expected_lost_conversions >= 5` and `p_underperform >= 0.80` and `denominator >= 100`
- `medium`: `expected_lost_conversions >= 2` and `p_underperform >= 0.70` and `denominator >= 50`
- `observe`: all others
- override with `insufficient_data` if denominator `< 30`

## Tie-Break Order
1. higher `expected_lost_conversions`
2. higher `p_underperform`
3. higher `denominator`
