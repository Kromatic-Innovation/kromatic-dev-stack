---
name: retro
description: Session retrospective — retrospects the CURRENT session (what was attempted, what went wrong, what generalizes) through a blind reviewer panel sized to the session, then writes an entry to your retro log. Files nothing by default. Skippable only when the session changed nothing and reported no friction.
---

# retro

**(Session Retrospective)**

Run a structured retrospective on the **current session** — what was attempted, what went wrong, what generalizes — and write the result as a new entry in your retro log. This skill is a **producer** for that log: the entry is the deliverable. Occam's closeout (Gate 7) calls it as a blocking step.

## Skip only when there is nothing to learn

Skip the retro, and say so, only if the session **changed nothing and reported no friction**. Any code change, rework, surprising failure, near-miss, or decision worth generalizing means run it. A skipped session writes no entry — do not manufacture one.

## Workflow

### Phase 1: Load the session

1. Gather evidence from the **current session**: what was attempted, the sequence of tool calls and decisions, what failed or needed rework, what the user corrected, and where the outcome diverged from the plan. The source is the session's own transcript or journal, plus your retro log for prior entries.
2. Summarize: what was attempted, repos touched, duration/complexity. If nothing is retro-worthy (see above), say so and stop.

If `$ARGUMENTS` names a focus (e.g. "QueuePool exhaustion fix"), scope the review to that part of the session.

### Phase 1b: Ground in real artifacts (required)

A session's self-narrative says what the agent *thought* happened. Before the panel runs, ground the highest-signal moments in real artifacts.

1. Pick the 2–3 moments most likely to generalize (friction, rework, a surprising failure, a near-miss, a coin-flip decision).
2. For each, pull the **actual evidence** — real diffs, command output, error messages, file states — not a paraphrase from memory.
3. Compare against what was intended and note where real behavior diverged from stated intent. Attach each divergence to the persona best placed to judge it.

Keep this qualitative: no scores or thresholds. If a moment cannot be grounded, say so and fall back to the narrated account; never fabricate evidence.

### Phase 2: Pattern analysis

List the session's candidate findings. The list must cover, at minimum:

- **Development improvements** from the run (what would have made the work faster or safer).
- **Cycles that had to rerun** — test failures, permission prompts, retried commands, rework.
- **Process friction and tooling gaps** — missing commands, unclear contracts, tools that did not behave as documented.

For each finding: quote the grounding evidence, give the recommended action if it generalizes past this session, and mark scope as `global` (all your work), `local` (one repo), or `session` (record only, nothing to act on).

### Phase 3: Blind reviewer panel

Reviewers must not see each other's output. Reviewers who can see earlier findings converge on the first one stated, which defeats the panel. If the team has registered the personas as sub-agents, dispatch each as an independent sub-agent. Otherwise run single-threaded, one persona at a time: write each reviewer's findings down in full before starting the next, and do not revise an earlier reviewer's findings after reading a later one.

**Size the panel to the session** (minimum two reviewers):

| Session touched | Seat |
|---|---|
| Code changed | Dorothy and Quine |
| UI touched | add Eiko |
| Issues created or edited, or more than one lane | add Occam |

The panel may be widened, never narrowed. A reviewer who was not seated is left out of the output — do not record "no signal" for them.

For each seated reviewer, the brief contains **only**: the reviewer's own skill contract (`skills/<name>/SKILL.md`), the Phase 2 finding list verbatim, that reviewer's focus questions, and a directive to reply with a short structured list of 2–3 findings. It must not contain other reviewers' findings or any framing that presupposes what they will say.

Record each reviewer's findings verbatim for Phase 4. If a dispatch fails or returns nothing usable, note the gap rather than writing the finding yourself.

**Dorothy (developer)**
- What patterns should be codified from these fixes?
- Where did implementation friction come from (tooling gaps, missing abstractions, unclear contracts)?
- Which costs here were one-time, and which are paid every session? Prefer fixing a rule in code or a command over adding prose, because prose is paid on every load.
- Would a lint check or code-level rule have caught the issue earlier?

**Quine (QA)**
- What coverage gap let the issue through, or let it recur?
- Which test or check costs were one-time, and which are paid every session? Prefer a check in code or a command over added prose, because prose is paid on every load.
- What testing practice would have caught it earlier and should become standard?

**Eiko (design)**
- Were there user-facing failures that failed silently (a hung stream, an empty state)?
- What error-feedback patterns should be standardized?
- Which costs were one-time, and which are paid every session? Prefer a component or check over added guidance prose, because prose is paid on every load.

**Occam (process)**
- What governance rules emerged (e.g. "3+ sequential fixes should trigger architectural review")?
- Should any recommendation become a standing project rule?
- Which process costs were one-time, and which are paid every session? Prefer a rule enforced in code or a command over added prose, because prose is paid on every load.

### Phase 4: Cross-reference synthesis

1. **Convergence.** Two or more blind reviewers flagging the same underlying issue is real corroboration; weight it above any single finding.
2. **Rank by impact:** which changes prevent the most future rework?
3. **Top 3 actions.** For each: what to change, where (file path or policy), who benefits, expected impact.
4. **Divergence.** Where reviewers disagreed is a decision for the human.

### Phase 4.5: Verify applicability (required)

Before presenting the actions, check every action that names a file against that file's current state. Another session or lane may have already applied it.

1. Read the target (or grep for the key phrase or rule the change would add).
2. Classify: **Missing** (keep), **Already applied** (move to its own list with a `file:line` pointer), or **Partially applied** (keep only the missing parts).
3. If the target does not exist, confirm that, and grep for near-neighbor wording that would make the new section redundant.

If every action is already applied, say so; "nothing to do" is a good outcome.

### Phase 5: Route the findings

**Write the entry; file nothing by default.** The retro-log entry is the output. File an issue only when:

- **(a) Recurrence:** at least two earlier entries in your retro log describe the same failure. Cite them by filename in the issue.
- **(b) Severity:** the outcome was data loss, a secret exposure, or a personal-data exposure.

File **at most two issues per retro**; if more qualify, file the two highest-impact and list the rest in the entry. Reading your own log for recurrence replaces a separate corpus-review pass. Everything else stays in the entry for a later reader to find.

When an issue is warranted, file it in the repo the fix would touch (code, tests, or config of a specific repo go in that repo; skills and project-wide rules go in your config repo). Include the evidence, the proposed change, the affected path, and a **Decision needed** section.

**Never apply a skill edit without a person's yes.** If a human is present, ask whether to draft the proposed changes and whether to confirm the entry; apply only what they approve. If none is present (a container, a scheduled run, or you cannot get an answer from `AskUserQuestion`), apply nothing: record each proposed change in the entry. When in doubt, treat the session as unattended.

If several retros could run at once in the same checkout, do not edit skill files from more than one; the others record proposals in their entries instead.

### Producer output: write the session entry

Whatever Phase 5 did, finish by writing a markdown file with YAML frontmatter to your retro log. Capture: what was attempted, the grounded findings from Phase 1b, each seated reviewer's findings, the synthesis, and what was routed where (including any issue filed and which of (a) or (b) justified it).

Type **every finding** `prose | wrapper | gate`:

- `prose` — the fix is guidance a reader must remember and follow.
- `wrapper` — the fix is a command or script that does the right thing by default.
- `gate` — the fix is a check that blocks the wrong thing.

A `gate` or `wrapper` finding also records `identified-at` (now) and leaves `landed-at` unset until the guard merges; that gap measures how long a known defect stays unguarded.

## Output format

```
## Session Retrospective: [Session Topic]

### Session Summary
- Repo(s): [list]
- What was attempted: [1-2 lines]
- Grounded moments reviewed: N
- Panel: [seated reviewers]

### [Reviewer] (one section per SEATED reviewer only)
[2-3 key findings with evidence references]

### Synthesis: Top N Actions (Missing — verified against current files)
1. [Action] — [Where] — [Impact] — type: prose|wrapper|gate
   (gate/wrapper only: identified-at: [timestamp], landed-at: TBD)

### Already Applied (verified)
- [Action] — [file:line evidence]

### Divergence Points
[Where reviewers disagreed — needs human decision]

### Routed
[Issues filed (max 2, with reason (a) or (b)); proposals left in this entry]
```

## Interaction rules

- Present findings, not process descriptions. Lead with insights.
- Quote specific evidence by repo and ref.
- Synthesis names concrete file paths or policy locations, not abstract advice.
- One question at a time to the user.

---

*Part of [kromatic-dev-stack](https://github.com/Kromatic-Innovation/kromatic-dev-stack) by [Kromatic](https://kromatic.com). Questions on this development stack, how to use it, or how to integrate it with your team — reach us at [kromatic.com/contact-us](https://kromatic.com/contact-us).*
