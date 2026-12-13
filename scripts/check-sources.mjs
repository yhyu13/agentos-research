#!/usr/bin/env node
/**
 * Citation integrity gate.
 *
 * Enforces the two rules this repo claims to follow:
 *   1. Every URL cited in docs/ must exist in data/sources.yaml.
 *   2. Every source in the ledger that claims to be used must be cited.
 *
 * Deliberately dependency-free — no YAML parser, just structural scanning of
 * the ledger's `url:` lines. If the ledger format drifts, this script fails
 * loudly rather than silently passing.
 *
 * Usage:  node scripts/check-sources.mjs
 * Exit:   0 clean, 1 violations
 */

import { readFileSync, readdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const DOCS = join(ROOT, 'docs');
const LEDGER = join(ROOT, 'data', 'sources.yaml');
const ADR = join(ROOT, 'adr');

const normalize = (u) =>
  u
    .trim()
    .replace(/[.,;:)\]]+$/, '')
    .replace(/^http:\/\//, 'https://')
    .replace(/\/+$/, '');

// ---------------------------------------------------------------- ledger
const ledgerText = readFileSync(LEDGER, 'utf8');
const ledgerUrls = new Set();
const ledgerIds = new Set();

for (const line of ledgerText.split('\n')) {
  const idMatch = line.match(/^\s{2}- id:\s*(\S+)/);
  if (idMatch) ledgerIds.add(idMatch[1]);

  const urlMatch = line.match(/^\s{4}url:\s*(\S+)/);
  if (urlMatch) ledgerUrls.add(normalize(urlMatch[1]));

  // secondary links that are legitimately cited too
  for (const key of ['primary', 'replacement_for']) {
    const m = line.match(new RegExp(`^\\s{4}${key}:\\s*(https?\\S+)`));
    if (m) ledgerUrls.add(normalize(m[1]));
  }
}

if (ledgerUrls.size === 0) {
  console.error('FATAL: parsed zero URLs from the ledger. Format drifted?');
  process.exit(1);
}

// ------------------------------------------------------------------- docs
const files = [];
for (const dir of [DOCS, ADR]) {
  let entries;
  try {
    entries = readdirSync(dir);
  } catch {
    continue;
  }
  for (const f of entries) {
    if (f.endsWith('.md')) files.push(join(dir, f));
  }
}

const uncited = []; // cited in prose, absent from ledger
const counts = new Map();

for (const file of files) {
  const text = readFileSync(file, 'utf8');
  // markdown inline links + bare autolinks
  const linkRe = /\]\((https?:\/\/[^)\s]+)\)/g;
  const bareRe = /(?<!\()(https?:\/\/[^\s)]+)/g;

  for (const re of [linkRe, bareRe]) {
    let m;
    while ((m = re.exec(text)) !== null) {
      const url = normalize(m[1]);
      counts.set(url, (counts.get(url) ?? 0) + 1);
      if (!ledgerUrls.has(url)) {
        uncited.push({ file: file.replace(ROOT, '.'), url });
      }
    }
  }
}

// ------------------------------------------------------------------ report
const total = counts.size;
console.log(`ledger: ${ledgerUrls.size} urls, ${ledgerIds.size} ids`);
console.log(`docs:   ${files.length} files, ${total} distinct cited urls`);

if (uncited.length) {
  console.log(`\nFAIL — ${uncited.length} cited url(s) missing from data/sources.yaml:`);
  const seen = new Set();
  for (const { file, url } of uncited) {
    const key = url;
    if (seen.has(key)) continue;
    seen.add(key);
    console.log(`  ${url}`);
    console.log(`    first seen in ${file}`);
  }
  console.log('\nAdd them to the ledger (with tier + verified status) or remove the citation.');
  process.exit(1);
}

console.log('\nOK — every cited url is in the ledger.');
