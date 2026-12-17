# baier.codes

The source of [baier.codes](https://baier.codes), the personal site of Sebastian Baier. Five case studies, each told as a scroll story with stick-figure cartoons.

## What is on the site

- A home page with the claim, key figures, the five case studies, skills and side projects
- Five case studies. While you read, the drawing next to the text changes step by step. Each one ends with the decisions behind the work and the price of each decision
- Comic strips for two side projects
- Legal notice and privacy policy, in German

## How the scroll stories work

Each story is one SVG. The server renders it once, in its final state. The browser only sets the current step on the stage, as `data-step` and as the CSS variable `--step`. Every element in the drawing says from which step (`--from`) until which step (`--until`) it is visible, and CSS works out the rest.

This keeps the stories robust. Without JavaScript, in print and with reduced motion, readers see the finished drawing.

A scroll listener picks the current step: the last text block that has passed a line at 38% of the screen height, or 65% on phones. An IntersectionObserver missed fast jumps past a whole story, so the listener replaced it.

On the home page, each story plays once in small when its card comes into view. With a mouse, it plays again on hover.

## Choices

- Static export, hosted on Vercel. No server code, no database, nothing to patch at runtime.
- No cookies, no tracking, no requests to other hosts. Fonts are downloaded at build time and served from the site. A browser test fails if a page loads anything from another host.
- Case studies are MDX files with typed metadata in `src/content/work/`. Skills, projects and contact data are plain TypeScript.
- Facts that are still missing are written as `PLACEHOLDER`. `pnpm launch:check` fails while one is left, and so does the Vercel build.
- All colours live in `src/styles/globals.css`. A unit test checks the contrast of the text colours against their backgrounds.
- Internal links are plain `<a>` tags. On Windows, the static export of Next.js 16.4 writes the prefetch files under the wrong names, so `next/link` caused 404s.

## Stack

Next.js 16 (static export), React 19, TypeScript, Tailwind CSS 4, MDX, Biome, Vitest, Playwright, pnpm, Vercel, GitLab CI.

## Run it

You need Node 22 and pnpm 10 (`corepack enable` provides pnpm).

```sh
pnpm install
pnpm dev       # development server on http://localhost:3000
pnpm build     # writes the static site to out/
pnpm preview   # serves out/ on http://localhost:4173
```

## Checks

```sh
pnpm lint && pnpm format:check && pnpm typecheck && pnpm test && pnpm build && pnpm test:e2e
```

The browser tests run against `out/`, so build first. They run in a desktop and a phone viewport and cover every page, every story step, the fallbacks without JavaScript and with reduced motion, and the 404 page. CI runs the same checks on every push.

## Deploy

Vercel deploys every push to `main`. `vercel.json` runs `pnpm build && pnpm launch:check`, so a deploy fails while a placeholder is left, and sets the security headers. Vercel Analytics and Speed Insights stay off, so the site loads nothing from Vercel at runtime.

## CI on GitLab

The repository also lives on [GitLab](https://gitlab.com/sebastian.baier12/portfolio), with a second pipeline in `.gitlab-ci.yml`. GitHub Actions and the Vercel deploy above stay as they are.

| Stage   | Job                     | What it does                                                                         |
| ------- | ----------------------- | ------------------------------------------------------------------------------------ |
| install | `install`               | Fills the pnpm cache once per lockfile                                               |
| check   | `check`                 | Biome lint, format check, typecheck                                                  |
| test    | `test`                  | Vitest, with a JUnit report in the merge request                                     |
| build   | `build`                 | Static export with `noindex`, `out/` kept as an artifact                             |
| e2e     | `e2e`                   | Playwright against that `out/`, in the Playwright image, with HTML and JUnit reports |
| review  | `review`, `stop_review` | A preview per merge request, removed again automatically                             |
| pages   | `publish-pages`         | `main` on [GitLab Pages](https://portfolio-da93fc.gitlab.io)                         |

The site is built once. The tests, the preview and Pages all use the same `out/`.

### Review environments

- Every merge request deploys its tested `out/` to Vercel as a preview, tagged with the merge request number. A smoke test checks four paths. The preview becomes the environment `review/<branch>`, linked from the merge request.
- `stop_review` removes every preview of the merge request. GitLab runs it when the merge request is merged or closed, when someone presses Stop, and a week after the last deploy (`auto_stop_in`).
- Previews go to a separate Vercel project. Its token cannot touch baier.codes. It is a masked CI/CD variable, not a protected one, because protected variables do not reach merge request branches.
- Why not GitLab Pages for the previews: parallel Pages deployments need a paid tier.
- Nothing this pipeline builds goes to baier.codes, so every page it builds carries `noindex`.

Measured on 17 December 2026: a merge request pipeline runs 7 jobs in about 7 minutes. A pipeline on `main` runs the same checks and publishes to Pages in about 6 minutes. Each run covers 100 tests: 14 unit tests and 86 end-to-end tests.

![A merge request with its pipeline, test summary and review app](.gitlab/readme/merge-request.png)

![The environments page with a review environment and GitLab Pages](.gitlab/readme/environments.png)

## Layout

```text
src/app/         routes: home, case studies, legal pages, 404, sitemap, robots
src/content/     texts: case studies (work/*.mdx), skills, projects, contact data
src/stories/     one drawing per scroll story, the comic strips, shared cartoon figures
src/components/  shared components, including the scroll story engine
src/styles/      colour tokens and the step logic for the stories
tests/unit/      Vitest
tests/e2e/       Playwright, desktop and phone
```

## License

All rights reserved. The code is public so you can see how the site is built. The texts, drawings and photo are not for reuse.
