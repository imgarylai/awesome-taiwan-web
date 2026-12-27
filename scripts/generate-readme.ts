/**
 * 由 data/projects 產生 README.md。
 *   npm run readme              寫入
 *   npm run readme -- --check   只比對，不一致時以非零結束（給 CI 用）
 */
import { readFileSync, writeFileSync } from 'node:fs';
import { loadProjects } from '../src/catalog/catalog.ts';
import { renderReadme } from '../src/catalog/readme.ts';

const readme = renderReadme(loadProjects());
if (process.argv.includes('--check')) {
  if (readFileSync('README.md', 'utf8') !== readme) {
    console.error('README.md 與 data/projects 不一致，請執行 npm run readme');
    process.exitCode = 1;
  }
} else {
  writeFileSync('README.md', readme);
}
