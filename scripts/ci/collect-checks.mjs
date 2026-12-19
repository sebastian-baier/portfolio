// Writes the outcome of every CI check to ci-results/checks.json and to the job summary,
// and fails when a check failed. The review job reads ci-results/checks.json, so the checks
// table in its comment comes from CI itself, not from the model.
import { appendFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';

export const CHECKS = [
  { id: 'install', name: 'Install', command: 'pnpm install --frozen-lockfile' },
  { id: 'lint', name: 'Lint', command: 'pnpm lint' },
  { id: 'format', name: 'Format', command: 'pnpm format:check' },
  { id: 'typecheck', name: 'Typecheck', command: 'pnpm typecheck' },
  { id: 'test', name: 'Unit tests', command: 'pnpm test' },
  { id: 'build', name: 'Build', command: 'pnpm build' },
  {
    id: 'browsers',
    name: 'Browser install',
    command: 'pnpm exec playwright install --with-deps chromium',
  },
  { id: 'e2e', name: 'End-to-end tests', command: 'pnpm test:e2e' },
];

const RESULTS = {
  success: 'passed',
  failure: 'failed',
  skipped: 'skipped',
  cancelled: 'cancelled',
};
const RED = ['failed', 'cancelled', 'not run'];
// A passed check keeps its last lines for the counts ("14 passed"), a failed one enough to debug.
const TAIL_LINES = { passed: 5, failed: 80 };
const MAX_LOG_CHARS = 6000;
const ANSI = new RegExp(`${String.fromCharCode(27)}\\[[0-9;?]*[A-Za-z]`, 'g');

export function tail(text, lines) {
  const kept = text.replace(ANSI, '').trimEnd().split('\n').slice(-lines).join('\n');
  return kept.length > MAX_LOG_CHARS ? kept.slice(-MAX_LOG_CHARS) : kept;
}

/** @typedef {{ id: string, name: string, command: string, result: string, log?: string }} Check */

/**
 * @param {Record<string, { outcome?: string }>} steps the `steps` context of the job
 * @param {(id: string) => string | undefined} readLog
 * @returns {Check[]}
 */
export function collectChecks(steps, readLog) {
  return CHECKS.map((check) => {
    const outcome = steps[check.id]?.outcome ?? '';
    const result = RESULTS[outcome] ?? 'not run';
    const lines = TAIL_LINES[result];
    const log = lines ? readLog(check.id) : undefined;
    return log ? { ...check, result, log: tail(log, lines) } : { ...check, result };
  });
}

/** @param {Check[]} checks */
export function redChecks(checks) {
  return checks.filter((check) => RED.includes(check.result));
}

/** @param {Check[]} checks */
export function summaryTable(checks) {
  const rows = checks.map((check) => `| ${check.name} | \`${check.command}\` | ${check.result} |`);
  return ['| Check | Command | Result |', '| --- | --- | --- |', ...rows].join('\n');
}

function main() {
  const steps = JSON.parse(process.env.STEPS || '{}');
  const readLog = (id) => {
    const file = `ci-results/logs/${id}.log`;
    return existsSync(file) ? readFileSync(file, 'utf8') : undefined;
  };
  const checks = collectChecks(steps, readLog);
  mkdirSync('ci-results', { recursive: true });
  const report = { commit: process.env.HEAD_SHA || '', checks };
  writeFileSync('ci-results/checks.json', `${JSON.stringify(report, null, 2)}\n`);

  const table = summaryTable(checks);
  console.log(table);
  if (process.env.GITHUB_STEP_SUMMARY) {
    appendFileSync(process.env.GITHUB_STEP_SUMMARY, `## Checks\n\n${table}\n`);
  }

  const red = redChecks(checks);
  if (red.length > 0) {
    console.error(`Not green: ${red.map((check) => check.name).join(', ')}`);
    process.exitCode = 1;
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) main();
