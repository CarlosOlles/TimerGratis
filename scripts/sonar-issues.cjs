#!/usr/bin/env node
// Lists open SonarCloud issues for this public project, grouped by file.
// Read-only: uses the public Web API, needs no token, and never changes issues.
//
// Usage:
//   node scripts/sonar-issues.cjs            human-readable summary
//   node scripts/sonar-issues.cjs --json     machine-readable output
//   node scripts/sonar-issues.cjs --wait-for <sha>
//       wait (up to 15 minutes) until SonarCloud has analysed <sha> first

const PROJECT = process.env.SONAR_PROJECT_KEY || 'CarlosOlles_TimerGratis';
const BRANCH = process.env.SONAR_BRANCH || 'master';
const API = 'https://sonarcloud.io/api';
const SHA_PATTERN = /^[0-9a-f]{40}$/;

const args = process.argv.slice(2);
const asJson = args.includes('--json');
const waitIndex = args.indexOf('--wait-for');
const waitFor = waitIndex === -1 ? undefined : args[waitIndex + 1];

async function get(path, params) {
  const url = `${API}/${path}?${new URLSearchParams(params)}`;
  const response = await fetch(url);
  if (!response.ok) throw new Error(`${response.status} ${response.statusText}: ${url}`);
  return response.json();
}

async function lastAnalysedRevision() {
  const data = await get('project_analyses/search', { project: PROJECT, branch: BRANCH, ps: '1' });
  return data.analyses[0]?.revision;
}

async function waitForRevision(sha) {
  if (!SHA_PATTERN.test(sha)) throw new Error('--wait-for needs a full 40-character lowercase SHA');
  const deadline = Date.now() + 15 * 60 * 1000;
  while (Date.now() < deadline) {
    if ((await lastAnalysedRevision()) === sha) return;
    await new Promise((resolve) => setTimeout(resolve, 20_000));
  }
  throw new Error(`SonarCloud did not analyse ${sha} within 15 minutes`);
}

async function openIssues() {
  const issues = [];
  for (let page = 1; ; page += 1) {
    const data = await get('issues/search', {
      componentKeys: PROJECT,
      branch: BRANCH,
      resolved: 'false',
      ps: '500',
      p: String(page),
    });
    issues.push(...data.issues);
    if (page * 500 >= data.paging.total) return issues;
  }
}

async function main() {
  if (waitFor) await waitForRevision(waitFor);
  const revision = await lastAnalysedRevision();
  const byFile = new Map();
  for (const issue of await openIssues()) {
    const file = issue.component.slice(PROJECT.length + 1);
    if (!byFile.has(file)) byFile.set(file, []);
    byFile.get(file).push({
      key: issue.key,
      rule: issue.rule,
      severity: issue.severity,
      type: issue.type,
      line: issue.line ?? null,
      message: issue.message,
      url: `https://sonarcloud.io/project/issues?id=${PROJECT}&open=${issue.key}`,
    });
  }
  const files = [...byFile].map(([file, issues]) => ({ file, issues }));
  const total = files.reduce((sum, group) => sum + group.issues.length, 0);

  if (asJson) {
    console.log(JSON.stringify({ project: PROJECT, branch: BRANCH, revision, total, files }, null, 2));
    return;
  }
  console.log(`${PROJECT}@${BRANCH} analysed revision ${revision}: ${total} open issue(s)`);
  for (const { file, issues } of files) {
    console.log(`\n${file}`);
    for (const issue of issues) {
      console.log(`  ${issue.severity} ${issue.type} ${issue.rule} L${issue.line ?? '-'}: ${issue.message}`);
    }
  }
}

main().catch((error) => {
  console.error(error.message);
  process.exitCode = 1;
});
