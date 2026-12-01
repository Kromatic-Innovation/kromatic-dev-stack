# Installing

The short version is in the [README](README.md): paste the Quickstart prompt to your coding agent and let `harness-adopt` walk you through it. This document is the detail behind that.

## Prerequisites

Check these before you start:

- [ ] **Claude Code, with subagents.** This is the agent the skills are tested with. Occam's dispatch and Retro's reviewer panel assume it can spawn subagents.
- [ ] **`git`.**
- [ ] **`gh`, authenticated** (`gh auth status`). Issues, pull requests, labels, and CI checks all go through it.
- [ ] **Node 18+** (`node --version`; CI runs Node 22). Quine's findings log and the repo checks (`node scripts/check-bundle.mjs`) run on it.
- [ ] **The stacks the TDD skills assume**: Python/FastAPI (pytest) for backend and React/Next.js for frontend. Other stacks work, but you will edit `tdd-test-writer` and `tdd-implementation`.

## The guided install (recommended)

Paste this prompt into your agent. It clones the repo itself, and `harness-adopt` is read from the clone, so nothing needs to be installed first:

```
Please set up the kromatic-dev-stack for me. First, run:
git clone --branch main https://github.com/Kromatic-Innovation/kromatic-dev-stack
Then read README.md, INSTALL.md, and ASSUMPTIONS.md in the clone, read
`skills/harness-adopt/SKILL.md` from the clone and follow it: assess how my
team already works, tell me which roles are worth installing and which to
skip, and install only the ones I approve — adapted to my conventions. Ask me
before each one.
```

`harness-adopt` runs in two phases.

**Phase 1 — Assess.** Reads your existing skills, your `CLAUDE.md` / `AGENTS.md`, your branching model, your label vocabulary, and whether anything automated watches your repositories. Reports per role, for all twelve skills (the seven personas and the five supporting ones): install as-is, install with edits, merge with something you already have, supersede it, or skip.

**Phase 2 — Apply.** Installs only what you approved, one role per confirmation, rewriting each to match your conventions rather than dropping ours on top of yours. It sets up the infrastructure Quine and Retro need (below), and finishes by searching the installed skills for references to skill names that are not installed, reporting each one.

It is biased toward recommending *fewer* installs than more. A solo developer on a single-branch repository does not need all of them, and it will say so.

## Manual install

These are [Claude Code skills](https://docs.claude.com/en/docs/claude-code/skills) — folders of markdown. Copy the ones you want:

```bash
cp -R kromatic-dev-stack/skills/<name> ~/.claude/skills/
```

For a single project rather than globally, copy into `<your-repo>/.claude/skills/` instead.

Then invoke a persona by name — `/perlman`, `/occam`, `/dorothy` — or let your agent route to them. Releases are tagged, so you can install from a specific tag (`git checkout <tag>` in your clone) instead of the moving default branch.

## What to install first

Don't install all twelve on day one — that's a dozen unfamiliar processes at once. But "start with one" isn't right either, because the roles are not equally independent.

**The reviewers stand alone.** `/quine`, `/zaha`, `/eiko`, and `/aristotle` attach to work that already exists — a diff, a pull request, a shipped change. Each produces a complete result by itself and hands its findings to you if no orchestrator is installed. **Any one of these is a safe first install.**

**The build loop is a set of seven.** `/perlman` files work through `propose-issue` and ends by design with "scope is locked, handing off to Occam." Occam never implements anything itself — it dispatches `tdd-test-writer` (RED) and `tdd-implementation` (GREEN) through Dorothy, and its closeout blocks until `retro` has run. Install **perlman, occam, dorothy, propose-issue, tdd-test-writer, tdd-implementation, and retro** together, or the chain stops at a skill that isn't there — and it stops *silently*, because a handoff to a missing skill just doesn't happen.

`harness-adopt` is the eighth skill you may want, once, to do the install; it is not part of the loop.

A reasonable sequence: one reviewer first, then the build loop as a unit once the gate model feels familiar.

## Two skills need infrastructure you supply

Everything here runs on its own except these, which depend on things a bundle of markdown cannot ship. `harness-adopt` raises both during Phase 2.

- **`/quine`** — its findings log posts a review record to the pull request, which needs a comment-posting script of your own (set `GH_COMMENT_POST`; see `skills/quine/SKILL.md`). Without it the review still runs and prints its findings; only the durable record on the PR is lost.
- **`/retro`** — its multi-reviewer phase dispatches to personas registered as subagents in your own `.claude/agents/`, and it writes entries to a retro log location you choose. Without those, Retro runs its panel single-threaded, one persona at a time, and you file the output wherever you keep decisions. `harness-adopt` can create stub `.claude/agents/<persona>.md` files for the personas you have installed.

Neither fails silently. Both say what is missing.

## Smoke test

After installing, run one check per role. A working result is described after each.

| Role | Try | A working result |
|---|---|---|
| Perlman | `/perlman` with a one-line feature idea | It asks who it is for and what happens if you do not build it, proposes a smallest slice with an explicit not-in-scope list, then stops at a scope lock and hands off to Occam |
| Occam | `/occam` with a small, clear task | It states a complexity assessment and drafts an issue graph for your confirmation before dispatching anything; it does not write code itself |
| Zaha | `/zaha` on a change that crosses a module boundary | Structural boundaries and a root-cause-versus-symptom verdict, handed to you if no orchestrator is installed |
| Eiko | `/eiko` on a screen or API surface | A specification covering empty, loading, and error states, not just the happy path |
| Dorothy | `/dorothy` on a small, already-scoped issue | A failing test first (RED), then the implementation (GREEN), then a pull request |
| Quine | `/quine` on a small open PR | A ranked findings list; with `GH_COMMENT_POST` set the findings log also lands on the PR, without it the block prints to the terminal with a warning |
| Aristotle | `/aristotle` with a metric question | A success metric with a failure threshold, data source, and denominator |

The supporting skills are exercised by the build loop: `propose-issue` runs when Perlman or Occam files an issue (one body with exactly one priority label), `tdd-test-writer` and `tdd-implementation` run as Dorothy's RED and GREEN phases, and `retro` runs at Occam's closeout (or `/retro` directly) and writes an entry to your retro log.

If a command is not found, the folder is in the wrong place or its `name:` does not match the folder name. To list references to bundle skills you have not installed (the same check `harness-adopt` runs at the end), from your skills directory:

```bash
for n in aristotle dorothy eiko harness-adopt occam perlman propose-issue quine retro tdd-implementation tdd-test-writer zaha; do
  [ -d "$n" ] || grep -rnwE --include='*.md' --exclude-dir=harness-adopt "$n" . | sed "s/^/MISSING $n: /"
done
```

No output means every handoff resolves.

## Updating and uninstalling

**Uninstall** a skill by removing its folder (and any references to it from the others — `harness-adopt` finds them):

```bash
rm -r ~/.claude/skills/<name>
```

**Update.** Releases are tagged. To move to a new release while keeping your local edits:

```bash
cd kromatic-dev-stack && git fetch --tags
tmp=$(mktemp -d)
# 1. Save your edits: diff your installed copy against the tag you installed from
git archive <old-tag> skills/<name> | tar -x -C "$tmp" && mv "$tmp/skills/<name>" "$tmp/a"
cp -R ~/.claude/skills/<name> "$tmp/b"
(cd "$tmp" && diff -ruN a b) > ~/<name>-local.patch
# 2. Install the new release
git archive <new-tag> skills/<name> | tar -x -C "$tmp"
rm -r ~/.claude/skills/<name> && cp -R "$tmp/skills/<name>" ~/.claude/skills/<name>
# 3. Re-apply your edits
patch -p1 -d ~/.claude/skills/<name> --dry-run < ~/<name>-local.patch
```

Run the `patch` without `--dry-run` once the dry run is clean; rejected hunks mean the release changed the lines you edited, so redo those by hand.

## Assumptions to check

The skills carry conventions you may not share — a `develop` → `staging` → `main` promotion path, MoSCoW priority labels, GitHub Issues as the system of record, and a few platform assumptions. Every one of them is listed in **[ASSUMPTIONS.md](ASSUMPTIONS.md)** with what breaks if it doesn't hold and what to change instead.

The single biggest fork is whether anything automated watches your repositories. If nothing does, a whole family of rules — repository locking, handoff races, the "ready label is a dispatch" rule — is inert, and following it teaches ceremony that protects nothing. `harness-adopt` checks this and strips those rules on install.

## Renaming the personas

The names are a convention. If you'd rather have `/pm` and `/architect`, or your own scheme, rename them — but each rename touches three things plus references:

1. the skill folder name
2. the `name:` field in the skill's frontmatter
3. every reference to it in the other installed personas (Occam alone names all six others)

Do all of them in one pass and check for stragglers afterward. A half-renamed persona produces a handoff that silently goes nowhere. `harness-adopt` handles this if you ask it to rename at install time.

---

For questions on this development stack, how to use it, or how to integrate it with your team, reach Kromatic at [kromatic.com/contact-us](https://kromatic.com/contact-us).
