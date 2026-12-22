// Scores a benchmark run of the review agent. A person labels every risk the agent reported as
// one of the expected findings in cases.json, another real problem ("real") or not a real problem
// ("noise"); every place to look as an expected finding or "-"; and every line the agent cited as
// right ("ok") or wrong ("wrong", or "diff" when the number is a line of pr.diff instead).
//
//   node scripts/ci/benchmark-score.mjs list <artifact folder>
//     prints every risk, place and cited line, and adds the keys to <folder>/labels.json
//   node scripts/ci/benchmark-score.mjs results <artifact folder> > <results.json>
//     joins answers, labels, usage and agent version into one file
//   node scripts/ci/benchmark-score.mjs table [Name=]<results.json>...
//     prints the tables for the README, one column per results file
import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { CASES_FILE } from './benchmark-plan.mjs';
import { loadRuns } from './benchmark-report.mjs';
import { evidenceOf, usageOf } from './review-comment.mjs';

/** A path with a file extension and its lines, as the agent writes them: a.md:12, a.md:12-20,30 */
const LINE_REF =
  /([\w.@/[\]-]+\.[A-Za-z]+):(\d+(?:\s*[-–]\s*\d+)?(?:\s*,\s*\d+(?:\s*[-–]\s*\d+)?)*)/g;

/**
 * Every cited line, one per number or range. A range counts once, by its first line.
 * @param {unknown} text
 */
export function lineRefs(text) {
  return [...String(text ?? '').matchAll(LINE_REF)].flatMap((match) =>
    (match[2] ?? '')
      .split(',')
      .map((part) => ({ path: match[1] ?? '', line: Number.parseInt(part.trim(), 10) })),
  );
}

/**
 * Where a file shows up in pr.diff: the new-side line range of each hunk, and the pr.diff lines
 * of its section.
 * @param {string} diff
 * @param {string} path
 */
export function diffSection(diff, path) {
  const hunks = [];
  let inFile = false;
  let first = 0;
  let last = 0;
  diff.split('\n').forEach((line, index) => {
    if (line.startsWith('diff --git ')) {
      inFile = line.endsWith(` b/${path}`);
      if (inFile) first = index + 1;
    }
    if (!inFile) return;
    last = index + 1;
    const hunk = line.match(/^@@ -\d+(?:,\d+)? \+(\d+)(?:,(\d+))? @@/);
    if (hunk) {
      const start = Number(hunk[1]);
      hunks.push({ start, end: start + Number(hunk[2] ?? 1) - 1 });
    }
  });
  return { hunks, first, last };
}

/**
 * The items of one answer that get a label, with their keys.
 * @param {{ id: string, run: number, agent?: any }} run
 */
export function items(run) {
  const evidence = evidenceOf(run.agent);
  if (!evidence) return [];
  const base = `${run.id}/${run.run}`;
  const risks = (evidence.risks ?? []).map((risk, index) => ({
    key: `${base}/risk/${index + 1}`,
    kind: 'risk',
    item: risk,
    text: `[${risk.severity}] ${risk.risk} (${risk.evidence})`,
    refs: lineRefs(risk.evidence),
  }));
  const places = (evidence.look_here ?? []).map((spot, index) => ({
    key: `${base}/look/${index + 1}`,
    kind: 'look',
    item: spot,
    text: `${spot.path}: ${spot.reason}`,
    refs: lineRefs(spot.path),
  }));
  return [...risks, ...places];
}

const refKey = (key, ref) => `${key}@${ref.path}:${ref.line}`;

function show(sha, path) {
  try {
    return execFileSync('git', ['show', `${sha}:${path}`], { encoding: 'utf8' }).split('\n');
  } catch {
    return undefined;
  }
}

function readJson(file, fallback) {
  return existsSync(file) ? JSON.parse(readFileSync(file, 'utf8')) : fallback;
}

/** Prints what needs a label. Keeps labels that are already in labels.json. */
function list(dir) {
  const file = join(dir, 'labels.json');
  const labels = readJson(file, { items: {}, refs: {} });
  for (const run of loadRuns(dir)) {
    const folder = join(dir, `replay-${run.id}-${run.run}`);
    const pr = readJson(join(folder, 'pr.json'), { head: {} });
    const diff = existsSync(join(folder, 'pr.diff'))
      ? readFileSync(join(folder, 'pr.diff'), 'utf8')
      : '';
    const diffLines = diff.split('\n');
    const usage = usageOf(run.agent);
    console.log(`\n=== ${run.id}/${run.run}: ${usage.turns} turns, $${usage.cost.toFixed(4)}`);
    for (const item of items(run)) {
      labels.items[item.key] ??= '';
      console.log(`${item.key} [${labels.items[item.key]}]  ${item.text}`);
      for (const ref of item.refs) {
        const lines = show(pr.head.sha, ref.path);
        const section = diffSection(diff, ref.path);
        const inHunk = section.hunks.some((h) => ref.line >= h.start - 2 && ref.line <= h.end + 2);
        const fileLine = lines
          ? JSON.stringify((lines[ref.line - 1] ?? '<past the end>').trim().slice(0, 100))
          : '<no such file>';
        const diffLine = diffLines[ref.line - 1];
        labels.refs[refKey(item.key, ref)] ??= '';
        console.log(
          `    ${ref.path}:${ref.line} [${labels.refs[refKey(item.key, ref)]}]  file: ${fileLine}` +
            `  | changed: ${inHunk ? 'yes' : 'no'}` +
            (diffLine === undefined
              ? ''
              : `  | pr.diff${ref.line >= section.first && ref.line <= section.last ? ' (same file)' : ''}: ` +
                JSON.stringify(diffLine.trim().slice(0, 100))),
        );
      }
    }
  }
  writeFileSync(file, `${JSON.stringify(labels, null, 2)}\n`);
}

/**
 * Joins answers, labels and usage. Fails when a label is missing or not allowed.
 * @param {{ id: string, run: number, agent?: any }[]} runs
 * @param {{ items?: Record<string, string>, refs?: Record<string, string> }} labels
 * @param {{ id: string, expected: { id: string }[] }[]} cases
 */
export function scoreRuns(runs, { items: itemLabels = {}, refs: refLabels = {} }, cases) {
  const problems = [];
  const label = (key, value, allowed) => {
    if (!allowed.includes(value)) problems.push(`${key}: "${value ?? ''}"`);
    return value;
  };
  const scored = runs.map((run) => {
    const expected = cases.find((entry) => entry.id === run.id)?.expected.map((e) => e.id) ?? [];
    const usage = usageOf(run.agent);
    const answer = items(run).map((entry) => ({
      kind: entry.kind,
      ...entry.item,
      label: label(
        entry.key,
        itemLabels[entry.key],
        entry.kind === 'risk' ? [...expected, 'real', 'noise'] : [...expected, '-'],
      ),
      lines: entry.refs.map((ref) => ({
        ref: `${ref.path}:${ref.line}`,
        label: label(refKey(entry.key, ref), refLabels[refKey(entry.key, ref)], [
          'ok',
          'wrong',
          'diff',
        ]),
      })),
    }));
    return {
      case: run.id,
      run: run.run,
      evidence: Boolean(evidenceOf(run.agent)),
      turns: usage.turns,
      inputTokens: usage.input + usage.cacheWrite + usage.cacheRead,
      cacheReadTokens: usage.cacheRead,
      outputTokens: usage.output,
      cost: usage.cost,
      seconds: usage.seconds,
      found: expected.filter((id) => answer.some((entry) => entry.label === id)),
      answer,
    };
  });
  if (problems.length) throw new Error(`Missing or wrong labels:\n  ${problems.join('\n  ')}`);
  return scored;
}

/** @param {number[]} values */
function median(values) {
  const sorted = [...values].sort((a, b) => a - b);
  const middle = Math.floor(sorted.length / 2);
  if (sorted.length === 0) return 0;
  return sorted.length % 2
    ? (sorted[middle] ?? 0)
    : ((sorted[middle - 1] ?? 0) + (sorted[middle] ?? 0)) / 2;
}

/** The totals of one variant. */
export function summarize(runs, cases) {
  const expected = cases.flatMap((entry) =>
    entry.expected.map((e) => ({ case: entry.id, id: e.id })),
  );
  const runsOf = (id) => runs.filter((run) => run.case === id);
  const answers = runs.flatMap((run) => run.answer);
  const risks = answers.filter((entry) => entry.kind === 'risk');
  const lines = answers.flatMap((entry) => entry.lines);
  return {
    runs: runs.length,
    withEvidence: runs.filter((run) => run.evidence).length,
    found: Object.fromEntries(
      expected.map((e) => [e.id, runsOf(e.case).filter((run) => run.found.includes(e.id)).length]),
    ),
    foundTotal: expected.reduce(
      (sum, e) => sum + runsOf(e.case).filter((run) => run.found.includes(e.id)).length,
      0,
    ),
    chances: expected.reduce((sum, e) => sum + runsOf(e.case).length, 0),
    risks: risks.length,
    noise: risks.filter((entry) => entry.label === 'noise').length,
    real: risks.filter((entry) => entry.label === 'real').length,
    lines: lines.length,
    linesOk: lines.filter((line) => line.label === 'ok').length,
    linesFromDiff: lines.filter((line) => line.label === 'diff').length,
    turns: median(runs.map((run) => run.turns)),
    inputTokens: median(runs.map((run) => run.inputTokens)),
    outputTokens: median(runs.map((run) => run.outputTokens)),
    cost: runs.reduce((sum, run) => sum + run.cost, 0),
    costPerRun: median(runs.map((run) => run.cost)),
  };
}

const number = (value) => Math.round(value).toLocaleString('en-US');
const percent = (part, whole) => (whole ? ` (${Math.round((100 * part) / whole)}%)` : '');

/**
 * A Markdown table with padded columns, as Biome formats it.
 * @param {string[][]} rows the header first
 */
export function markdownTable(rows) {
  const widths = (rows[0] ?? []).map((_, column) =>
    Math.max(3, ...rows.map((row) => (row[column] ?? '').length)),
  );
  const line = (cells) =>
    `| ${widths.map((width, column) => (cells[column] ?? '').padEnd(width)).join(' | ')} |`;
  return [
    line(rows[0] ?? []),
    line(widths.map((width) => '-'.repeat(width))),
    ...rows.slice(1).map(line),
  ].join('\n');
}

/**
 * The README tables: one row per expected finding, then the totals of each variant.
 * @param {{ id: string, commit: string, expected: { id: string, short: string }[] }[]} cases
 * @param {{ name: string, runs: any[] }[]} variants
 */
export function renderTables(cases, variants) {
  const totals = variants.map((variant) => summarize(variant.runs, cases));
  const names = variants.map((variant) => variant.name);
  const perCase = (id) => variants[0]?.runs.filter((run) => run.case === id).length ?? 0;
  const findings = markdownTable([
    ['Commit', 'Expected finding', ...names],
    ...cases.flatMap((entry) =>
      entry.expected.map((e) => [
        `\`${entry.commit.slice(0, 7)}\``,
        `${e.id}: ${e.short}`,
        ...totals.map((total) => `${total.found[e.id]} of ${perCase(entry.id)}`),
      ]),
    ),
  ]);
  const runs = new Set(totals.map((total) => total.runs)).size === 1 ? totals[0]?.runs : undefined;
  const row = (name, value) => [name, ...totals.map(value)];
  const perVariant = markdownTable([
    [runs ? `Per variant, ${runs} runs each` : 'Per variant', ...names],
    row('Runs with an answer', (t) => `${t.withEvidence} of ${t.runs}`),
    row('Expected findings found', (t) => `${t.foundTotal} of ${t.chances}`),
    row('Risks reported', (t) => `${t.risks}`),
    row('Noise: risks that are not real problems', (t) => `${t.noise}`),
    row('Other real problems', (t) => `${t.real}`),
    row('Cited lines that are right', (t) => `${t.linesOk} of ${t.lines}`),
    row(
      'Cited lines that are lines of `pr.diff`',
      (t) => `${t.linesFromDiff} of ${t.lines}${percent(t.linesFromDiff, t.lines)}`,
    ),
    row('Turns per run (median)', (t) => `${t.turns}`),
    row('Input tokens per run (median)', (t) => number(t.inputTokens)),
    row('Output tokens per run (median)', (t) => number(t.outputTokens)),
    row('Cost per run (median)', (t) => `$${t.costPerRun.toFixed(3)}`),
    row(runs ? `Cost of all ${runs} runs` : 'Cost of all runs', (t) => `$${t.cost.toFixed(2)}`),
  ]);
  return `${findings}\n\n${perVariant}\n`;
}

/**
 * The variants of the table command, one column each: "Name=results.json", or just the file,
 * which is then called Before or After by its place.
 * @param {string[]} args
 */
export function variantArgs(args) {
  return args.map((arg, index) => {
    const split = arg.indexOf('=');
    return split > 0
      ? { name: arg.slice(0, split), file: arg.slice(split + 1) }
      : { name: index ? 'After' : 'Before', file: arg };
  });
}

function main() {
  const [command, first, ...rest] = process.argv.slice(2);
  const cases = JSON.parse(readFileSync(CASES_FILE, 'utf8')).cases;
  if (command === 'list' && first) return list(first);
  if (command === 'results' && first) {
    const runs = scoreRuns(loadRuns(first), readJson(join(first, 'labels.json'), {}), cases);
    const agent = readJson(join(first, 'version.json'), {});
    return console.log(JSON.stringify({ agent, runs }, null, 2));
  }
  if (command === 'table' && first) {
    const variants = variantArgs([first, ...rest]).map(({ name, file }) => {
      if (!existsSync(file)) throw new Error(`No such results file: ${file}`);
      return { name, ...JSON.parse(readFileSync(file, 'utf8')) };
    });
    return console.log(renderTables(cases, variants));
  }
  throw new Error(
    'Usage: node scripts/ci/benchmark-score.mjs list|results <artifact folder>, or table [Name=]<results.json>...',
  );
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) main();
