# CLAUDE.md

`AGENTS.md` is the single source of truth for repository working rules. Edit
rules there rather than duplicating them here.

@AGENTS.md

## Claude Code specifics

- Project subagent: `.claude/agents/backlog-worker.md` implements exactly one
  assigned backlog ticket.
- Project skills: `.claude/skills/` (`backlog-orchestrator`,
  `sonar-remediation`). The orchestrator delegates to `backlog-worker` with at
  most three concurrent workers; `sonar-remediation` turns open SonarCloud
  issues into backlog tickets and runs the orchestrator over them.
- In the Bash tool, `npm`/`npx` work directly; the `.cmd` launchers in
  `AGENTS.md` are for PowerShell.
