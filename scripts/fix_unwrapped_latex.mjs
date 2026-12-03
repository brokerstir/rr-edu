#!/usr/bin/env node

/**
 * scripts/fix_unwrapped_latex.mjs
 *
 * Repairs broken/unbalanced `$` delimiters and wraps bare LaTeX commands
 * outside `$ ... $` across `question_text`, `subparts[].stem`, and
 * `subparts[].final_answer` for a given course (and optional topic number).
 *
 * Usage:
 *   node scripts/fix_unwrapped_latex.mjs <courseId> [topicNumber] [--dry-run | --apply]
 *
 * Examples:
 *   node scripts/fix_unwrapped_latex.mjs ib_math_ai_sl 2 --dry-run
 *   node scripts/fix_unwrapped_latex.mjs ib_math_ai_sl 2 --apply
 *   node scripts/fix_unwrapped_latex.mjs ib_math_ai_sl --apply
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, '..');

// Bare LaTeX tokens that should never appear outside `$ ... $`
const BARE_LATEX_RE =
  /\\(?:mathbb|mathcal|mathrm|mathbf|text|frac|dfrac|tfrac|sqrt|left|right|mid|le|leq|ge|geq|neq|approx|equiv|sim|propto|infty|in|notin|subset|subseteq|cup|cap|emptyset|forall|exists|pm|mp|times|div|cdot|circ|deg|angle|triangle|perp|parallel|sin|cos|tan|csc|sec|cot|arcsin|arccos|arctan|ln|log|exp|lim|sum|prod|int|alpha|beta|gamma|delta|theta|lambda|mu|pi|sigma|phi|omega|Delta|Theta|Sigma|Omega|\{|\})/;

/**
 * Splits a string into alternating outside-math / inside-math segments
 * respecting escaped `\$`.
 */
function tokenizeMathSegments(str) {
  const segments = [];
  let buf = '';
  let inMath = false;

  for (let i = 0; i < str.length; i++) {
    const ch = str[i];
    const prev = i > 0 ? str[i - 1] : '';

    if (ch === '$' && prev !== '\\') {
      // Handle `$$` display math delimiter if balanced
      if (str[i + 1] === '$') {
        segments.push({ type: inMath ? 'math' : 'text', value: buf, delim: '$$' });
        buf = '';
        inMath = !inMath;
        i++;
        continue;
      }
      segments.push({ type: inMath ? 'math' : 'text', value: buf, delim: '$' });
      buf = '';
      inMath = !inMath;
    } else {
      buf += ch;
    }
  }

  segments.push({ type: inMath ? 'unclosed_math' : 'text', value: buf, delim: '$' });
  return segments;
}

/**
 * Wraps mathematical spans containing bare LaTeX commands inside a plain-text
 * segment while leaving English words/labels (e.g. "Domain:", "Range:", "or") outside.
 */
function wrapBareLatexInTextSegment(text) {
  if (!BARE_LATEX_RE.test(text)) return text;

  // Split around common prose separators/labels while keeping delimiters
  // e.g. "Domain: \{x \mid x \in \mathbb{R}\}, Range: \{y \mid y > 1\}"
  const parts = text.split(/(\b(?:Domain|Range|or|and|where|for|when|if|since|hence|therefore|thus)\b\s*:?\s*|,\s+(?=[A-Za-z]{2,}\s*:))/g);

  return parts
    .map((part) => {
      if (!part || !BARE_LATEX_RE.test(part)) return part;

      // Preserve leading/trailing whitespace and trailing sentence punctuation outside `$ ... $`
      const m = part.match(/^(\s*)(.*?)([.,;:]?\s*)$/);
      if (!m) return `$${part.trim()}$`;
      const [, lead, core, trail] = m;
      if (!core) return part;
      return `${lead}$${core}$${trail}`;
    })
    .join('');
}

/**
 * Normalizes and repairs `$` wrappers and bare LaTeX in a single field string.
 */
export function repairLatexField(raw) {
  if (typeof raw !== 'string' || !raw.trim()) return raw;

  let s = raw;

  // 1. Fix double-wrapped `$Text: $math$$` -> `Text: $math$`
  if (s.startsWith('$') && !s.startsWith('$$') && s.endsWith('$$')) {
    const inner = s.slice(1, -1);
    const unescapedDollars = (inner.match(/(?<!\\)\$/g) || []).length;
    if (unescapedDollars >= 2 && unescapedDollars % 2 === 0) {
      s = inner;
    }
  }

  // 2. Strip orphan trailing `$$` when there is no opening `$$`
  if (s.endsWith('$$') && !s.slice(0, -2).includes('$$')) {
    s = s.slice(0, -2);
  }

  // 3. Strip orphan leading `$$` when there is no closing `$$`
  if (s.startsWith('$$') && !s.slice(2).includes('$$')) {
    s = s.slice(2);
  }

  // 4. Tokenize into math vs. text segments and check balance
  const segments = tokenizeMathSegments(s);
  const hasUnclosed = segments.some((seg) => seg.type === 'unclosed_math');

  if (hasUnclosed) {
    // Reconstruct cleanly: treat the unclosed tail as plain text so bare LaTeX gets properly paired
    let rebuilt = '';
    for (let i = 0; i < segments.length; i++) {
      const seg = segments[i];
      if (seg.type === 'text') {
        rebuilt += wrapBareLatexInTextSegment(seg.value);
      } else if (seg.type === 'math') {
        rebuilt += `${seg.delim}${seg.value}${seg.delim}`;
      } else {
        // Unclosed trailing segment: drop the stray `$` and wrap bare LaTeX cleanly
        rebuilt += wrapBareLatexInTextSegment(seg.value);
      }
    }
    return rebuilt;
  }

  // 5. All `$` pairs are balanced—wrap any bare LaTeX sitting in `text` segments
  return segments
    .map((seg) => {
      if (seg.type === 'math') {
        return `${seg.delim}${seg.value}${seg.delim}`;
      }
      return wrapBareLatexInTextSegment(seg.value);
    })
    .join('');
}

function repairQuestionObject(q) {
  const diffs = [];
  const next = structuredClone(q);

  if (typeof next.question_text === 'string') {
    const fixed = repairLatexField(next.question_text);
    if (fixed !== next.question_text) {
      diffs.push({ field: 'question_text', before: next.question_text, after: fixed });
      next.question_text = fixed;
    }
  }

  if (Array.isArray(next.subparts)) {
    next.subparts = next.subparts.map((sp) => {
      const spCopy = { ...sp };
      const label = spCopy.subpart ? `[${spCopy.subpart}]` : '[main]';

      for (const key of ['stem', 'final_answer']) {
        if (typeof spCopy[key] === 'string') {
          const fixed = repairLatexField(spCopy[key]);
          if (fixed !== spCopy[key]) {
            diffs.push({ field: `subparts${label}.${key}`, before: spCopy[key], after: fixed });
            spCopy[key] = fixed;
          }
        }
      }
      return spCopy;
    });
  }

  return { updated: next, diffs };
}

function main() {
  const args = process.argv.slice(2);
  const flags = new Set(args.filter((a) => a.startsWith('--')));
  const positional = args.filter((a) => !a.startsWith('--'));

  if (positional.length === 0) {
    console.error('Usage: node scripts/fix_unwrapped_latex.mjs <courseId> [topicNumber] [--dry-run | --apply]');
    process.exit(1);
  }

  const courseId = positional[0];
  const topicFilter = positional[1] ? Number(positional[1]) : null;
  const apply = flags.has('--apply');

  const courseDir = path.join(REPO_ROOT, 'public', 'data', courseId);
  const questionsDir = path.join(courseDir, 'questions');

  if (!fs.existsSync(questionsDir)) {
    console.error(`Questions directory not found: ${questionsDir}`);
    process.exit(1);
  }

  const files = fs
    .readdirSync(questionsDir)
    .filter((f) => f.endsWith('.json'))
    .filter((f) => (topicFilter ? f.startsWith(`topic_${topicFilter}_`) : true))
    .sort((a, b) => a.localeCompare(b, undefined, { numeric: true }));

  console.log(
    `🔍 Scanning ${files.length} file(s) in ${path.relative(REPO_ROOT, questionsDir)}` +
      (topicFilter ? ` (Topic ${topicFilter})` : '') +
      ` [${apply ? 'APPLY MODE' : 'DRY-RUN MODE'}]...\n`
  );

  let filesChanged = 0;
  let fieldsChanged = 0;
  const touchedTopics = new Set();
  const updatedById = new Map();

  for (const file of files) {
    const fullPath = path.join(questionsDir, file);
    const rawJson = JSON.parse(fs.readFileSync(fullPath, 'utf8'));
    const { updated, diffs } = repairQuestionObject(rawJson);

    if (diffs.length > 0) {
      filesChanged++;
      fieldsChanged += diffs.length;
      updatedById.set(updated.id, updated);
      if (updated.topic_number !== undefined) {
        touchedTopics.add(updated.topic_number);
      }

      console.log(`📄 ${file}`);
      for (const d of diffs) {
        console.log(`   • ${d.field}`);
        console.log(`     - BEFORE: ${d.before}`);
        console.log(`     + AFTER : ${d.after}`);
      }
      console.log('');

      if (apply) {
        fs.writeFileSync(fullPath, JSON.stringify(updated, null, 2) + '\n', 'utf8');
      }
    }
  }

  // Sync updated questions back into topic_<topicNumber>.json bundles
  if (apply && touchedTopics.size > 0) {
    for (const topicNum of touchedTopics) {
      const bundlePath = path.join(courseDir, `topic_${topicNum}.json`);
      if (!fs.existsSync(bundlePath)) continue;

      const bundle = JSON.parse(fs.readFileSync(bundlePath, 'utf8'));
      if (Array.isArray(bundle)) {
        const synced = bundle.map((item) => (updatedById.has(item.id) ? updatedById.get(item.id) : item));
        fs.writeFileSync(bundlePath, JSON.stringify(synced, null, 2) + '\n', 'utf8');
        console.log(`✅ Synced bundle: ${path.relative(REPO_ROOT, bundlePath)}`);
      }
    }
  }

  console.log(
    `\nSummary: ${fieldsChanged} field(s) across ${filesChanged} file(s) ` +
      (apply ? 'updated.' : 'would be updated (re-run with --apply to write changes).')
  );
}

main();