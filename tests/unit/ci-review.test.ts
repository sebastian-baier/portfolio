import { describe, expect, it } from 'vitest';
import {
  clean,
  evidenceOf,
  failureReason,
  MARKER,
  renderComment,
  renderSummary,
  usageOf,
} from '../../scripts/ci/review-comment.mjs';

const evidence = {
  summary: 'Adds a case study.',
  changes: [{ area: 'src/content/work/', what: 'New MDX file.' }],
  risks: [{ severity: 'high', risk: 'Not in the e2e page list.', evidence: 'R7' }],
  look_here: [{ path: 'src/content/work/new.mdx:12', reason: 'Changed numbers (R10).' }],
  not_checked: ['Whether the numbers are true.'],
};

const agent = {
  type: 'result',
  subtype: 'success',
  is_error: false,
  num_turns: 12,
  duration_ms: 61_400,
  total_cost_usd: 0.1234,
  structured_output: evidence,
  modelUsage: {
    'claude-sonnet-5-5': {
      inputTokens: 1_000,
      cacheCreationInputTokens: 20_000,
      cacheReadInputTokens: 150_000,
      outputTokens: 3_000,
    },
  },
};

const checks = {
  commit: 'abc1234def',
  checks: [
    { name: 'Lint', result: 'passed' },
    { name: 'Build', result: 'failed' },
  ],
};

describe('renderComment', () => {
  it('shows the evidence, the checks from CI and the cost', () => {
    const body = renderComment({ agent, checks, pr: { files: [] }, runUrl: 'https://run' });
    expect(body.startsWith(MARKER)).toBe(true);
    expect(body).toContain('Adds a case study.');
    expect(body).toContain('### Checks for `abc1234`');
    expect(body).toContain('| Build | ❌ failed |');
    expect(body).toContain('- **high**: Not in the e2e page list. (R7)');
    expect(body).toContain('- `src/content/work/new.mdx:12`: Changed numbers (R10).');
    expect(body).toContain('12 turns, 171,000 input and 3,000 output tokens, about $0.12.');
    expect(body).not.toContain('A person reviews this pull request');
  });

  it('says so when the agent did not finish, and still shows the checks', () => {
    const failed = { ...agent, subtype: 'error_max_turns', structured_output: undefined };
    const body = renderComment({ agent: failed, checks, pr: undefined, runUrl: undefined });
    expect(body).toContain('did not finish:** it stopped with error_max_turns');
    expect(body).toContain('| Lint | ✅ passed |');
    expect(body).not.toContain('### Remaining risks');
  });

  it('quotes the first error line when Claude Code returned nothing', () => {
    const stderr = '\nError: --json-schema is not a valid JSON Schema\nmore detail\n';
    const body = renderComment({ agent: undefined, stderr, checks, pr: undefined, runUrl: '' });
    expect(body).toContain(
      'it returned no answer (`Error: --json-schema is not a valid JSON Schema`)',
    );
  });

  it('asks for a person when CI, deploy or agent files change, whatever the agent says', () => {
    const pr = { files: [{ path: '.github/review-agent/rules.md' }, { path: 'src/app/page.tsx' }] };
    const body = renderComment({ agent, checks, pr, runUrl: undefined });
    expect(body).toContain('A person reviews this pull request');
    expect(body).toContain('`.github/review-agent/rules.md`');
    expect(body).not.toContain('`src/app/page.tsx`.');
  });

  it('says "None found." when there are no risks', () => {
    const calm = { ...agent, structured_output: { ...evidence, risks: [] } };
    expect(renderComment({ agent: calm, checks, pr: undefined, runUrl: undefined })).toContain(
      '### Remaining risks\n\nNone found.',
    );
  });
});

describe('clean', () => {
  it('keeps model text from adding HTML or mentioning people', () => {
    expect(clean('<img src=x> ping @someone\nnow')).toBe('&lt;img src=x> ping @\u200bsomeone now');
  });

  it('turns links and images into plain text', () => {
    const z = '\u200b';
    expect(
      clean('see [docs](https://evil.example/a) and ![pixel](http://evil.example/p.png)'),
    ).toBe(
      `see [docs]${z}(https:${z}//evil.example/a) and ![pixel]${z}(http:${z}//evil.example/p.png)`,
    );
    expect(clean('[x][ref] [ref]: www.evil.example')).toBe(
      `[x]${z}[ref] [ref]${z}: www${z}.evil.example`,
    );
  });

  it('leaves paths with brackets as they are', () => {
    expect(clean('`src/app/work/[slug]/page.tsx`')).toBe('`src/app/work/[slug]/page.tsx`');
  });

  it('blacks out anything that looks like an API key or a GitHub token', () => {
    const key = `sk-ant-api03-${'x'.repeat(40)}`;
    const token = `ghs_${'a1'.repeat(18)}`;
    expect(clean(`found ${key} and ${token} here`)).toBe('found [redacted] and [redacted] here');
  });
});

describe('failureReason', () => {
  it('shows the status and the error text of a failed API call', () => {
    const failed = { ...agent, is_error: true, api_error_status: 401, result: 'Invalid API key' };
    expect(failureReason(failed)).toBe('the API call failed (`401: Invalid API key`)');
  });
});

describe('evidenceOf', () => {
  it('rejects a run that ended in an API error', () => {
    expect(evidenceOf({ ...agent, is_error: true })).toBeUndefined();
    expect(evidenceOf(undefined)).toBeUndefined();
  });
});

describe('usageOf and renderSummary', () => {
  it('reports tokens and cost per run', () => {
    expect(usageOf(agent)).toMatchObject({ model: 'claude-sonnet-5-5', turns: 12, seconds: 61 });
    expect(renderSummary(agent)).toContain(
      '| claude-sonnet-5-5 | 12 | 61 s | 1,000 | 20,000 | 150,000 | 3,000 | $0.1234 |',
    );
  });
});
