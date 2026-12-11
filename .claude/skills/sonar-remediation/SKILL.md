---
name: sonar-remediation
description: Turn open SonarCloud issues for this repository into backlog tickets and resolve them with the backlog-orchestrator and backlog-worker subagents, repeating after each SonarCloud analysis until no actionable issue remains. Use when the user asks to fix, burn down, or automate SonarCloud/Sonar issues.
---

# SonarCloud remediation loop

SonarCloud runs Automatic Analysis on every push to `master` (scope in
`.sonarcloud.properties`). This skill reads its results, files tickets, and
delegates the fixes. It never changes issue status in SonarCloud: it has no
token and must not get one.

## Preconditions

1. `git status` is clean, the branch is `master`, and it matches `origin/master`.
   Otherwise stop and report; never stash or discard the user's work.
2. Invoking this skill authorizes committing on `master` and pushing to
   `origin master` for the fixes it makes. If the user's request suggests
   otherwise, ask before the first push.

## One iteration

1. Wait for SonarCloud to analyse the current commit and read the issues:

   ```bash
   node scripts/sonar-issues.cjs --wait-for "$(git rev-parse HEAD)" --json
   ```

2. If `total` is 0, stop: the loop is complete.
3. Triage each issue before filing it:
   - **Fix**: a real defect, vulnerability, or maintainability problem in code
     this repository owns.
   - **Human triage**: a false positive, an accepted risk (for example an
     offline developer script), or an issue whose fix would break a documented
     invariant in `memory.md` or `AGENTS.md`. Do not edit code for these; list
     them with their SonarCloud URL so the user can mark them in SonarCloud.
4. Group the **Fix** issues **by file**: one ticket per file, never one per
   issue, so that two workers never edit the same file. Create or update
   `backlog/SQ-NNN-<file-slug>.md` (next free `NNN`) containing:
   - the file, and each issue's key, rule, severity, line, message, and URL;
   - acceptance criteria: every listed issue is resolved by a behavior-preserving
     change, tests cover any changed behavior, and all quality gates pass;
   - file ownership: the file itself and its tests.
5. Add the tickets to a **SonarCloud tickets** table in `backlog/index.md`
   (create it below the parent tickets if missing) with status `Ready`.
6. Run the `backlog-orchestrator` skill restricted to the `Ready` SQ tickets
   (at most three workers; one file per worker).
7. After the batch, run every gate in `AGENTS.md`, then commit each ticket on
   `master` as `fix(sonar): <summary> (SQ-NNN)` and mark the ticket `Done` in
   the ticket and the index. Push to `origin master`.
8. Start the next iteration.

## Fixing rules

- Never silence an issue: no `// NOSONAR`, new `eslint-disable`, rule
  exclusions, or `.sonarcloud.properties` scope changes to hide code.
- Never weaken or delete tests to make a fix pass.
- Keep timer-domain invariants and the cue/lifecycle rules in `AGENTS.md`.
- If a fix needs a product decision, set the ticket to `Blocked` with the
  question instead of guessing.

## Stop conditions

Stop and report when any of these holds:

- SonarCloud reports no open issues.
- Every remaining issue is under human triage or in a `Blocked` ticket.
- An iteration closed none of the issues it targeted (no progress).
- Five iterations have run.

## Report

Summarize: issues closed per iteration, commits pushed, tickets `Done` and
`Blocked`, and the human-triage list with SonarCloud URLs.
