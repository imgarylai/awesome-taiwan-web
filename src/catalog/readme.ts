import { newIssueUrl, SITE } from '../site.ts';
import { groupByCategory, type Project } from './catalog.ts';
import { REGISTRIES } from './registries.ts';

function renderProject(project: Project): string {
  const tags = [
    project.isFeatured && '`JS/TS`',
    project.isByMaintainer && '`本站維護者的專案`',
  ].filter(Boolean);
  const links = [
    `授權：${project.license}${project.licenseNote ? `（${project.licenseNote}）` : ''}`,
    project.package &&
      `[${REGISTRIES[project.package.registry].label}](${REGISTRIES[project.package.registry].url(project.package.name)})`,
    project.demo && `[線上示範](${project.demo})`,
  ].filter(Boolean);
  return [
    `- **[${project.name}](${project.repoUrl})** ${tags.join(' ')}`.trimEnd() + '<br>',
    `  ${project.description}<br>`,
    `  ${project.descriptionEn}<br>`,
    `  ${links.join(' · ')}`,
  ].join('\n');
}

export function renderReadme(projects: Project[]): string {
  const groups = groupByCategory(projects);
  return `<!-- 這個檔案由 npm run readme 產生，請改 data/projects 或 src/catalog/readme.ts，不要直接編輯。 -->

# ${SITE.name}

${SITE.tagline}，以 JavaScript 與 TypeScript 套件為主。

Open-source tools and data for building websites in Taiwan.

${groups.map((group) => `- [${group.name}](#${group.name})`).join('\n')}

${groups.map((group) => `## ${group.name}\n\n${group.projects.map(renderProject).join('\n')}`).join('\n\n')}

## 參與

- 推薦專案：[填表單](${newIssueUrl('submit.yml')})，或照[投稿說明](CONTRIBUTING.md)新增一個 YAML 檔並開 PR。
- 許願：[寫下你希望有人做的套件](${newIssueUrl('wish.yml')})。

本清單由 [${SITE.maintainer.name}](${SITE.maintainer.url}) 維護。維護者自己的專案用同一套標準，並標示「本站維護者的專案」。

## 授權

清單內容（\`data/\` 與本文件）以 [CC0 1.0](data/LICENSE) 釋出，程式碼以 [MIT](LICENSE) 授權。收錄的專案各有自己的授權，見每筆標示。
`;
}
