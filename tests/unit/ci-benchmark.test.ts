import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { CASES_FILE, MAX_RUNS, plan } from '../../scripts/ci/benchmark-plan.mjs';
import { AGENT_FILES, agentVersion, renderReport } from '../../scripts/ci/benchmark-report.mjs';

const read = (file: string) => readFileSync(file, 'utf8');
const file = JSON.parse(read(CASES_FILE)) as {
  cases: { id: string; commit: string; expected: { id: string; finding: string }[] }[];
};

describe('cases', () => {
  it('names every commit in full, and every case and expected finding once', () => {
    const ids = file.cases.map((entry) => entry.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const entry of file.cases) expect(entry.commit).toMatch(/^[0-9a-f]{40}$/);
    const findings = file.cases.flatMap((entry) => entry.expected.map((expected) => expected.id));
    expect(new Set(findings).size).toBe(findings.length);
  });
});

describe('plan', () => {
  it('replays every case three times by default, without the expected findings', () => {
    const { cases, runs } = plan(file, {});
    expect(cases).toHaveLength(file.cases.length);
    expect(cases[0]).toEqual({ id: file.cases[0]?.id, commit: file.cases[0]?.commit });
    expect(runs).toEqual([1, 2, 3]);
  });

  it('replays only the cases asked for', () => {
    const { cases, runs } = plan(file, { runs: '1', only: ' noindex, wording ' });
    expect(cases.map((entry) => entry.id)).toEqual(['noindex', 'wording']);
    expect(runs).toEqual([1]);
  });

  it('rejects unknown cases and run counts outside the limit', () => {
    expect(() => plan(file, { only: 'nope' })).toThrow('Unknown case: nope.');
    expect(() => plan(file, { runs: String(MAX_RUNS + 1) })).toThrow('from 1 to 5');
    expect(() => plan(file, { runs: '' })).toThrow('from 1 to 5');
  });
});

describe('agentVersion', () => {
  it('reads the pinned CLI version, model and effort, and hashes every agent file', () => {
    const version = agentVersion(read);
    expect(version).toMatchObject({
      claudeCode: '2.1.352',
      model: 'claude-sonnet-5-5',
      effort: 'medium',
    });
    expect(Object.keys(version.files)).toEqual(AGENT_FILES);
  });
});

describe('the review job and the benchmark', () => {
  it('run the agent through the same script', () => {
    for (const workflow of ['ci.yml', 'review-benchmark.yml']) {
      const text = read(`.github/workflows/${workflow}`);
      expect(text).toContain('review-agent.sh install');
      expect(text).toContain('review-agent.sh run');
      expect(text).not.toContain('claude -p');
    }
  });
});

describe('renderReport', () => {
  const agent = {
    type: 'result',
    subtype: 'success',
    is_error: false,
    num_turns: 6,
    duration_ms: 17_400,
    total_cost_usd: 0.08,
    structured_output: { risks: [{ severity: 'low', risk: 'x', evidence: 'R1' }] },
    modelUsage: {
      'claude-sonnet-5-5': {
        inputTokens: 100,
        cacheCreationInputTokens: 20_000,
        cacheReadInputTokens: 5_000,
        outputTokens: 2_000,
      },
    },
  };

  it('shows one row per run and the total cost', () => {
    const report = renderReport([
      { id: 'noindex', run: 1, agent },
      { id: 'noindex', run: 2, agent: undefined, stderr: 'Error: a | b\n' },
    ]);
    expect(report).toContain(
      '| noindex | 1 | evidence | 1 | 6 | 25,100 | 2,000 | $0.0800 | 17 s |',
    );
    expect(report).toContain(
      '| noindex | 2 | no evidence, it returned no answer (`Error: a \\| b`)',
    );
    expect(report).toContain(
      '1 of 2 runs returned evidence. Cost: $0.08 in total, $0.0800 per run with evidence',
    );
  });
});
