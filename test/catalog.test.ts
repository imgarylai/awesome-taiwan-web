import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { parse } from 'yaml';
import { groupByCategory, loadProjects, parseProject } from '../src/catalog/catalog.ts';
import { CATEGORIES } from '../src/catalog/categories.ts';
import { renderReadme } from '../src/catalog/readme.ts';

const yaml = (extra = '') => `
name: demo
repo: someone/demo
category: payment
description: 介紹
descriptionEn: Demo.
license: MIT
${extra}`;

test('所有專案檔都合法，且沒有重複的 repo', () => {
  const repos = loadProjects().map((project) => project.repo.toLowerCase());
  assert.ok(repos.length > 0);
  assert.equal(new Set(repos).size, repos.length);
});

test('錯誤訊息會指出檔名；不認得的欄位與危險的套件名稱會被擋下', () => {
  assert.throws(() => parseProject('bad', yaml('unknown: 1')), /bad\.yaml/);
  assert.throws(() => parseProject('bad', yaml('package: { registry: npm, name: "--global" }')));
  assert.throws(() => parseProject('bad', yaml('package: { registry: npm, name: "a; rm" }')));
  assert.throws(() => parseProject('bad', yaml('package: { registry: packagist, name: a/b }')), /類別/);
  assert.throws(() => parseProject('bad', yaml('demo: "javascript:alert(1)"')));
});

test('JS/TS 專案排在同分類的其他專案前面', () => {
  const php = parseProject('a-php', yaml('package: { registry: packagist, name: a/b, import: A }'));
  const npm = parseProject('z-npm', yaml('package: { registry: npm, name: z }'));
  const [group] = groupByCategory([php, npm]);
  assert.deepEqual(group?.projects.map((project) => project.slug), ['z-npm', 'a-php']);
});

test('README 列出每個專案與授權，並標示維護者的專案', () => {
  const own = parseProject('own', yaml().replace('someone/demo', 'imgarylai/demo'));
  const readme = renderReadme([own]);
  assert.match(readme, /imgarylai\/demo\)\*\* `本站維護者的專案`/);
  assert.match(readme, /授權：MIT/);
});

test('投稿表單的分類選項與分類定義一致', () => {
  const form = parse(readFileSync('.github/ISSUE_TEMPLATE/submit.yml', 'utf8'));
  const field = form.body.find((item: { id?: string }) => item.id === 'category');
  assert.deepEqual(field.attributes.options, CATEGORIES.map((category) => category.name));
});
