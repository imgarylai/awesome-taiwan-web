import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import type { Project } from './catalog.ts';
import type { RepoStatus } from './github.ts';

/** 每日檢查的結果，由 scripts/check-health.ts 寫入並進版本控制。 */
const REPORT_PATH = join(process.cwd(), 'data/health.json');
const STALE_AFTER_MONTHS = 12;

export interface CheckResult {
  ok: boolean;
  checkedAt: string;
  detail?: string;
}

/** 以專案 slug 為鍵。沒有紀錄代表還沒檢查過。 */
export type HealthReport = Record<string, { package?: CheckResult; demo?: CheckResult }>;

export type HealthLevel = 'ok' | 'warning' | 'broken' | 'unknown';

export interface Health {
  level: HealthLevel;
  label: string;
  reasons: string[];
}

const LABELS: Record<HealthLevel, string> = {
  ok: '正常',
  warning: '留意',
  broken: '有問題',
  unknown: '待檢查',
};

export function readHealthReport(): HealthReport {
  return existsSync(REPORT_PATH)
    ? (JSON.parse(readFileSync(REPORT_PATH, 'utf8')) as HealthReport)
    : {};
}

export function writeHealthReport(report: HealthReport): void {
  writeFileSync(REPORT_PATH, `${JSON.stringify(report, null, 2)}\n`);
}

function isStale(pushedAt: string, now: Date): boolean {
  const limit = new Date(now);
  limit.setUTCMonth(limit.getUTCMonth() - STALE_AFTER_MONTHS);
  return new Date(pushedAt) < limit;
}

export function assessHealth(
  project: Project,
  repo: RepoStatus,
  checks: HealthReport[string] = {},
  now = new Date(),
): Health {
  const broken: string[] = [];
  const warnings: string[] = [];

  if (!repo.found) {
    broken.push('GitHub repo 連結失效');
  } else {
    if (repo.archived) warnings.push('repo 已封存');
    if (repo.fullName.toLowerCase() !== project.repo.toLowerCase()) {
      warnings.push(`repo 已搬到 ${repo.fullName}`);
    }
    if (isStale(repo.pushedAt, now)) warnings.push(`超過 ${STALE_AFTER_MONTHS} 個月沒有更新`);
    if (repo.license && repo.license !== project.license) {
      warnings.push(`GitHub 上的授權是 ${repo.license}，與清單記載不同`);
    }
  }
  if (checks.package?.ok === false) broken.push('套件裝不起來或無法匯入');
  if (checks.demo?.ok === false) warnings.push('示範頁連結失效');

  const isUnchecked = (project.package && !checks.package) || (project.demo && !checks.demo);
  const level: HealthLevel = broken.length
    ? 'broken'
    : warnings.length
      ? 'warning'
      : isUnchecked
        ? 'unknown'
        : 'ok';
  return { level, label: LABELS[level], reasons: [...broken, ...warnings] };
}
