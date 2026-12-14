import { readFileSync } from 'node:fs';
import { expect, test } from 'vitest';

const css = readFileSync('src/styles/globals.css', 'utf8');

function token(name: string): string {
  const value = css.match(new RegExp(`--${name}: (#[0-9a-f]{6})`))?.[1];
  if (!value) throw new Error(`Token --${name} not found`);
  return value;
}

function luminance(hex: string): number {
  const channel = (start: number) => {
    const value = Number.parseInt(hex.slice(start, start + 2), 16) / 255;
    return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
  };
  return 0.2126 * channel(1) + 0.7152 * channel(3) + 0.0722 * channel(5);
}

function contrast(a: string, b: string): number {
  const [dark, light] = [luminance(a), luminance(b)].sort((x, y) => x - y) as [number, number];
  return (light + 0.05) / (dark + 0.05);
}

test.each(['navy', 'coral-strong', 'text', 'muted'])('--%s is readable as text', (name) => {
  expect(contrast(token(name), token('bg'))).toBeGreaterThanOrEqual(4.5);
  expect(contrast(token(name), token('box'))).toBeGreaterThanOrEqual(4.5);
});

test('--coral-light is readable on navy', () => {
  expect(contrast(token('coral-light'), token('navy'))).toBeGreaterThanOrEqual(4.5);
});
