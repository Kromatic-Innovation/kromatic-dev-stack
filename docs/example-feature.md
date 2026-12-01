# Worked example: one feature through every role and gate

This follows one small, invented feature through the process described in the
[README](../README.md#the-process). The product is "Ledgerly", a made-up
invoicing SaaS, and the feature is **CSV export of invoices**. Every artifact
below is an excerpt, trimmed to show its shape. Nothing here is a real client or
repository.

Gate names and numbers are the ones in `skills/occam/SKILL.md`.

## 1. Perlman: challenge and scope lock (human gate)

The request arrives as "add CSV export to the invoices page." Perlman does not
accept that framing. It asks who the user is, what changes for them, and what
happens if nothing is built, then challenges the riskiest assumption one
question at a time. The riskiest assumption: a flat CSV is enough for bookkeepers who re-key
invoices into accounting software by hand.

Perlman files the larger vision (scheduled exports, accounting-tool sync) as an
`epic` issue so it is not lost, then produces the scope lock summary.

```markdown
## Scope Lock

### User story
A bookkeeper downloads all invoices for a date range as one CSV file.

### MVP slice
One "Export CSV" button; exports the filtered invoices, one row per invoice.

### NOT building
Scheduled exports, line-item rows, XLSX, accounting-tool sync, email delivery.

### Vision epics filed
Issue 31: "Automated invoice exports" (label: epic). Not labelled ready.

### Kill criteria
Fewer than 5% of accounts use the export within 30 days.
```

**Human gate: scope lock.** A person reads this and agrees (or edits it) before
anything proceeds. This is the cheapest place to change your mind. Autonomous mode
skips the person (the written spec stands in); see the README.

## 2. Occam: issue graph and one lane brief (Gates 1-3)

At Gate 1 Occam classifies the request `clear` (one repo, one area). At
**Gate 2 — Issue-graph gate** it drafts the graph with `propose-issue`. The graph
is a single issue, so there are no `blocked_by` edges. In attended mode Occam
shows the draft and gets confirmation before creating it.

```markdown
Title: Add CSV export to the invoices page
Labels: moscow:should, feature, ready

## Problem
Bookkeepers re-key invoices by hand. The invoices page has no export.

## Plan
One export action on the invoices page, backed by one new endpoint.

## Acceptance criteria
- [ ] "Export CSV" downloads the invoices matching the current filters
- [ ] A customer name containing a comma, quote or newline round-trips intact
- [ ] An account with zero matching invoices gets a header-only file
- [ ] Verified by driving the download in a local run, not only by unit tests

## Out of scope
Scheduled exports, line items, XLSX, accounting-tool sync (see issue 31).
```

Exactly one MoSCoW label and one type label, with `ready` applied last.

**Gate 3 — Fanout execution gate** requires a dispatch brief for every
implementation lane, even a single-repo one. The contract is in
`skills/occam/dispatch-briefs.md`.

```markdown
target_repo: example-org/ledgerly
Issue: 42 (Add CSV export to the invoices page)
Skill: dorothy
CLOSURE-MODE: STOP-AT-PR   (declared, because Quine reviews before merge)
Brief:
- Implement the acceptance criteria on issue 42, outside-in: write the failing
  export test first, then implement.
- Open a draft PR with `gh pr create --draft --base develop`. Do NOT enable
  auto-merge. After creating the PR, report the PR URL and one CI snapshot,
  then exit. No background pollers.
- Completion report must say how the download was observed (driven locally,
  or why not) and what was not checked.
```

## 3. Zaha and Eiko: only if warranted

**Zaha is skipped.** Its Specify mode fires only when the request is classified
`unclear/high-complexity`, or the work crosses a module boundary, touches a
schema or migration, adds a cross-service call path, or raises a repo-split
question (`skills/zaha/SKILL.md`). This change is one endpoint and one button in
one module, with no schema change. Occam records "Zaha Specify: not triggered"
and moves on.

**Eiko runs.** Its rule is to use it for any experience-facing change and skip
backend-only work. A button and a downloaded file have a human user, so Occam
dispatches Eiko before implementation to define the intent, including the states
teams forget: empty (header-only file with a notice), loading (button disabled
while preparing), and error (a message with a retry, not a silent failure). Those
states are added to the brief for Dorothy.

## 4. Dorothy: the PR, and checks green

Dorothy writes the failing test first, implements, runs lint and typecheck, and
opens a **draft** PR against `develop`.

```markdown
## Add CSV export to the invoices page

Implements issue 42.

- New `GET /invoices/export` endpoint streams RFC 4180 CSV
- "Export CSV" button on the invoices page, with loading and error states

Closes #42

Verified by: ran the app locally, exported with a filter applied, opened the
file in a spreadsheet. Not checked: files over 50,000 rows.
```

**Gate: checks green.** Branch CI (D1 in Occam's Gate 5) must pass before Quine's
findings are acted on. No review starts on a red build. If CI is red, Dorothy
fixes and pushes; Quine is not asked to review broken work.

## 5. Quine: ranked findings

Quine reviews the draft, read-only, and ranks by blast radius. Its findings go to
the PR through `skills/quine/bin/log-findings.mjs` in the terse
`severity | file[:line] | description` register (Quine's own severities are
`must`, `should` and `could`):

```markdown
<!-- quine-findings v1 -->
must   | src/invoices/export.ts:41  | cell values starting with = + - @ are written raw (spreadsheet formula injection)
should | src/invoices/export.ts:18  | whole result set built in memory before streaming
could  | tests/export.test.ts       | no test for a customer name containing a newline
could  | src/invoices/ExportButton.tsx | button label is not translated
```

Quine does not decide what gets fixed; Occam does.

## 6. Occam: triage (Gate 4)

**Gate 4 — QA triage gate** classifies each finding with MoSCoW, with a reason;
Occam's class can differ from Quine's severity.
`must` blocks merge; `should` is fixed in the PR if low-effort, otherwise
becomes a follow-up issue; `could` becomes a follow-up issue; `wont` is
dismissed with a rationale. Occam also applies the fix-now versus follow-up rule
in `skills/occam/qa-triage.md`: user-facing work is fixed now.

```markdown
Triage of PR 43 (Quine, 4 findings)
1. must   -> fix in this PR. Exported by users into spreadsheets; injection risk.
2. should -> fix in this PR. User-facing (large exports would time out), and the
             file is already open.
3. could  -> follow-up issue, moscow:could, newline test. Non-user-facing.
4. wont   -> dismissed: translation is out of scope for issue 42, and the
             rest of the page is untranslated too.
Re-run Quine: no (one small must-fix).
```

Dorothy implements items 1 and 2 and pushes. Merge to `develop` is **not** a
human gate: once checks, comments and verify-by-running pass, Occam merges and
promotes to staging on its own (Gate 5, D1 through D4).

## 7. Verify by running

Before merge, the change is driven, not just tested
(`skills/occam/verify-by-running.md`). This feature has a runtime surface and is
cheaply drivable, so observation is the expected default. The completion report
records:

```markdown
verified_by: ran the app locally; exported 3 invoices with the status filter
set to "paid"; the file opened with correct quoting. A customer named
`=SUM(A1)` came out as text. Staging export repeated after promotion.
Not checked: exports over 50,000 rows.
```

A green test suite does not satisfy this gate.

## 8. Production promotion (human gate)

Staging is green (D4), so the change sits on `staging`. **Gate 6 — Production
routine (Human-gated)** runs only on explicit human approval to promote to `main`.
Occam asks; a person says yes; only then does it promote. Ledgerly is a
user-facing product repo, so it has no standing promotion authority. Occam does
not call the feature live until the production deploy and its post-deploy E2E
check both pass. Occam's Gate 7 closeout and retro follow.

This is the second and last human gate. Merge to `develop` was not one.

## 9. Aristotle: metric before shipping, readout after

Aristotle fixed the measure before step 8, so that nobody picks what "working"
means after seeing numbers. The fields come from
`skills/aristotle/references/metric-contract.md`:

```markdown
metric: accounts that exported / accounts that viewed the invoices page
numerator: unique accounts with at least one export
denominator: unique accounts that viewed the invoices page
data_source: product analytics event "invoice_export_clicked"
window: 30 days after production deploy
failure_threshold: 0.05 (at or below 5% counts as failed; matches the kill criteria)
```

The readout comes after the window closes. Suppose 61 of 480 accounts exported
(12.7%). That is above the 5% failure threshold, so the riskiest assumption held
and issue 31 (automated exports) is worth a product conversation. Had the rate
been 3%, the readout would recommend the kill criteria from Perlman's scope lock.
The loop then closes: what Aristotle learns becomes Perlman's next question.
