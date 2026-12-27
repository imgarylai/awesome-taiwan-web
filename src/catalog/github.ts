import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';

/** 建置前由 scripts/sync-github.ts 抓下來的 GitHub 狀態；不進版本控制。 */
const SNAPSHOT_PATH = join(process.cwd(), '.cache/github.json');
const API = 'https://api.github.com';

export type Difficulty = 'good-first-issue' | 'help-wanted' | 'unlabeled';

export interface OpenIssue {
  number: number;
  title: string;
  url: string;
  updatedAt: string;
  difficulty: Difficulty;
}

export type RepoStatus =
  | { found: false }
  | {
      found: true;
      fullName: string;
      stars: number;
      pushedAt: string;
      /** GitHub 認不出授權時為 null。 */
      license: string | null;
      language: string | null;
      archived: boolean;
      issues: OpenIssue[];
    };

export interface GithubSnapshot {
  fetchedAt: string;
  repos: Record<string, RepoStatus>;
}

interface ApiRepo {
  full_name: string;
  stargazers_count: number;
  pushed_at: string;
  license: { spdx_id: string } | null;
  language: string | null;
  archived: boolean;
  open_issues_count: number;
}

export interface ApiIssue {
  number: number;
  title: string;
  html_url: string;
  updated_at: string;
  user: { type: string } | null;
  labels: (string | { name?: string })[];
  pull_request?: unknown;
}

export function difficultyOf(labels: string[]): Difficulty {
  // 標籤常帶表情符號或連字號，例如「:sos: help-wanted」。
  const has = (pattern: RegExp) => labels.some((label) => pattern.test(label));
  if (has(/good[\s_-]first[\s_-]issue/i)) return 'good-first-issue';
  if (has(/help[\s_-]wanted/i)) return 'help-wanted';
  return 'unlabeled';
}

/** 去掉 PR 與機器人開的 issue（例如 Renovate 的 Dependency Dashboard）。 */
export function toOpenIssues(issues: ApiIssue[]): OpenIssue[] {
  return issues
    .filter((issue) => !issue.pull_request && issue.user?.type !== 'Bot')
    .map((issue) => ({
      number: issue.number,
      title: issue.title,
      url: issue.html_url,
      updatedAt: issue.updated_at,
      difficulty: difficultyOf(
        issue.labels.map((label) => (typeof label === 'string' ? label : (label.name ?? ''))),
      ),
    }));
}

/** 找不到時回傳 null；其他錯誤（額度用完、GitHub 故障）直接丟出，讓建置失敗、保留上一版網站。 */
async function get<T>(path: string): Promise<T | null> {
  const token = process.env.GITHUB_TOKEN;
  const response = await fetch(API + path, {
    headers: {
      accept: 'application/vnd.github+json',
      'user-agent': 'awesome-list-build',
      ...(token && { authorization: `Bearer ${token}` }),
    },
    signal: AbortSignal.timeout(20_000),
  });
  if (response.status === 404) return null;
  if (!response.ok) {
    const hint =
      response.headers.get('x-ratelimit-remaining') === '0' ? '（額度用完，請設定 GITHUB_TOKEN）' : '';
    throw new Error(`GitHub API ${path} 回應 ${response.status}${hint}`);
  }
  return (await response.json()) as T;
}

export async function fetchRepoStatus(repo: string): Promise<RepoStatus> {
  const info = await get<ApiRepo>(`/repos/${repo}`);
  if (!info) return { found: false };
  // 每個 repo 最多取最近更新的 100 筆。沒有 open issue 就省一次請求。
  const issues = info.open_issues_count
    ? await get<ApiIssue[]>(`/repos/${info.full_name}/issues?state=open&sort=updated&per_page=100`)
    : [];
  const license = info.license?.spdx_id;
  return {
    found: true,
    fullName: info.full_name,
    stars: info.stargazers_count,
    pushedAt: info.pushed_at,
    license: license && license !== 'NOASSERTION' ? license : null,
    language: info.language,
    archived: info.archived,
    issues: toOpenIssues(issues ?? []),
  };
}

export function writeGithubSnapshot(snapshot: GithubSnapshot): void {
  mkdirSync(dirname(SNAPSHOT_PATH), { recursive: true });
  writeFileSync(SNAPSHOT_PATH, JSON.stringify(snapshot, null, 2));
}

export function readGithubSnapshot(): GithubSnapshot {
  if (!existsSync(SNAPSHOT_PATH)) {
    throw new Error('找不到 .cache/github.json，請先執行 npm run sync');
  }
  return JSON.parse(readFileSync(SNAPSHOT_PATH, 'utf8')) as GithubSnapshot;
}
