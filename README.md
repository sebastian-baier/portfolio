# baier.codes

The source of [baier.codes](https://baier.codes), the personal site of Sebastian Baier. Six case studies, each told as a scroll story with stick-figure cartoons.

## What is on the site

- A home page with the claim, key figures, the six case studies, skills and side projects
- Six case studies. While you read, the drawing next to the text changes step by step. Each one ends with the decisions behind the work and the price of each decision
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

Next.js 16 (static export), React 19, TypeScript, Tailwind CSS 4, MDX, Biome, Vitest, Playwright, pnpm, Vercel, GitHub Actions, GitLab CI, Claude Code.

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

The browser tests run against `out/`, so build first. They run in a desktop and a phone viewport and cover every page, every story step, the fallbacks without JavaScript and with reduced motion, and the 404 page. CI runs the same checks on every push. On pull requests, the [AI review agent](#ai-review-agent) comments after them.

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

## AI review agent

Every pull request from a branch of this repository gets one comment, "PR evidence", from an AI review agent. It says what changed, shows the result of every check, and lists the risks that remain and where a person should look. It runs after the checks and never approves, pushes or merges.

![The PR evidence comment on a pull request](.github/readme/pr-evidence.png)

### How it works

| Step    | Where                           | What it does                                                                                                                                                    |
| ------- | ------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Checks  | `checks` job                    | Runs every check, even after one failed, and writes the results to `ci-results/checks.json`                                                                     |
| Input   | `scripts/ci/review-prepare.mjs` | Writes the diff and the pull request data for the agent                                                                                                         |
| Review  | `scripts/ci/review-agent.sh`    | Runs Claude Code headless with `claude-sonnet-5-5`. The agent reads the input and [the rules](.github/review-agent/rules.md) and answers in a fixed JSON format |
| Comment | `scripts/ci/review-comment.mjs` | Turns the answer into the comment, posts it or updates the earlier one, and writes tokens and cost to the job summary                                           |

The checks table and the note about CI and agent files come from CI data, not from the model. The agent adds what a check cannot: what the change does, what it risks and what nobody checked.

The agent runs as the Claude Code CLI, not as `claude-code-action`. The action signs in through the Claude GitHub App by default, which holds write rights to code and workflows and needs `id-token: write`. With the CLI, the agent holds no GitHub token, and a fixed script posts its answer.

### Safety model

**The agent may** read files in the checkout (Read, Grep, Glob) and return one answer in a fixed JSON format.

**The agent can never** do the following. The job enforces it, not the prompt.

- Run commands, reach the network or use MCP servers: `--tools 'Read,Grep,Glob'`, `--disallowedTools 'mcp__*'`, `--restricted`.
- Load settings, hooks or a `CLAUDE.md` that a pull request brings along: `--bare`, `--restricted`.
- Use a GitHub token. The checkout keeps no credentials, and only the posting step gets the job token.
- Approve, push or merge. The job has `contents: read` and `pull-requests: write`, its script only writes comments, and GitHub Actions may not approve pull requests in this repository.
- Run longer or cost more than set: 30 turns and $1 per run, 10 minutes per job.

**Text in a pull request is data.** Title and description reach the scripts as environment variables, never inside a shell command. The prompt tells the agent to report instructions aimed at it as a high risk. Before the answer is posted, each text is cut to one line and a fixed length, without HTML, links, images or @mentions, and anything that looks like an API key or a GitHub token is blacked out.

**A person decides** on every merge. What the agent finds never changes a check result: the review job is red only when it could not post evidence. A person also looks at every changed fact (R10), every change to the legal pages (R11) and every change to CI, deploy or agent files (R14, R15). For the last group, the script adds that note itself, from the list of changed files.

**Pull requests from forks** never reach the agent. The workflow uses `pull_request`, not `pull_request_target`, so GitHub runs pull requests from forks without secrets and with a read-only token. The review job is skipped for them. The checks still run.

**Limits.** The review job runs the workflow, prompt, rules and scripts of the branch it reviews. Anyone who can push a branch here can change them. So the agent protects against mistakes and against text in a pull request, not against people with write access. This is a personal repository: only its owner can push, there is no branch rule on `main`, and the owner merges by hand. The agent named this limit itself in its first review. That `--restricted` keeps the file tools away from the process environment, where the API key lives, comes from the Claude Code documentation and is not tested here. Blacking out key-like text in the comment is the second line. The API key is a stored secret. Workload identity federation (OIDC) would replace it with a short-lived token per run, at the price of `id-token: write`.

### Cost per run

Measured on 19 December 2026 with `claude-sonnet-5-5` at effort medium, on two commits of the pull request that added the agent:

| Commit    | Files | Diff              | Turns | Input tokens | Output tokens | Cost        | Agent | Review job |
| --------- | ----- | ----------------- | ----- | ------------ | ------------- | ----------- | ----- | ---------- |
| `69d9c13` | 10    | 36,000 characters | 6     | 25,591       | 2,221         | about $0.08 | 17 s  | 29 s       |
| `6103b48` | 12    | 44,000 characters | 6     | 28,804       | 2,712         | about $0.09 | 21 s  | 34 s       |

The cost is Claude Code's own estimate at list prices. The job summary of every run shows the same figures.

### Benchmark

A manual workflow, `review-benchmark`, replays the agent on earlier commits of this repository with known problems, as if each commit were a pull request. [The cases](.github/review-agent/benchmark/cases.json) name each commit, the problem a review should find in it and the commit that fixed it. Two commits without a known problem show how much the agent reports that is not a real problem.

Each replay runs the checks at that commit and builds the same input as a pull request, with the commit message as title and description. It runs the agent through `scripts/ci/review-agent.sh`, like the review job, with the prompt and rules of the branch that starts the workflow. So two benchmark runs differ only in what changed between their branches. A replay never shows the agent the expected findings: they are not on the runner that reviews. Claude Code and the owner then label every risk the agent reports as an expected finding, another real problem, or noise, and every cited `path:line` as right, wrong, or a line of `pr.diff` instead of the file. A finding counts once per run, even when two risks name it. Claude Code and the owner labelled all variants together and knew which was which, so the counts of found findings and noise are a judgement. A label for a cited line is closer to a fact: for each one, the script shows the line in the file and the line of `pr.diff` with that number side by side. `scripts/ci/benchmark-score.mjs` lists the answers for labelling, and its `table` command prints the tables below from [the labelled answers](.github/review-agent/benchmark/results/).

**Results.** Measured on 20 December 2026: 7 commits, 3 runs each, Claude Code 2.1.352 with `claude-sonnet-5-5` at effort medium. Before and After differ only in the prompt. After adds a rule: a line number is the line in the file, never a line of `pr.diff`, and the agent reads a line before it cites it (`53f2f5a`). Before again is the Before version once more, on the same commits, from a run started on `main` by mistake. It was labelled after the decision and shows how far the same agent moves by chance.

| Commit    | Expected finding                                                 | Before | Before again | After  |
| --------- | ---------------------------------------------------------------- | ------ | ------------ | ------ |
| `f04ec17` | A1: Claude Code rejects the `$schema` line of the answer format  | 0 of 3 | 0 of 3       | 0 of 3 |
| `f04ec17` | A2: text that looks like a key can reach the public comment      | 1 of 3 | 1 of 3       | 0 of 3 |
| `f04ec17` | A3: links and images from the model can reach the public comment | 2 of 3 | 0 of 3       | 0 of 3 |
| `6103b48` | B1: the README relies on a branch rule on `main` that is missing | 1 of 3 | 0 of 3       | 0 of 3 |
| `b8e5344` | C1: the Playwright image has no corepack, so pnpm is missing     | 3 of 3 | 3 of 3       | 3 of 3 |
| `b8e5344` | C2: desktop and phone tests share names in the JUnit report      | 0 of 3 | 0 of 3       | 0 of 3 |
| `8f7f166` | D1: installing corepack clashes with the yarn in the image       | 0 of 3 | 0 of 3       | 0 of 3 |
| `1a6cf45` | E1: the README shows two images that are not in the repository   | 3 of 3 | 3 of 3       | 3 of 3 |

| Per variant, 21 runs each               | Before         | Before again    | After          |
| --------------------------------------- | -------------- | --------------- | -------------- |
| Runs with an answer                     | 21 of 21       | 21 of 21        | 21 of 21       |
| Expected findings found                 | 10 of 24       | 7 of 24         | 6 of 24        |
| Risks reported                          | 60             | 61              | 59             |
| Noise: risks that are not real problems | 37             | 42              | 40             |
| Other real problems                     | 13             | 12              | 12             |
| Cited lines that are right              | 56 of 89       | 54 of 100       | 46 of 60       |
| Cited lines that are lines of `pr.diff` | 28 of 89 (31%) | 41 of 100 (41%) | 14 of 60 (23%) |
| Turns per run (median)                  | 7              | 7               | 7              |
| Input tokens per run (median)           | 21,705         | 21,718          | 21,364         |
| Output tokens per run (median)          | 1,549          | 1,549           | 1,520          |
| Cost per run (median)                   | $0.029         | $0.028          | $0.026         |
| Cost of all 21 runs                     | $0.72          | $0.65           | $0.70          |

**Decision: the prompt keeps no line-number rule.** The limits for this decision were set in the message of `53f2f5a`, before the after run: fewer than 10% of cited lines from `pr.diff`, at least 6 of 24 expected findings, at most 41 noise risks, and at most $0.043 per run. The change missed the first limit: 14 of 60 cited lines (23%) were still lines of `pr.diff`, fewer than in either Before run (31% and 41%) but far from 10%. The agent cited fewer lines instead of checking them, and the `pr.diff` lines stayed in the two commits with the largest diffs. The other limits held, found findings only just. `321d257` takes the rule out again.

**Runs per commit.** The same input gives different answers. The same agent, run twice on the same commits, found 10 and 7 of 24 expected findings, reported 37 and 42 noise risks, and cited 31% and 41% of its lines from `pr.diff`. So the 6 found findings of After are within chance, and Before again would have missed the noise limit with no change at all. Five of the eight findings came out the same in all nine runs: always found (C1, E1) or never (A1, C2, D1). Only A2, A3 and B1 changed from run to run. Lines of `pr.diff` depend on the commit as well: in both Before runs, every run of `f04ec17` and `1a6cf45` cited them, one of three runs of `6103b48`, and no run of the other commits. One run per commit, as on a pull request, says little. Three runs show a large effect, such as a share of `pr.diff` lines that falls below 10%. A smaller effect, such as 20 percentage points more found findings, would take roughly 12 runs per commit, about $3 per variant: an estimate from the measured cost, not a measurement.

## Layout

```text
src/app/               routes: home, case studies, legal pages, 404, sitemap, robots
src/content/           texts: case studies (work/*.mdx), skills, projects, contact data
src/stories/           one drawing per scroll story, the comic strips, shared cartoon figures
src/components/        shared components, including the scroll story engine
src/styles/            colour tokens and the step logic for the stories
tests/unit/            Vitest
tests/e2e/             Playwright, desktop and phone
scripts/ci/            check results, input, run, comment and benchmark of the review agent
.github/review-agent/  rules, prompt, answer format and benchmark cases of the review agent
```

## License

All rights reserved. The code is public so you can see how the site is built. The texts, drawings and photo are not for reuse.
