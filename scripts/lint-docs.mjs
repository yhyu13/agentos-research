#!/usr/bin/env node
/**
 * Repo linter for the research repository.
 *
 * Enforces the editorial rules in docs/00-method.md that are mechanically
 * checkable. Anything not checkable here is a human review item.
 *
 *   node scripts/lint-docs.mjs
 *
 * Rules:
 *   1. No fabricated session ids leaking into prose (e.g. 'dsh-session-20261212'
 *      should only ever appear as a code reference about the bug, never as data).
 *   2. Every chapter has a "What this changes for AgentOS" block.
 *   3. Every chapter ends with an Adopt / Differentiate / Drop triple.
 *   4. Banned marketing vocabulary.
 *   5. Every measured percentage has a citation within the same paragraph.
 */

import { readFileSync, readdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const DOCS = join(ROOT, 'docs');

const MARKETING = [
  'revolutionary',
  'game-changing',
  'game changing',
  'unleash',
  'unleashes',
  'seamless',
  'cutting-edge',
  'world-class',
  'paradigm shift',
  'supercharge',
  'leverage the power',
  'best-in-class',
  'next-generation',
];

const errors = [];
const warnings = [];

const files = readdirSync(DOCS).filter((f) => f.endsWith('.md')).sort();

for (const f of files) {
  const path = join(DOCS, f);
  const text = readFileSync(path, 'utf8');
  const lines = text.split('\n');
  const chapters = /^0[1-5]-/.test(f);

  // rule 4: marketing vocabulary
  for (const word of MARKETING) {
    const re = new RegExp(`\\b${word}\\b`, 'i');
    if (re.test(text)) {
      const line = lines.findIndex((l) => re.test(l)) + 1;
      warnings.push(`${f}:${line}  marketing term "${word}"`);
    }
  }

  // rule 1: fabricated ids used as if they were data
  lines.forEach((l, i) => {
    if (/dsh-session-\d{8}/.test(l) && !/`/.test(l)) {
      warnings.push(`${f}:${i + 1}  session id literal outside code formatting`);
    }
  });

  if (!chapters) continue;

  // rule 2
  if (!/### What this changes for AgentOS/.test(text)) {
    errors.push(`${f}  missing "### What this changes for AgentOS" block`);
  }
  // rule 3
  for (const key of ['**Adopt**', '**Differentiate**', '**Drop**']) {
    if (!text.includes(key)) {
      errors.push(`${f}  decision block missing ${key}`);
    }
  }

  // rule 5: percentages need a citation in the same paragraph, or — for list
  // items and table rows, which inherit the context of the block they sit in —
  // within the enclosing block. A fixed 3-line window produces false positives
  // on prose that cites once and then reasons for six sentences, which is
  // correct style, not an omission.
  const blocks = [];
  {
    let cur = { start: 0, lines: [] };
    lines.forEach((l, i) => {
      if (l.trim() === '') {
        if (cur.lines.length) blocks.push({ ...cur, end: i });
        cur = { start: i + 1, lines: [] };
      } else {
        cur.lines.push({ text: l, i });
      }
    });
    if (cur.lines.length) blocks.push({ ...cur, end: lines.length });
  }
  // merge consecutive list-item blocks into one list block so a bullet list
  // counts as a single unit
  const merged = [];
  for (const b of blocks) {
    const isItem = (t) => /^[-*|]\s|^\d+\.\s/.test(t.trim());
    const prev = merged[merged.length - 1];
    if (prev && b.lines.every((l) => isItem(l.text)) && prev.allItems) {
      prev.lines.push(...b.lines);
      prev.end = b.end;
    } else {
      merged.push({ ...b, allItems: b.lines.every((l) => isItem(l.text)) });
    }
  }

  for (const b of merged) {
    for (const { text: l, i } of b.lines) {
      if (!/\d+\s?%|\+\d+%|−\d+%|-\d+%/.test(l)) continue;
      if (/^#|^\||^>|```/.test(l.trim())) continue;
      const window = b.lines.map((x) => x.text).join(' ');
      if (!/\]\(https?:\/\//.test(window) && !/\]\(\.\.\//.test(window)) {
        warnings.push(`${f}:${i + 1}  percentage without a citation in its block: ${l.trim().slice(0, 80)}`);
      }
    }
  }
}

// ------------------------------------------------------------------ report
const n = files.length;
console.log(`lint: ${n} file(s) in docs/`);

if (warnings.length) {
  console.log(`\n${warnings.length} warning(s):`);
  for (const w of warnings) console.log('  warn  ' + w);
}

if (errors.length) {
  console.log(`\n${errors.length} error(s):`);
  for (const e of errors) console.log('  ERROR ' + e);
  process.exit(1);
}

console.log('\nOK — no blocking issues.');
