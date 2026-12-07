// Run: node --test scripts/*.test.mjs
// Guards the CI workflow that produces the required `CI Required` check.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const ci = readFileSync(join(root, '.github/workflows/ci.yml'), 'utf8');

// The top-level `on:` block: from `on:` to the next unindented key.
function onBlock(text) {
  const m = text.match(/^on:\n((?:[ \t]+.*\n|[ \t]*#.*\n|\n)*)/m);
  assert.ok(m, 'ci.yml has a top-level on: block');
  return m[1].split('\n').filter((l) => !/^\s*#/.test(l)).join('\n');
}

test('ci.yml produces the CI Required check', () => {
  assert.match(ci, /^\s+name: CI Required\s*$/m);
});

test('ci.yml triggers on merge_group checks_requested', () => {
  const on = onBlock(ci);
  assert.match(on, /^ {2}merge_group:\s*\n {4}types: \[checks_requested\]/m);
});

test('ci.yml still triggers on pull_request and push', () => {
  const on = onBlock(ci);
  assert.match(on, /^ {2}pull_request:/m);
  assert.match(on, /^ {2}push:/m);
});

test('no step reads PR-only context without a merge_group guard', () => {
  // Any line using PR-only context must sit in a step guarded by
  // `if: github.event_name != 'merge_group'`.
  const prOnly = /github\.head_ref|github\.base_ref|github\.event\.pull_request/;
  const steps = ci.split(/\n(?=\s+- (?:name|uses|run):)/);
  for (const step of steps) {
    if (prOnly.test(step)) {
      assert.match(step, /if: .*github\.event_name != 'merge_group'/, `unguarded PR-only step:\n${step}`);
    }
  }
});

test('no concurrency group is keyed on PR-only context', () => {
  const groups = [...ci.matchAll(/^\s+group:\s*(.*)$/gm)].map((m) => m[1]);
  for (const g of groups) {
    assert.doesNotMatch(g, /github\.head_ref|pull_request\.number|github\.event\.number/, `unsafe concurrency group: ${g}`);
  }
});

test('ci.yml can be dispatched by the promotion workflow', () => {
  assert.match(onBlock(ci), /^ {2}workflow_dispatch:/m);
});

test('promote-main.yml is workflow_dispatch-only and gates on CI Required', () => {
  const promote = readFileSync(join(root, '.github/workflows/promote-main.yml'), 'utf8');
  const triggers = [...onBlock(promote).matchAll(/^ {2}([a-z_]+):/gm)].map((m) => m[1]);
  assert.deepEqual(triggers, ['workflow_dispatch']);
  assert.match(promote, /select\(\.name == "CI Required"\)/);
  // Promotes develop to main only.
  assert.match(promote, /\$SOURCE_BRANCH" != "develop"/);
  assert.match(promote, /\$TARGET_BRANCH" != "main"/);
});
