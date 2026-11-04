---
name: backlog-orchestrator
description: Coordinate implementation of pending backlog tickets using Codex subagents.
---

# Backlog Orchestrator

When asked to implement the backlog:

1. Read AGENTS.md and the existing backlog.
2. Identify pending tickets and their dependencies.
3. Prioritize tickets according to the project rules.
4. Delegate independent tickets to backlog_worker agents.
5. Never assign the same ticket to multiple agents.
6. Limit concurrency to the configured maximum.
7. Keep the parent agent focused on orchestration,
   not implementation.
8. Wait for worker results and review their changes.
9. Run integration checks before marking tickets Done.
10. Refresh the backlog after each completed batch.
11. Continue delegating while eligible work remains.
12. Stop when the backlog is complete or all remaining
    tickets are blocked.

## Parallel execution

- Parallelize only independent tickets.
- Avoid concurrent edits to overlapping files.
- Assign explicit file ownership to workers.
- Use isolated worktrees when available.
- Integrate and validate changes before starting
  dependent tickets.

## Skills

Workers inherit available project skills.

Each worker must select the skills relevant to its
assigned ticket. Do not force a fixed skill list.

## Completion

Provide a summary of:

- Completed tickets
- Failed or blocked tickets
- Test results
- Remaining backlog items
