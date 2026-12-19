# Review rules

The review agent checks every pull request against these rules. They describe the repository as it is. A pull request that changes a rule changes this file in the same pull request.

## Site

- **R1.** Static export only: no server code, API routes, middleware or database at runtime.
- **R2.** Nothing loads from another host: no external fonts, scripts, images, embeds, analytics or cookies. Every page test fails on a request to another host.
- **R3.** Internal links are plain `<a>` tags, not `next/link`. On Windows, the static export of Next.js 16.4 writes the prefetch files under the wrong names, and `next/link` caused 404s.
- **R4.** Every page has exactly one `h1`, no horizontal scrolling and no console errors, on desktop and on a phone.
- **R5.** All colours live in `src/styles/globals.css`. A new text colour gets a contrast test in `tests/unit/contrast.test.ts`.
- **R6.** The security headers in `vercel.json` stay. The Vercel build runs `pnpm build && pnpm launch:check`.

## Content

- **R7.** A case study is an MDX file in `src/content/work/` with typed metadata (`CaseStudyMeta`). A new one is also added to `src/content/work/index.ts`, to the page list in `tests/e2e/pages.spec.ts` and to the count in `tests/unit/stories.test.tsx`.
- **R8.** The `<Step id>` list of a case study matches the steps of its story in `src/stories/`. Without JavaScript, in print and with reduced motion, readers see the finished drawing.
- **R9.** A fact that is still missing is written as `PLACEHOLDER`, never made up. `pnpm launch:check` fails while one is left.
- **R10.** Numbers, names, dates, roles and results of real work are facts. No check can verify them, so a person looks at every changed fact.
- **R11.** Texts are plain English in short sentences, without em dashes or buzzwords. The legal pages (`src/app/impressum/`, `src/app/datenschutz/`) are German, and a person checks every change to them.

## Repository

- **R12.** The repository is public. No secrets, tokens or personal data of other people.
- **R13.** GitHub Actions, the GitLab pipeline (`.gitlab-ci.yml`) and the Vercel deploy all keep working. A change to the build, the `package.json` scripts or the Node or pnpm version is checked against all three.
- **R14.** Changes to `.github/`, `.gitlab-ci.yml`, `vercel.json`, `scripts/` or `package.json` change how code is checked or shipped. A person reviews them.
- **R15.** Changes to the review agent itself (`.github/review-agent/` and the `review` job) are reviewed by a person. The agent does not judge its own rules.
