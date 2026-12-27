/**
 * 檢查套件能否安裝匯入、示範頁連結是否有效。
 *   npm run health              檢查全部，寫入 data/health.json
 *   npm run health -- <slug>…   只檢查指定專案，不寫檔；有問題時以非零結束（給 PR 用）
 */
import { loadProjects, type Project } from '../src/catalog/catalog.ts';
import {
  readHealthReport,
  writeHealthReport,
  type CheckResult,
  type HealthReport,
} from '../src/catalog/health.ts';
import { checkPackage, ToolMissingError } from './package-checkers.ts';

const CONCURRENCY = 4;

async function checkLink(url: string): Promise<void> {
  for (let attempt = 1; ; attempt++) {
    try {
      const response = await fetch(url, { signal: AbortSignal.timeout(15_000) });
      await response.body?.cancel();
      // 401、403、429 代表網站活著，只是擋自動程式。
      if (response.ok || [401, 403, 429].includes(response.status)) return;
      throw new Error(`HTTP ${response.status}`);
    } catch (error) {
      if (attempt === 3) throw error;
      await new Promise((resolve) => setTimeout(resolve, attempt * 2_000));
    }
  }
}

/** 工具不存在時回傳 undefined，呼叫端保留上一次的結果。 */
async function record(label: string, check: Promise<void>): Promise<CheckResult | undefined> {
  const checkedAt = new Date().toISOString();
  try {
    await check;
    console.log(`✓ ${label}`);
    return { ok: true, checkedAt };
  } catch (error) {
    const detail = error instanceof Error ? error.message : String(error);
    if (error instanceof ToolMissingError) {
      console.warn(`- ${label}：略過，${detail}`);
      return undefined;
    }
    console.error(`✗ ${label}：${detail}`);
    return { ok: false, checkedAt, detail };
  }
}

const slugs = process.argv.slice(2);
const projects = loadProjects();
const unknown = slugs.filter((slug) => !projects.some((project) => project.slug === slug));
if (unknown.length) throw new Error(`找不到專案：${unknown.join('、')}`);

const queue = slugs.length ? projects.filter((project) => slugs.includes(project.slug)) : [...projects];
const previous = readHealthReport();
const results = new Map<string, HealthReport[string]>();

async function checkProject({ slug, package: pkg, demo }: Project): Promise<void> {
  const [packageResult, demoResult] = await Promise.all([
    pkg && record(`${slug} 套件`, checkPackage(pkg)),
    demo && record(`${slug} 示範頁`, checkLink(demo)),
  ]);
  results.set(slug, {
    package: pkg && (packageResult || previous[slug]?.package),
    demo: demo ? demoResult || previous[slug]?.demo : undefined,
  });
}

await Promise.all(
  Array.from({ length: CONCURRENCY }, async () => {
    for (let project = queue.shift(); project; project = queue.shift()) await checkProject(project);
  }),
);

if (slugs.length) {
  const failed = [...results.values()].some((r) => r.package?.ok === false || r.demo?.ok === false);
  process.exitCode = failed ? 1 : 0;
} else {
  writeHealthReport(Object.fromEntries([...results].sort(([a], [b]) => (a < b ? -1 : 1))));
}
