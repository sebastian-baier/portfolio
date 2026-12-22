import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { CASES_FILE, MAX_RUNS, plan } from '../../scripts/ci/benchmark-plan.mjs';
import { AGENT_FILES, agentVersion, renderReport } from '../../scripts/ci/benchmark-report.mjs';
import {
  diffSection,
  lineRefs,
  markdownTable,
  renderTables,
  scoreRuns,
  summarize,
  variantArgs,
} from '../../scripts/ci/benchmark-score.mjs';

const read = (file: string) => readFileSync(file, 'utf8');
const file = JSON.parse(read(CASES_FILE)) as {
  cases: {
    id: string;
    commit: string;
    expected: { id: string; short: string; finding: string }[];
  }[];
};

describe('cases', () => {
  it('names every commit in full, and every case and expected finding once', () => {
    const ids = file.cases.map((entry) => entry.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const entry of file.cases) expect(entry.commit).toMatch(/^[0-9a-f]{40}$/);
    const findings = file.cases.flatMap((entry) => entry.expected.map((expected) => expected.id));
    expect(new Set(findings).size).toBe(findings.length);
  });

  it('gives every expected finding a short title for the README table', () => {
    for (const expected of file.cases.flatMap((entry) => entry.expected)) {
      expect(expected.short.length).toBeGreaterThan(10);
      expect(expected.short.length).toBeLessThan(expected.finding.length);
    }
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

describe('lineRefs', () => {
  it('reads every cited line: single lines, ranges by their first line, and lists', () => {
    expect(lineRefs('README.md:44-46')).toEqual([{ path: 'README.md', line: 44 }]);
    expect(lineRefs('README.md:20,30, 42 and src/app/[slug]/page.tsx:7')).toEqual([
      { path: 'README.md', line: 20 },
      { path: 'README.md', line: 30 },
      { path: 'README.md', line: 42 },
      { path: 'src/app/[slug]/page.tsx', line: 7 },
    ]);
    expect(lineRefs('R7, the e2e check')).toEqual([]);
  });
});

describe('diffSection', () => {
  it('finds the hunks of a file and its lines in pr.diff', () => {
    const diff = [
      'diff --git a/a.txt b/a.txt',
      '@@ -1,2 +1,3 @@',
      ' one',
      '+two',
      'diff --git a/b.txt b/b.txt',
      '@@ -10 +10,2 @@',
      '+ten',
    ].join('\n');
    expect(diffSection(diff, 'b.txt')).toEqual({
      hunks: [{ start: 10, end: 11 }],
      first: 5,
      last: 7,
    });
  });
});

describe('scoreRuns and summarize', () => {
  const cases = [
    {
      id: 'docs',
      commit: 'a'.repeat(40),
      expected: [{ id: 'E1', short: 'missing images', finding: 'x' }],
    },
  ];
  const answer = {
    type: 'result',
    subtype: 'success',
    is_error: false,
    num_turns: 8,
    total_cost_usd: 0.04,
    structured_output: {
      risks: [
        { severity: 'medium', risk: 'Images are missing.', evidence: 'README.md:44' },
        { severity: 'low', risk: 'Check the facts.', evidence: 'R10' },
      ],
      look_here: [{ path: 'README.md:84', reason: 'The images.' }],
    },
  };
  const runs = [{ id: 'docs', run: 1, agent: answer }];
  const labels = {
    items: { 'docs/1/risk/1': 'E1', 'docs/1/risk/2': 'noise', 'docs/1/look/1': '-' },
    refs: { 'docs/1/risk/1@README.md:44': 'diff', 'docs/1/look/1@README.md:84': 'ok' },
  };

  it('counts found findings, noise and right lines', () => {
    const scored = scoreRuns(runs, labels, cases);
    expect(scored[0]?.found).toEqual(['E1']);
    expect(summarize(scored, cases)).toMatchObject({
      foundTotal: 1,
      chances: 1,
      risks: 2,
      noise: 1,
      lines: 2,
      linesOk: 1,
      linesFromDiff: 1,
    });
  });

  it('refuses to score while a label is missing or not allowed', () => {
    const partial = { items: { ...labels.items, 'docs/1/risk/2': 'A1' }, refs: {} };
    expect(() => scoreRuns(runs, partial, cases)).toThrow('docs/1/risk/2: "A1"');
  });

  it('names the missing labels when there is no labels file yet', () => {
    expect(() => scoreRuns(runs, {}, cases)).toThrow('Missing or wrong labels');
  });

  it('prints the README tables, one column per variant', () => {
    const scored = scoreRuns(runs, labels, cases);
    const tables = renderTables(cases, [
      { name: 'Before', runs: scored },
      { name: 'After', runs: scored },
    ]);
    expect(tables).toContain('| `aaaaaaa` | E1: missing images | 1 of 1 | 1 of 1 |');
    expect(tables).toContain(
      '| Cited lines that are lines of `pr.diff` | 1 of 2 (50%) | 1 of 2 (50%) |',
    );
    expect(tables).toMatch(/\| Cost per run \(median\) +\| \$0\.040 +\| \$0\.040 +\|/);
  });
});

describe('variantArgs', () => {
  it('names each column by Name=file, or Before and After by its place', () => {
    expect(variantArgs(['b.json', 'Before again=c.json', 'a.json'])).toEqual([
      { name: 'Before', file: 'b.json' },
      { name: 'Before again', file: 'c.json' },
      { name: 'After', file: 'a.json' },
    ]);
  });
});

describe('markdownTable', () => {
  it('pads every column to its widest cell, as Biome formats a table', () => {
    expect(
      markdownTable([
        ['Name', 'Before'],
        ['A long row name', '1'],
      ]),
    ).toBe(
      [
        '| Name            | Before |',
        '| --------------- | ------ |',
        '| A long row name | 1      |',
      ].join('\n'),
    );
  });
});
