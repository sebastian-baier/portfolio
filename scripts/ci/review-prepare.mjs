// Writes what the review agent reads about the pull request: ci-results/pr.json and
// ci-results/pr.diff. Title and description arrive as environment variables, never inside
// a shell command, because whoever opens the pull request writes them.
import { execFileSync } from 'node:child_process';
import { mkdirSync, writeFileSync } from 'node:fs';

const MAX_DIFF_CHARS = 200_000;
const { PR_NUMBER, PR_TITLE, PR_BODY, PR_AUTHOR, BASE_REF, BASE_SHA, HEAD_SHA } = process.env;
if (!BASE_SHA || !HEAD_SHA) throw new Error('BASE_SHA and HEAD_SHA are required.');

const git = (...args) => execFileSync('git', args, { encoding: 'utf8', maxBuffer: 64 * 2 ** 20 });
const range = `${BASE_SHA}...${HEAD_SHA}`;

const files = git('diff', '--name-status', range)
  .split('\n')
  .filter(Boolean)
  .map((line) => {
    const [status, ...paths] = line.split('\t');
    return { status, path: paths.at(-1) };
  });

// The lockfile is long and generated: the agent sees that it changed, not its content.
const fullDiff = git('diff', '--no-color', range, '--', '.', ':(exclude)pnpm-lock.yaml');
const truncated = fullDiff.length > MAX_DIFF_CHARS;

const pr = {
  number: Number(PR_NUMBER) || null,
  title: PR_TITLE ?? '',
  description: PR_BODY ?? '',
  author: PR_AUTHOR ?? '',
  base: { ref: BASE_REF ?? '', sha: BASE_SHA },
  head: { sha: HEAD_SHA },
  files,
  diffTruncated: truncated,
};

mkdirSync('ci-results', { recursive: true });
writeFileSync('ci-results/pr.diff', truncated ? fullDiff.slice(0, MAX_DIFF_CHARS) : fullDiff);
writeFileSync('ci-results/pr.json', `${JSON.stringify(pr, null, 2)}\n`);
console.log(`${files.length} changed files, diff ${truncated ? 'truncated' : 'complete'}.`);
