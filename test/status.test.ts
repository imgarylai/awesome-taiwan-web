import assert from 'node:assert/strict';
import { test } from 'node:test';
import { parseProject } from '../src/catalog/catalog.ts';
import { difficultyOf, toOpenIssues, type ApiIssue, type RepoStatus } from '../src/catalog/github.ts';
import { assessHealth } from '../src/catalog/health.ts';

const now = new Date('2026-12-26T00:00:00Z');
const project = parseProject(
  'demo',
  `{ name: demo, repo: a/demo, category: other, description: 介紹, descriptionEn: Demo., license: MIT, package: { registry: npm, name: demo } }`,
);
const repo: Extract<RepoStatus, { found: true }> = {
  found: true, fullName: 'a/demo', stars: 1, pushedAt: '2026-12-01T00:00:00Z',
  license: 'MIT', language: 'TypeScript', archived: false, issues: [],
};
const checkedAt = now.toISOString();
const passed = { package: { ok: true, checkedAt } };
const level = (status: RepoStatus, checks = passed) => assessHealth(project, status, checks, now).level;

test('健康狀況', () => {
  assert.equal(level(repo), 'ok');
  assert.equal(level({ ...repo, license: null }), 'ok');
  assert.equal(level({ ...repo, pushedAt: '2025-12-27T00:00:00Z' }), 'ok');
  assert.equal(level({ ...repo, pushedAt: '2025-12-25T00:00:00Z' }), 'warning');
  assert.equal(level({ ...repo, archived: true }), 'warning');
  assert.equal(level({ ...repo, license: 'GPL-3.0' }), 'warning');
  assert.equal(level({ ...repo, fullName: 'b/demo' }), 'warning');
  assert.equal(level({ found: false }), 'broken');
  assert.equal(level(repo, { package: { ok: false, checkedAt } }), 'broken');
  assert.equal(assessHealth(project, repo, undefined, now).level, 'unknown');
});

test('難度認得常見的標籤寫法', () => {
  assert.equal(difficultyOf(['Good First Issue']), 'good-first-issue');
  assert.equal(difficultyOf(['help wanted', 'good-first-issue']), 'good-first-issue');
  assert.equal(difficultyOf([':sos: help-wanted']), 'help-wanted');
  assert.equal(difficultyOf(['bug']), 'unlabeled');
});

test('issue 清單排除 PR 與機器人', () => {
  const issue: ApiIssue = {
    number: 1, title: 't', html_url: 'https://github.com/a/demo/issues/1', updated_at: checkedAt,
    user: { type: 'User' }, labels: [{ name: 'help wanted' }],
  };
  const result = toOpenIssues([
    issue,
    { ...issue, number: 2, pull_request: {} },
    { ...issue, number: 3, user: { type: 'Bot' } },
  ]);
  assert.deepEqual(result.map(({ number, difficulty }) => [number, difficulty]), [[1, 'help-wanted']]);
});
