# CLAUDE.md

`AGENTS.md` is the single source of truth for repository working rules. It is
shared with other coding agents, so edit it there rather than duplicating rules
here.

@AGENTS.md

## Claude Code specifics

- Project subagent: `.claude/agents/backlog-worker.md` implements exactly one
  assigned backlog ticket.
- Project skills: `.claude/skills/` (`backlog-orchestrator`, `apple-design`,
  `frontend-design`). The orchestrator delegates to `backlog-worker` with at
  most three concurrent workers.
- The Codex equivalents and the mapping between both sets are listed in
  `AGENTS.md` under "Agent configuration". Keep both sets in step.
- In the Bash tool, `npm`/`npx` work directly; the `.cmd` launchers in
  `AGENTS.md` are for PowerShell.
