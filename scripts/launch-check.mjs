// Fails while the built site still contains a placeholder. Runs in every Vercel build.
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

const binary = /\.(png|jpe?g|gif|webp|avif|ico|woff2?|ttf|otf)$/;

const hits = readdirSync('out', { recursive: true, withFileTypes: true })
  .filter((entry) => entry.isFile() && !binary.test(entry.name))
  .map((entry) => join(entry.parentPath, entry.name))
  .filter((file) => readFileSync(file, 'utf8').includes('PLACEHOLDER'));

if (hits.length > 0) {
  console.error(`Placeholders left in:\n  ${hits.join('\n  ')}`);
  process.exit(1);
}
console.log('No placeholders left.');
