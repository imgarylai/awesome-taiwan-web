import { readdirSync, readFileSync } from 'node:fs';
import { basename, join } from 'node:path';
import { parse } from 'yaml';
import { z } from 'zod';
import { SITE } from '../site.ts';
import { CATEGORIES, type CategoryId } from './categories.ts';
import { REGISTRIES, type RegistryId } from './registries.ts';

const PROJECTS_DIR = join(process.cwd(), 'data/projects');

const categoryIds = CATEGORIES.map((category) => category.id) as [CategoryId, ...CategoryId[]];
const registryIds = Object.keys(REGISTRIES) as [RegistryId, ...RegistryId[]];

const packageSchema = z
  .strictObject({
    registry: z.enum(registryIds),
    // 名稱會進到安裝指令，只收各平台合法的字元，也不能以「-」開頭。
    name: z.string().regex(/^[@\w][\w@./-]*$/, '套件名稱含有不允許的字元'),
    /** 匯入檢查用的名稱：PHP 類別、Python 模組等。省略時與套件同名。 */
    import: z.string().regex(/^[\w@./\\-]+$/).optional(),
  })
  .refine((pkg) => pkg.import || (pkg.registry !== 'packagist' && pkg.registry !== 'pypi'), {
    message: 'packagist 要在 import 填一個類別名稱，pypi 要填模組名稱',
  });

export const projectSchema = z.strictObject({
  name: z.string().min(1),
  repo: z.string().regex(/^[\w.-]+\/[\w.-]+$/, 'repo 要寫成 owner/name'),
  category: z.enum(categoryIds),
  description: z.string().min(1).max(80),
  descriptionEn: z.string().min(1).max(120),
  license: z.string().min(1),
  /** 程式碼以外另有授權（例如資料集）時的說明。 */
  licenseNote: z.string().optional(),
  demo: z.url({ protocol: /^https$/ }).optional(),
  package: packageSchema.optional(),
});

export type PackageRef = z.infer<typeof packageSchema>;

export interface Project extends z.infer<typeof projectSchema> {
  /** 檔名，同時是網站上的錨點。 */
  slug: string;
  repoUrl: string;
  /** 主打的 JS/TS 專案：發佈在 npm 上。 */
  isFeatured: boolean;
  isByMaintainer: boolean;
}

export function parseProject(slug: string, source: string): Project {
  const result = projectSchema.safeParse(parse(source));
  if (!result.success) {
    throw new Error(`data/projects/${slug}.yaml 格式不對：\n${z.prettifyError(result.error)}`);
  }
  const project = result.data;
  return {
    ...project,
    slug,
    repoUrl: `https://github.com/${project.repo}`,
    isFeatured: project.package?.registry === 'npm',
    isByMaintainer: project.repo.split('/')[0] === SITE.maintainer.github,
  };
}

export function loadProjects(): Project[] {
  return readdirSync(PROJECTS_DIR)
    .filter((file) => file.endsWith('.yaml'))
    .map((file) =>
      parseProject(basename(file, '.yaml'), readFileSync(join(PROJECTS_DIR, file), 'utf8')),
    );
}

/** 依分類分組，略過空分類；每組內 JS/TS 專案在前，其餘依檔名排序。 */
export function groupByCategory(projects: Project[]) {
  return CATEGORIES.map((category) => ({
    ...category,
    projects: projects
      .filter((project) => project.category === category.id)
      .sort(
        (a, b) =>
          Number(b.isFeatured) - Number(a.isFeatured) || (a.slug < b.slug ? -1 : 1),
      ),
  })).filter((group) => group.projects.length > 0);
}
