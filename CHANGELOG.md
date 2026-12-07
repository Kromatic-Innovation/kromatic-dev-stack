# Changelog

All notable changes to this bundle are recorded here. The format follows
[Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and the bundle uses
[Semantic Versioning](https://semver.org/) from 1.0.0 on.

## [Unreleased]

### Added

- CI runs on `merge_group` events, so `develop` can require a merge queue.
  A test in `scripts/ci-workflow.test.mjs` checks the trigger and that no CI
  step reads pull-request-only context unguarded.
- `.github/workflows/promote-main.yml` fast-forwards `main` from `develop` when
  dispatched by hand, after checking `CI Required` passed on the promoted commit.
  CI gains a `workflow_dispatch` trigger, which the promotion uses when that
  commit has no `CI Required` result of its own.

### Changed

- `tdd-test-writer` and `tdd-implementation` mark their stack-specific commands,
  tools and layouts (React/Next.js, Python/FastAPI) as defaults, each with a
  note on what to substitute. A new "Stack defaults" section in each skill says
  which parts are stack-neutral and that no command in them is platform-specific.

## [1.0.0] - 2026-12-01

First tagged release, and the maintenance-stable baseline. Earlier copies of
these skills came from the unversioned publication of 2026-07-31. This release
corrects them, makes the bundle self-contained, and adds a CI check that keeps
it that way. The repository is now in maintenance: bug and broken-reference
fixes are accepted, new features are unlikely.

**Summary**

- **BREAKING: behaviour changes.** Occam's gates are renumbered 0 to 7
  (closeout was Gate 8, now Gate 7) and the repo-audit sub-skill calls its
  steps checks, not gates. Retro writes its log entry by default, files
  nothing unless a finding meets its filing rule, sizes its reviewer panel to
  the session, and is about a quarter of its previous length. Aristotle is a
  tool-neutral analyst; GA4/BigQuery is now one adapter. Perlman runs its
  action-divergence check first. Dorothy no longer describes a retro routine
  of its own.
- **Experimental surface.** None.
- **Security-relevant changes.** None. The CI workflow runs with read-only
  repository permissions.
- **Upgrade steps.** See "Upgrading from the 2026-07-31 copy" below.

### Added

- `CHANGELOG.md` (this file).
- CI: a `CI Required` check on pull requests and on pushes to `develop` and
  `main`. It runs the Quine findings-log unit tests and
  `scripts/check-bundle.mjs`, which fails on references in README, INSTALL,
  ASSUMPTIONS, `skills/` and `docs/` that an outside reader cannot resolve: private names, skills not shipped in `skills/`, and script or
  doc paths that `ASSUMPTIONS.md` does not describe. Known problems live in
  `scripts/check-bundle.baseline`, which can only shrink. It is empty at this
  release.
- `docs/example-feature.md`: one feature followed end to end through every
  role and gate.
- `ASSUMPTIONS.md`: a contract table for every helper the skills cite, and a
  definition of "workspace".
- Quine: silent-pass patterns 6 to 9 and the checked-N-of-M (denominator)
  rule.
- Zaha and Eiko: cite-before-assert and the blind-reader copy test.
- propose-issue and the TDD skills: the observed-facts rule, counter-example
  acceptance criteria, and waiting for verification in the foreground.
- Dorothy: lessons on locks and test baselines.
- Retro: a context-cost focus question for every reviewer.
- Quine, Zaha and Eiko hand findings to the user directly when no orchestrator
  is installed.

### Changed

- Occam: gate numbering unified (0 to 7); the pending-ready ledger is dropped;
  repo-audit "gates" renamed "checks"; the Quine TDD gate is no longer
  numbered.
- Retro: cut from about 600 lines to 165; writes the entry by default; panel
  sized to the session.
- Aristotle: generalized to a tool-neutral analyst. The GA4/BigQuery query
  library is now `references/adapter-ga4-bigquery.md`.
- Zaha: autonomous mode reads the technical-plan document, not `plan.md`.
- README: the real dependency set, a supporting-skills table, gates that match
  Occam, the canonical install prompt, and a maintenance status section.
- INSTALL and harness-adopt: one install prompt, real dependency sets,
  prerequisites, infrastructure setup and a smoke test. The install prompt
  clones the released `main` branch, not the `develop` integration branch. harness-adopt no longer
  recommends Perlman as a solo first install.

### Removed

- `skills/dorothy/retrospective-format.md` and Dorothy's retired retro routine.
- Claims about hooks and helpers that were never shipped, references to
  private setup, and Perlman's publisher-bucketing details.

### Fixed

- Quine's `GH_COMMENT_POST` claim now matches what the code does.
- Unresolvable references across Occam, Perlman, propose-issue, the TDD skills,
  Zaha and Eiko.

### Upgrading from the 2026-07-31 copy

1. Re-copy every skill you installed from `skills/` at this tag. The skills
   were edited, not just appended to, so merging by hand is error-prone.
2. If you kept notes or prompts that cite Occam gates by number, renumber them:
   closeout is Gate 7, not Gate 8.
3. If you copied Aristotle, its query library moved to
   `skills/aristotle/references/adapter-ga4-bigquery.md`. Wire your own
   analytics tool as an adapter if you do not use GA4/BigQuery.
4. Delete `skills/dorothy/retrospective-format.md` from your copy; retros live
   in the `retro` skill.
5. Re-read `ASSUMPTIONS.md` and check that each helper it lists exists in your
   setup, or that you have chosen the documented fallback.

[Unreleased]: https://github.com/Kromatic-Innovation/kromatic-dev-stack/compare/v1.0.0...HEAD
[1.0.0]: https://github.com/Kromatic-Innovation/kromatic-dev-stack/releases/tag/v1.0.0
