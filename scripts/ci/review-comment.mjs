// Turns the review agent's answer into the "PR evidence" comment, posts it or updates the
// earlier one, and writes tokens and cost to the job summary. The checks table and the note
// about CI and agent files come from CI data, not from the model.
import { appendFileSync, existsSync, readFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';

export const MARKER = '<!-- pr-evidence -->';
const LIMITS = { changes: 8, risks: 6, look_here: 5, not_checked: 5 };
const MAX_TEXT = 600;
// R14 and R15: changes to these need a person, whatever the agent says.
const GUARDED = [
  /^\.github\//,
  /^\.gitlab-ci\.yml$/,
  /^vercel\.json$/,
  /^scripts\//,
  /^package\.json$/,
];
const ICONS = { passed: '✅', failed: '❌', skipped: '⏭️', cancelled: '⚪', 'not run': '⚪' };
// Anthropic API keys and GitHub tokens. The agent should never see one; if it does, it stays out.
const SECRETS = /sk-ant-[\w-]{8,}|gh[pousr]_\w{20,}|github_pat_\w{20,}/g;

// A zero-width space: invisible, but it stops GitHub from reading the text as a link or mention.
const BREAK = '\u200b';

/**
 * Model text goes into a public comment: one line, no secrets, no HTML, no links or images,
 * no @mentions, limited length.
 */
export function clean(text) {
  const line = String(text ?? '')
    .replace(SECRETS, '[redacted]')
    .replace(/\s+/g, ' ')
    .trim()
    .replace(/</g, '&lt;')
    // [text](url), ![alt](url), [text][ref] and [ref]: url. Paths like [slug]/page.tsx stay.
    .replace(/\](?=[([:])/g, `]${BREAK}`)
    // Bare URLs that GitHub would turn into links.
    .replace(/(https?):\/\//gi, `$1:${BREAK}//`)
    .replace(/\bwww\./gi, `www${BREAK}.`)
    .replace(/@(?=\w)/g, `@${BREAK}`);
  return line.length > MAX_TEXT ? `${line.slice(0, MAX_TEXT)}…` : line;
}

const code = (text) => `\`${clean(text).replace(/`/g, "'")}\``;

/** The evidence, or undefined when the run did not produce it. */
export function evidenceOf(agent) {
  const ok = agent?.type === 'result' && agent.subtype === 'success' && !agent.is_error;
  const evidence = agent?.structured_output;
  return ok && evidence && typeof evidence === 'object' ? evidence : undefined;
}

/** @param {string} [stderr] what Claude Code printed to stderr, used when it returned nothing */
export function failureReason(agent, stderr) {
  const error = stderr?.split('\n').find((line) => line.trim());
  if (!agent) return error ? `it returned no answer (${code(error)})` : 'it returned no answer';
  if (agent.subtype && agent.subtype !== 'success') return `it stopped with ${agent.subtype}`;
  if (agent.is_error) {
    const detail = [agent.api_error_status, agent.result].filter(Boolean).join(': ');
    return `the API call failed${detail ? ` (${code(detail)})` : ''}`;
  }
  return 'its answer did not match the evidence format';
}

/** Tokens and cost of one run, summed over all models it used. */
export function usageOf(agent) {
  const models = Object.entries(agent?.modelUsage ?? {});
  const sum = (key) => models.reduce((total, [, usage]) => total + (usage?.[key] ?? 0), 0);
  const usage = agent?.usage ?? {};
  return {
    model: models.map(([name]) => name).join(', ') || 'unknown',
    turns: agent?.num_turns ?? 0,
    seconds: Math.round((agent?.duration_ms ?? 0) / 1000),
    input: models.length ? sum('inputTokens') : (usage.input_tokens ?? 0),
    cacheWrite: models.length
      ? sum('cacheCreationInputTokens')
      : (usage.cache_creation_input_tokens ?? 0),
    cacheRead: models.length ? sum('cacheReadInputTokens') : (usage.cache_read_input_tokens ?? 0),
    output: models.length ? sum('outputTokens') : (usage.output_tokens ?? 0),
    cost: agent?.total_cost_usd ?? 0,
  };
}

const number = (value) => value.toLocaleString('en-US');
const list = (items, key) => (Array.isArray(items) ? items.slice(0, LIMITS[key]) : []);

/** @param {{ agent?: any, stderr?: string, checks?: any, pr?: any, runUrl?: string }} input */
export function renderComment({ agent, stderr, checks, pr, runUrl }) {
  const evidence = evidenceOf(agent);
  const out = [MARKER, '## PR evidence', ''];

  out.push(
    evidence
      ? clean(evidence.summary)
      : `**The review agent did not finish:** ${failureReason(agent, stderr)}. The check results below come from CI.`,
  );

  const commit = checks?.commit ? ` for ${code(checks.commit.slice(0, 7))}` : '';
  out.push('', `### Checks${commit}`, '');
  if (checks?.checks?.length) {
    out.push('| Check | Result |', '| --- | --- |');
    for (const check of checks.checks) {
      out.push(`| ${check.name} | ${ICONS[check.result] ?? ''} ${check.result} |`);
    }
  } else {
    out.push('No check results: the checks job ended before it wrote them.');
  }

  const guarded = (pr?.files ?? [])
    .map((file) => file.path)
    .filter((path) => GUARDED.some((pattern) => pattern.test(path)));
  if (guarded.length) {
    const shown = guarded.slice(0, 5).map(code).join(', ');
    const more = guarded.length > 5 ? ` and ${guarded.length - 5} more` : '';
    out.push(
      '',
      `> **A person reviews this pull request.** It changes how code is checked, shipped or reviewed (R14, R15): ${shown}${more}.`,
    );
  }

  if (evidence) {
    const section = (title, lines, empty) => {
      if (lines.length || empty)
        out.push('', `### ${title}`, '', ...(lines.length ? lines : [empty]));
    };
    section(
      'What changed',
      list(evidence.changes, 'changes').map(
        (change) => `- ${code(change.area)}: ${clean(change.what)}`,
      ),
      'Nothing reported.',
    );
    section(
      'Remaining risks',
      list(evidence.risks, 'risks').map(
        (risk) => `- **${clean(risk.severity)}**: ${clean(risk.risk)} (${clean(risk.evidence)})`,
      ),
      'None found.',
    );
    section(
      'Where a person should look',
      list(evidence.look_here, 'look_here').map(
        (spot) => `- ${code(spot.path)}: ${clean(spot.reason)}`,
      ),
      'Nothing specific.',
    );
    section(
      'Not checked',
      list(evidence.not_checked, 'not_checked').map((item) => `- ${clean(item)}`),
    );
  }

  const usage = usageOf(agent);
  out.push(
    '',
    '---',
    `<sub>Written by a read-only AI review agent (${usage.model}). It cannot approve, push or merge: a person decides. ` +
      `${usage.turns} turns, ${number(usage.input + usage.cacheWrite + usage.cacheRead)} input and ` +
      `${number(usage.output)} output tokens, about $${usage.cost.toFixed(2)}. ` +
      `${runUrl ? `[Run details](${runUrl})` : ''}</sub>`,
  );
  return `${out.join('\n')}\n`;
}

export function renderSummary(agent, stderr) {
  const usage = usageOf(agent);
  return [
    '## Review agent',
    '',
    `Result: ${evidenceOf(agent) ? 'evidence posted' : `no evidence, ${failureReason(agent, stderr)}`}`,
    '',
    '| Model | Turns | Duration | Input | Cache write | Cache read | Output | Cost (estimate) |',
    '| --- | --- | --- | --- | --- | --- | --- | --- |',
    `| ${usage.model} | ${usage.turns} | ${usage.seconds} s | ${number(usage.input)} | ` +
      `${number(usage.cacheWrite)} | ${number(usage.cacheRead)} | ${number(usage.output)} | ` +
      `$${usage.cost.toFixed(4)} |`,
    '',
    'Tokens are counted by Claude Code. The cost is its client-side estimate at list prices.',
    '',
  ].join('\n');
}

async function postComment({ body, repo, number, token }) {
  const api = process.env.GITHUB_API_URL || 'https://api.github.com';
  const headers = {
    accept: 'application/vnd.github+json',
    authorization: `Bearer ${token}`,
    'x-github-api-version': '2022-11-28',
  };
  const request = async (url, init) => {
    const response = await fetch(url, { ...init, headers });
    if (!response.ok) throw new Error(`${init?.method ?? 'GET'} ${url}: ${response.status}`);
    return response.json();
  };

  const comments = `${api}/repos/${repo}/issues/${number}/comments`;
  for (let page = 1; ; page++) {
    const batch = await request(`${comments}?per_page=100&page=${page}`);
    const earlier = batch.find(
      (comment) =>
        comment.user?.login === 'github-actions[bot]' && comment.body?.startsWith(MARKER),
    );
    if (earlier) {
      const url = `${api}/repos/${repo}/issues/comments/${earlier.id}`;
      return request(url, { method: 'PATCH', body: JSON.stringify({ body }) });
    }
    if (batch.length < 100) break;
  }
  return request(comments, { method: 'POST', body: JSON.stringify({ body }) });
}

function readJson(file) {
  try {
    return existsSync(file) ? JSON.parse(readFileSync(file, 'utf8')) : undefined;
  } catch {
    return undefined;
  }
}

async function main() {
  const { GITHUB_SERVER_URL, GITHUB_REPOSITORY, GITHUB_RUN_ID, GITHUB_TOKEN, PR_NUMBER } =
    process.env;
  const agent = readJson('ci-results/agent.json');
  const stderr = existsSync('ci-results/agent.err')
    ? readFileSync('ci-results/agent.err', 'utf8')
    : undefined;
  const runUrl =
    GITHUB_RUN_ID && `${GITHUB_SERVER_URL}/${GITHUB_REPOSITORY}/actions/runs/${GITHUB_RUN_ID}`;
  const body = renderComment({
    agent,
    stderr,
    checks: readJson('ci-results/checks.json'),
    pr: readJson('ci-results/pr.json'),
    runUrl,
  });

  const summary = renderSummary(agent, stderr);
  if (process.env.GITHUB_STEP_SUMMARY) appendFileSync(process.env.GITHUB_STEP_SUMMARY, summary);
  console.log(summary);

  if (process.argv.includes('--dry-run')) console.log(body);
  else await postComment({ body, repo: GITHUB_REPOSITORY, number: PR_NUMBER, token: GITHUB_TOKEN });

  // Red only when there is no evidence. What the agent found never changes the check status.
  if (!evidenceOf(agent)) process.exitCode = 1;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) await main();
