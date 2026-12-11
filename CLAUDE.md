# CLAUDE.md

`AGENTS.md` is the single source of truth for repository working rules. Edit
rules there rather than duplicating them here.

@AGENTS.md

## Claude Code specifics

- Skills and subagents are installed globally (`~/.claude/`), not in this
  repository. The workflows used here are `backlog-orchestrator` (delegates
  tickets to the `backlog-worker` subagent, at most three at once) and
  `sonar-remediation` (files SonarCloud issues as backlog tickets and runs the
  orchestrator over them, using `scripts/sonar-issues.cjs`).
- In the Bash tool, `npm`/`npx` work directly; the `.cmd` launchers in
  `AGENTS.md` are for PowerShell.
