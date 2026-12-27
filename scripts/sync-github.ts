import { loadProjects } from '../src/catalog/catalog.ts';
import { fetchRepoStatus, writeGithubSnapshot } from '../src/catalog/github.ts';

const projects = loadProjects();
const entries = await Promise.all(
  projects.map(async (project) => [project.slug, await fetchRepoStatus(project.repo)] as const),
);
writeGithubSnapshot({ fetchedAt: new Date().toISOString(), repos: Object.fromEntries(entries) });
console.log(`已更新 ${entries.length} 個專案的 GitHub 狀態`);
