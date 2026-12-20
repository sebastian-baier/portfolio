// Turns the benchmark cases into the job matrix of review-benchmark.yml: which commits the agent
// reviews again, and how many times each. The matrix carries only ids and commits, so the
// expected findings never reach the jobs that run the agent.
import { readFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';

export const CASES_FILE = '.github/review-agent/benchmark/cases.json';
// Each run may cost up to $1 (--max-budget-usd), so a typo in the run count stays cheap.
export const MAX_RUNS = 5;

/**
 * @param {{ cases: { id: string, commit: string }[] }} file the parsed cases file
 * @param {{ runs?: string, only?: string }} input the inputs of the workflow run
 */
export function plan(file, { runs = '3', only = '' }) {
  const count = Number(runs);
  if (!Number.isInteger(count) || count < 1 || count > MAX_RUNS) {
    throw new Error(`Runs must be a whole number from 1 to ${MAX_RUNS}, not "${runs}".`);
  }
  const wanted = only
    .split(',')
    .map((id) => id.trim())
    .filter(Boolean);
  const unknown = wanted.filter((id) => !file.cases.some((entry) => entry.id === id));
  if (unknown.length) throw new Error(`Unknown case: ${unknown.join(', ')}.`);

  const cases = file.cases
    .filter((entry) => wanted.length === 0 || wanted.includes(entry.id))
    .map(({ id, commit }) => ({ id, commit }));
  return { cases, runs: Array.from({ length: count }, (_, index) => index + 1) };
}

function main() {
  const file = JSON.parse(readFileSync(CASES_FILE, 'utf8'));
  const { cases, runs } = plan(file, { runs: process.env.RUNS, only: process.env.CASES });
  console.log(`cases=${JSON.stringify(cases)}`);
  console.log(`runs=${JSON.stringify(runs)}`);
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) main();
