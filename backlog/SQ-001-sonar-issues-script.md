# SQ-001 — Sanitize terminal output in the SonarCloud issue lister

**Status:** Done
**Source:** SonarCloud analysis of `f2689fc`
**File ownership:** `scripts/sonar-issues.cjs` (no tests exist for this script)

## Issues

| Key | Rule | Severity | Line | Message |
| --- | --- | --- | --- | --- |
| [AaJk3dMiEmpZkSE7oGnj](https://sonarcloud.io/project/issues?id=CarlosOlles_TimerGratis&open=AaJk3dMiEmpZkSE7oGnj) | jssecurity:S5145 | MINOR | 82 | Log Injection via unsanitized user input |

The human-readable summary interpolates `SONAR_PROJECT_KEY`, `SONAR_BRANCH`,
and values returned by the SonarCloud Web API (revision, file paths, rule,
messages) straight into terminal output, so control characters or ANSI escape
sequences in those values reach the terminal.

## Acceptance criteria

- Every value written by the human-readable summary is stripped of control
  characters (including CR, LF, and ESC) before it is logged.
- The `--json` output stays byte-for-byte equivalent for ordinary data
  (`JSON.stringify` already escapes control characters).
- `--wait-for` and the read-only, token-free behavior are unchanged.
- No `NOSONAR`, new lint suppression, or analysis-scope change.
- All repository quality gates pass.

## Verification

- Run `node scripts/sonar-issues.cjs` and `node scripts/sonar-issues.cjs --json`
  against the live project and compare with the previous output.
- Confirm on the next SonarCloud analysis that the issue is closed.

## Implementation handoff

- Added a `clean()` helper to `scripts/sonar-issues.cjs` that drops C0
  (`U+0000`–`U+001F`, including CR, LF, ESC) and C1/DEL (`U+007F`–`U+009F`)
  characters by code point, and applied it to every interpolated value in the
  human-readable summary: project key, branch, revision, file, severity, type,
  rule, line, and message. A code-point filter is used instead of a
  control-character regex so ESLint `no-control-regex` needs no suppression.
- The `--json` branch, `--wait-for`, and the read-only, token-free requests are
  unchanged.
- Evidence (live project, revision `f2689fc`): the human-readable and `--json`
  outputs are byte-identical to the pre-change outputs (`diff` reported no
  differences). A sample string `a\r\nb\x1b[0m\x7f\x85é` is reduced to
  `ab[0mé`, so no line break or escape byte survives while printable and
  non-ASCII text is preserved.
- `npm run lint`, `npx eslint scripts/sonar-issues.cjs`, and
  `npx prettier --check` on the changed files pass. The script has no tests.
- Remaining: confirm on the next SonarCloud analysis that the issue is closed.
