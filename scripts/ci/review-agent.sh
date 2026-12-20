#!/usr/bin/env bash
# The review agent: Claude Code, headless, with read-only tools. The review job in ci.yml and the
# benchmark in review-benchmark.yml both run the agent through this script, so both run the same
# agent: same CLI version, model, effort, tools and limits. Safety model: README, section
# "AI review agent".
#
#   review-agent.sh install   installs the pinned Claude Code version
#   review-agent.sh run       reviews the checkout in the current folder, answer in ci-results/
#
# REVIEW_AGENT_DIR: the folder with prompt.md and evidence.schema.json (default .github/review-agent)
set -euo pipefail

CLAUDE_CODE_VERSION=2.1.352
config="${REVIEW_AGENT_DIR:-.github/review-agent}"

case "${1:-}" in
  install)
    npm install --global "@anthropic-ai/claude-code@${CLAUDE_CODE_VERSION}"
    ;;
  run)
    installed="$(claude --version)"
    if [[ "$installed" != *"$CLAUDE_CODE_VERSION"* ]]; then
      echo "Expected Claude Code ${CLAUDE_CODE_VERSION}, found ${installed}." >&2
      exit 1
    fi
    mkdir -p ci-results
    # The agent can only read files in this folder: no shell, no network tools, no MCP servers,
    # no GitHub token. --bare and --restricted ignore any .claude/ settings, hooks and CLAUDE.md
    # in the checkout.
    claude -p 'Review this pull request. Start with ci-results/pr.json.' \
      --bare --restricted \
      --tools 'Read,Grep,Glob' --disallowedTools 'mcp__*' \
      --permission-mode dontAsk \
      --model claude-sonnet-5-5 --effort medium \
      --max-turns 30 --max-budget-usd 1 \
      --append-system-prompt-file "${config}/prompt.md" \
      --json-schema "$(cat "${config}/evidence.schema.json")" \
      --output-format json --no-session-persistence \
      > ci-results/agent.json 2> >(tee ci-results/agent.err >&2)
    ;;
  *)
    echo 'Usage: review-agent.sh install|run' >&2
    exit 2
    ;;
esac
