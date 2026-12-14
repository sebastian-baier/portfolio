import { readdirSync, readFileSync } from 'node:fs';
import { renderToStaticMarkup } from 'react-dom/server';
import { expect, test } from 'vitest';
import { type StoryName, stories } from '../../src/stories';
import { Me } from '../../src/stories/cartoon';
import { RolloutVisual } from '../../src/stories/rollout/visual';

const caseStudies = readdirSync('src/content/work').filter((file) => file.endsWith('.mdx'));

test('every case study is checked', () => {
  expect(caseStudies).toHaveLength(5);
});

test.each(caseStudies)('the card and the steps of %s match its story', (file) => {
  const mdx = readFileSync(`src/content/work/${file}`, 'utf8');
  const story = mdx.match(/story: '(\w+)'/)?.[1] as StoryName;
  expect(Object.keys(stories)).toContain(story);
  expect(mdx).toContain(`<ScrollStory story="${story}">`);
  expect([...mdx.matchAll(/<Step id="([^"]+)">/g)].map((match) => match[1])).toEqual(
    stories[story].steps,
  );
});

test('the figure stays at its last place in later steps', () => {
  const markup = renderToStaticMarkup(<Me path={[{ x: 10 }, { x: 20 }]} poses={[]} />);
  expect(markup).toContain('--x2:20px');
  expect(markup).toContain('--x8:20px');
});

test('ten sites are drawn, because the text says ten', () => {
  expect(renderToStaticMarkup(<RolloutVisual />).match(/data-site/g)).toHaveLength(10);
});

test('the site diagram is a schematic, not a map', () => {
  const source = readFileSync('src/stories/rollout/visual.tsx', 'utf8');
  expect(source).not.toMatch(/Outline|project(World|Germany)/);
});
