// Sums up one benchmark run of the review agent: a row per replayed commit and run with the
// tokens and cost of the answer, and the version of the agent that ran. Whether an answer found
// the expected problems is judged afterwards, against .github/review-agent/benchmark/cases.json.
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { evidenceOf, failureReason, usageOf } from './review-comment.mjs';

/** The files that make up the agent. Two runs with the same hashes ran the same agent. */
export const AGENT_FILES = [
  '.github/review-agent/prompt.md',
  '.github/review-agent/rules.md',
  '.github/review-agent/evidence.schema.json',
  'scripts/ci/review-agent.sh',
];

const sha256 = (text) =>
  createHash('sha256').update(text.replace(/\r\n/g, '\n')).digest('hex').slice(0, 12);

/** @param {(file: string) => string} read */
export function agentVersion(read) {
  const script = read('scripts/ci/review-agent.sh');
  const pick = (pattern) => script.match(pattern)?.[1] ?? 'unknown';
  return {
    claudeCode: pick(/^CLAUDE_CODE_VERSION=(\S+)$/m),
    model: pick(/--model (\S+)/),
    effort: pick(/--effort (\S+)/),
    files: Object.fromEntries(AGENT_FILES.map((file) => [file, sha256(read(file))])),
  };
}

/** @typedef {{ id: string, run: number, agent?: any, stderr?: string }} Run */

function parse(text) {
  try {
    return text ? JSON.parse(text) : undefined;
  } catch {
    return undefined;
  }
}

/**
 * @param {string} dir the downloaded artifacts, one folder replay-<case>-<run> per run
 * @returns {Run[]}
 */
export function loadRuns(dir) {
  return readdirSync(dir, { withFileTypes: true })
    .flatMap((entry) => {
      const match = entry.isDirectory() ? entry.name.match(/^replay-(.+)-(\d+)$/) : null;
      if (!match?.[1] || !match[2]) return [];
      const read = (name) => {
        const file = join(dir, entry.name, name);
        return existsSync(file) ? readFileSync(file, 'utf8') : undefined;
      };
      return [
        {
          id: match[1],
          run: Number(match[2]),
          agent: parse(read('agent.json')),
          stderr: read('agent.err'),
        },
      ];
    })
    .sort((a, b) => a.id.localeCompare(b.id) || a.run - b.run);
}

const number = (value) => value.toLocaleString('en-US');

/** @param {number[]} values */
function median(values) {
  const sorted = [...values].sort((a, b) => a - b);
  const middle = Math.floor(sorted.length / 2);
  if (sorted.length === 0) return 0;
  return sorted.length % 2
    ? (sorted[middle] ?? 0)
    : ((sorted[middle - 1] ?? 0) + (sorted[middle] ?? 0)) / 2;
}

/**
 * @param {Run[]} runs
 * @param {ReturnType<typeof agentVersion>} [version]
 */
export function renderReport(runs, version) {
  const out = ['## Review agent benchmark', ''];
  if (version) {
    out.push(
      `Agent: Claude Code ${version.claudeCode}, \`${version.model}\`, effort ${version.effort}.`,
      '',
    );
  }
  out.push(
    '| Case | Run | Result | Risks | Turns | Input tokens | Output tokens | Cost | Agent |',
    '| --- | --- | --- | --- | --- | --- | --- | --- | --- |',
  );
  for (const run of runs) {
    const usage = usageOf(run.agent);
    const evidence = evidenceOf(run.agent);
    const result = evidence
      ? 'evidence'
      : `no evidence, ${failureReason(run.agent, run.stderr).replace(/\|/g, '\\|')}`;
    const risks = Array.isArray(evidence?.risks) ? evidence.risks.length : '-';
    out.push(
      `| ${run.id} | ${run.run} | ${result} | ${risks} | ${usage.turns} | ` +
        `${number(usage.input + usage.cacheWrite + usage.cacheRead)} | ${number(usage.output)} | ` +
        `$${usage.cost.toFixed(4)} | ${usage.seconds} s |`,
    );
  }

  // The total counts every run, also one that failed; the median only the runs with evidence.
  const cost = (run) => usageOf(run.agent).cost;
  const total = runs.reduce((sum, run) => sum + cost(run), 0);
  const done = runs.filter((run) => evidenceOf(run.agent));
  out.push(
    '',
    `${done.length} of ${runs.length} runs returned evidence. Cost: $${total.toFixed(2)} in total, ` +
      `$${median(done.map(cost)).toFixed(4)} per run with evidence (median). ` +
      `The cost is Claude Code's own estimate at list prices.`,
    '',
  );
  return out.join('\n');
}

function main() {
  const dir = process.argv[2];
  if (!dir) throw new Error('Usage: node scripts/ci/benchmark-report.mjs <artifact folder>');
  mkdirSync(dir, { recursive: true });
  const version = {
    commit: process.env.GITHUB_SHA ?? '',
    ...agentVersion((file) => readFileSync(file, 'utf8')),
  };
  writeFileSync(join(dir, 'version.json'), `${JSON.stringify(version, null, 2)}\n`);
  console.log(renderReport(loadRuns(dir), version));
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) main();
