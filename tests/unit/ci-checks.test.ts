import { describe, expect, it } from 'vitest';
import { CHECKS, collectChecks, redChecks, tail } from '../../scripts/ci/collect-checks.mjs';

const allPassed = Object.fromEntries(CHECKS.map((check) => [check.id, { outcome: 'success' }]));

describe('collectChecks', () => {
  it('reports every check as passed with the end of its log', () => {
    const checks = collectChecks(allPassed, () => 'line 1\nline 2\n      Tests  14 passed (14)\n');
    expect(checks.map((check) => check.result)).toEqual(CHECKS.map(() => 'passed'));
    expect(checks[0]?.log).toContain('14 passed');
    expect(redChecks(checks)).toEqual([]);
  });

  it('marks a failed build and the skipped browser steps after it', () => {
    const steps = {
      ...allPassed,
      build: { outcome: 'failure' },
      browsers: { outcome: 'skipped' },
      e2e: { outcome: 'skipped' },
    };
    const checks = collectChecks(steps, (id) => (id === 'build' ? 'Error: build broke' : 'ok'));
    const byId = Object.fromEntries(checks.map((check) => [check.id, check]));
    expect(byId.build?.result).toBe('failed');
    expect(byId.build?.log).toBe('Error: build broke');
    expect(byId.e2e?.result).toBe('skipped');
    expect(byId.e2e?.log).toBeUndefined();
    expect(redChecks(checks).map((check) => check.id)).toEqual(['build']);
  });

  it('counts a check without an outcome as not run, and not green', () => {
    const checks = collectChecks({}, () => undefined);
    expect(checks.every((check) => check.result === 'not run')).toBe(true);
    expect(redChecks(checks)).toHaveLength(CHECKS.length);
  });
});

describe('tail', () => {
  it('keeps the last lines and drops colour codes', () => {
    const esc = String.fromCharCode(27);
    expect(tail(`a\nb\n${esc}[31mc${esc}[0m\n`, 2)).toBe('b\nc');
  });
});
