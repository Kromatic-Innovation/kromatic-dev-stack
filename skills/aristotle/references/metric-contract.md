# Metric Contract

Every readout rests on one contract, fixed before the change ships.

## Definitions
- `metric`: the success measure, as `numerator / denominator`, plus a `failure_threshold` (the value at or below which the change counts as failed).
- `denominator`: unique visitors/users exposed in the window, unless the user names another unit. If asked for a "conversion rate" with no qualifier, use it.
- `numerator`: unique visitors/users who did the success action.
- Always report numerator and denominator together; absolute counts accompany every rate.

## Window and scope
- KPI questions: last 3 full days excluding today. Prioritization: latest 14 days. Experiments: the brief's dates.
- Always return explicit `window_start` and `window_end`.
- `scope`: `domain`, `surface` (top-level section), `repo` (ownership rollup), or `route`.

## Data sufficiency
If `denominator < 30`, set `decision` to `insufficient_data` with a concrete `recommended_next_action` (extend the window or gather traffic) -- but only after the reconcile guard in SKILL.md passes.

## Output schema
Return exactly one JSON object. Omit a field that does not apply to the question type; never invent one.

```json
{
  "question_type": "conversion_kpi | surface_compare | repo_or_route_rank | ab_result | data_sufficiency",
  "scope": "domain | surface | repo | route",
  "data_source": "system and project/dataset queried",
  "window_start": "YYYY-MM-DD",
  "window_end": "YYYY-MM-DD",
  "numerator": 0,
  "denominator": 0,
  "rate": 0.0,
  "failure_threshold": 0.0,
  "posterior_alpha": 0.0,
  "posterior_beta": 0.0,
  "posterior_mean": 0.0,
  "credible_interval_90": [0.0, 0.0],
  "p_underperform": 0.0,
  "expected_lost_conversions": 0.0,
  "priority": "critical | high | medium | observe | insufficient_data",
  "p_winner": 0.0,
  "p_moves_needle": 0.0,
  "expected_value": 0.0,
  "decision_threshold": 0.70,
  "decision": "ship_winner | continue | early_stop | force_decision | kill | insufficient_data | no_decision_depended",
  "recommended_next_action": "one concrete action",
  "residual_risk": "what could make this call wrong",
  "next_experiment": "only when the result is indeterminate"
}
```
