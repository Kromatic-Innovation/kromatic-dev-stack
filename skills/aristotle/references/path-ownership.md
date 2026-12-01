# Ownership Attribution (optional)

Use only when the question ranks work by owner (repo, team). The source of truth is an
ownership table that maps a route or segment to an owner; the GA4/BigQuery adapter calls it `dim_route_owner`.

- `match_type = exact`: route must equal `path_pattern`
- `match_type = prefix`: route must start with `path_pattern`
- Lower `priority` wins when multiple rows match; on a tie, the longer `path_pattern` wins.
- Label anything unmatched `unmapped` (never guess an owner).
- Keep the metric and Bayesian contracts unchanged when you port to another site or team.
