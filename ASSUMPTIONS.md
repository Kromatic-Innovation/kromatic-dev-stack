# Assumptions this bundle makes

These skills came out of a working consultancy setup. Where that setup shows
through, it is listed here — check each against yours before installing, or run
`/harness-adopt` to have it checked for you.

None of these are hard requirements. Each is a place to either adapt your setup
or edit the skill.

## Branching and delivery

| Assumption | Where it appears | If it doesn't hold |
|---|---|---|
| A `develop` → `staging` → `main` promotion path | Occam gates, Dorothy's pre-branch checks, closeout | Rewrite the gate sequence to your model. Don't leave a gate naming a branch you don't have — it gets silently skipped |
| Agent PRs target `develop`, never `main` | Occam delivery routine | On a `main`-only repo, the rule becomes "never push direct to the default branch" |
| Squash merges | Sync-before-branching rule | Harmless if you don't squash; the check just always passes |
| CI is required and observable via `gh` | Every merge gate | Adapt to your CI's status API, or make the gates manual checkpoints |

## Issue tracking

| Assumption | Where it appears | If it doesn't hold |
|---|---|---|
| GitHub Issues as the system of record | Occam, propose-issue, Perlman's vision epics | The gate logic survives on any tracker; the `gh` commands do not |
| Exactly one MoSCoW label per issue | Occam QA triage, propose-issue | Substitute your priority scheme consistently in both places |
| Lifecycle labels (`ready`, `building`, …) | Occam Gate 2, dispatch rules | Only load-bearing if automation reads them (see below) |
| Native `blocked_by` dependency edges | Issue-graph gate | GitHub-specific. Prose dependency notes are the fallback — but nothing automated can read them |
| An `epic` label | Perlman's vision epics → Occam decomposition | Any umbrella-issue convention works; keep it consistent across both ends |

## Automation

**The single biggest fork.** Several rules exist only because an autonomous
queue may pick up a labelled issue and race a human-initiated lane.

If nothing automated watches your repo, these are inert — and you should say so
explicitly rather than perform ceremony that protects nothing:

- The repo-lock handshake before dispatch
- "Applying `ready` IS a dispatch"
- Self-dispatched lanes labelled `building`, never `ready`
- Provenance-before-correction on unexpected label state

Still valuable without a queue: worktree isolation (protects against *your own*
parallel sessions), and the sync-before-dispatch rules.

## Tooling

| Assumption | Note |
|---|---|
| Claude Code with subagent dispatch | The orchestration model assumes an orchestrator can spawn workers and receive completion reports |
| Git worktrees available | Used to isolate parallel lanes. Serial-in-primary-checkout is the documented fallback |
| `gh` CLI authenticated | Pervasive |
| A bot/App identity distinct from the human | Used for attribution and to keep agent commits from impersonating you. Optional, but recommended before you let anything run unattended |
| Playwright for E2E | Named in the heavy-lane verification path. Substitute your E2E runner |
| `ideate-core` (npm, optional) | Used only if you choose it for the product manager's imagine step. Install it yourself, pin a version, and treat it as third-party code. Off by default |
| `kromatic.com/mcp` (hosted MCP server, optional) | A network service: anything the personas send it leaves your machine. Off by default; add it only if you accept that |
| Node 18+ | Runs the repo's own checks (`node scripts/check-bundle.mjs`, `node --test ...`) and Quine's `bin/log-findings.mjs`. Not needed to use the skills as prompts |
| An analytics export in BigQuery plus reporting views | Aristotle's bundled adapter (`skills/aristotle/references/adapter-ga4-bigquery.md`) reads a GA4 export and these views in your reporting dataset: `v_domain_conversion_daily`, `v_route_conversion_daily`, `v_route_prioritization_latest_14d`, `dim_route_owner`, `ab_results_latest`. Aristotle only reads views, never raw `events_*`, unless asked to verify. Without them, write your own adapter (its last section lists what one must supply); the metric contract and Bayesian ranking are source-neutral |
| Some way to run a controlled experiment (A/B split with per-arm views and conversions) | Perlman defaults every new idea to an experiment: a controlled one "when you can run one", else the smallest test that could change the decision, then serial change-and-measure, then acknowledged gut. If you can't split traffic, the fallbacks apply; Aristotle's experiment readout needs per-arm counts |

## Platform

| Assumption | Where it appears | If it doesn't hold |
|---|---|---|
| macOS with `zsh` | Shell-init examples, `launchctl`/plist verification steps, Homebrew paths in the Python-environment rules | The *rules* are portable ("loaded is not running"); the *commands* are not. Substitute your service manager |
| A containerized build environment separate from your workstation | Occam's host-operation detector, Dorothy's environment rules | If agents run directly on your machine, the "this can't touch your workstation" guarantees do not hold — tighten accordingly |
| A secret manager (any) | Dorothy's and Quine's credential rules | The rule is "secrets resolve through a manager, never a literal." Which manager is yours |

## Workspace and `$WORKSPACE`

"Workspace" means the directory above your repos where shared state lives:
cross-repo helper scripts and local, untracked ledgers. `$WORKSPACE` is its
path. Dorothy writes workspace-level ledgers to `$WORKSPACE/.tmp/ledgers/*.jsonl`
(`work_session.jsonl`, `decision_log.jsonl`); per-repo ledgers live in the
repo's own `.tmp/ledgers/`. Formats are in `skills/dorothy/ledger-contracts.md`.
If you work in a single repo, point `$WORKSPACE` at its root.

## Deliberately unspecified

The skills cite these helpers and docs but do not ship them: yours will differ,
and you supply them. Each is a few dozen lines. A skill that cites one names
the contract it needs; an implementation that assumes the wrong filesystem is
worse than none.

| Helper (path or name) | Contract | Cited by |
|---|---|---|
| Repo-lock helper, `scripts/ws-lock.sh` by convention | Subcommands: `status <owner/repo>` (report locks, live vs dead); `release <owner/repo> --path <abs>`; `reap <owner/repo>` (clear only dead and expired locks, never a live or recently heartbeating one); `guard <path> <op>` (exit non-zero and name the holder when the path is foreign-locked, called before any destructive git op). Also a separate maintenance/dispatcher lock with its own acquire/release | occam (`ws-lock.sh` by name); dorothy, occam, harness-adopt (generic "repo-lock helper") |
| Issue-creation wrapper | Creates the issue, then re-reads the body server-side to confirm it was stored intact. Accepts `--labels` (including `ready`) and `--blocked-by` to wire native dependency edges at creation. Non-zero exit on mismatch | occam, harness-adopt |
| Ready-label wrapper | Applies `ready` to an existing issue by taking the repo lock first and labelling in the same call, and strips conflicting lifecycle labels. Refuses if the lock is held. Replaces a bare `gh issue edit --add-label ready` | occam |
| CI-wait helper (a blocking CI-status waiter or status script) | Blocks until a PR's branch-protection-required checks reach a terminal state, ignoring decorative checks, and reports async review bots still pending; exit 0 only when all required checks are green, non-zero on red or timeout. Lanes and Occam's PR-watcher sub-agent run it instead of ad-hoc polling (`skills/occam/dispatch-briefs.md`) | occam |
| `GH_COMMENT_POST` (env var naming a script) | Comment-posting script run as `bash $GH_COMMENT_POST --repo OWNER/REPO --number N --body-file PATH` by Quine's `bin/log-findings.mjs` to create the findings comment. Should verify server-side that the posted body matches; exit non-zero on failure. Required, no default (without it logging prints findings to stdout and does not fail the review) | quine, harness-adopt |
| Label registry (and label-schema doc) | One canonical list of label names and meanings: lifecycle (`ready`, `building`, `staged`, `promoted`, `blocked`), `moscow:*`, type, `epic`, `experiment:*`, `lane:*`, and any human-hold label. Writes of unregistered labels should fail, enforced in CI too. New labels are added to it in the same PR that first uses them | occam, propose-issue |
| Retro log | A directory of markdown files with YAML frontmatter, one per retrospective; Retro writes entries and reads earlier ones to detect recurrence. For the panel phase, persona subagents registered in your own `.claude/agents/` | retro, occam, dorothy, harness-adopt |
| Work-session and decision ledgers, `$WORKSPACE/.tmp/ledgers/*.jsonl` | Append-only JSONL, local and untracked, formats in `skills/dorothy/ledger-contracts.md` | dorothy; occam (`.tmp/ledgers/*.jsonl`, closeout) |
| Experiment-lane registry | Index of products' experiment lanes (`lane:<slug>`), used for collision detection and sizing; updated when an experiment is registered, changed or enabled | occam, perlman |
| Repo registry / workspace-context file | Maps a repo name to its absolute path, promotion model (e.g. batched promotion) and coordination-root status, so briefs embed resolved paths | occam, perlman |
| Priority (MoSCoW) definitions doc | What `must`/`should`/`could`/`wont` mean and how they sequence work | occam, dorothy |
| Branch-and-promotion policy | Which branches exist and how work moves between them; checked before deleting any local `staging`/`main` | occam, dorothy |
| Decision-authority doc | Who or what may decide, close or split without asking, with an enforcement section | occam, dorothy |
| Model-routing guidance | Which model class each kind of lane uses; dispatch briefs set `model` from it | occam |
| Escalation targets | Where strategy, governance and analytics-infrastructure questions go (this bundle ships no such personas) | occam |

**Where a skill cites a file you do not have, that is a prompt to write it, not
a bug.** The citation names the contract; supplying the file is how you adopt
the rule into your own conventions. `node scripts/check-bundle.mjs` fails on any
`scripts/` or `docs/` path that neither exists here nor appears in this file.
