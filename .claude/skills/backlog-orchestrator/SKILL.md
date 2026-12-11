---
name: backlog-orchestrator
description: Coordinate implementation of pending backlog tickets by delegating them to backlog-worker subagents. Use when the user asks to implement, work through, or orchestrate the backlog.
---

# Backlog Orchestrator

When asked to implement the backlog:

1. Read `AGENTS.md`, `memory.md`, and `backlog/index.md`.
2. Identify pending tickets and their dependencies.
3. Prioritize tickets according to the project rules.
4. Delegate independent tickets to `backlog-worker` subagents with the Agent
   tool (`subagent_type: "backlog-worker"`).
5. Never assign the same ticket to multiple agents.
6. Run at most three workers concurrently.
7. Keep the parent agent focused on orchestration, not implementation.
8. Wait for worker results and review their changes.
9. Run the integration checks from `AGENTS.md` before marking tickets Done.
10. Refresh the backlog after each completed batch.
11. Continue delegating while eligible work remains.
12. Stop when the backlog is complete or all remaining tickets are blocked.

## Parallel execution

- Parallelize only independent tickets.
- Avoid concurrent edits to overlapping files.
- Assign explicit file ownership to each worker in its prompt.
- Use isolated worktrees (`isolation: "worktree"`) when workers could touch
  shared files, and integrate their branches before starting dependent tickets.
- Integrate and validate changes before starting dependent tickets.

## Skills

Workers can use the project skills in `.claude/skills/`. Each worker selects
the skills relevant to its ticket. Do not force a fixed skill list.

## Completion

Provide a summary of:

- Completed tickets
- Failed or blocked tickets
- Test results
- Remaining backlog items
