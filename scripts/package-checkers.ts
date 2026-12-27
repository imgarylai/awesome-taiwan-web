import { execFile } from 'node:child_process';
import { mkdtemp, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import type { PackageRef } from '../src/catalog/catalog.ts';
import type { RegistryId } from '../src/catalog/registries.ts';

/** 本機沒有這個平台的工具，無法判斷套件好壞。 */
export class ToolMissingError extends Error {}

type Run = (command: string, ...args: string[]) => Promise<void>;
type Checker = (run: Run, pkg: PackageRef, dir: string) => Promise<void>;

/**
 * 在暫存資料夾執行指令。匯入會執行第三方程式碼，所以只傳入 PATH 與暫存的 HOME，
 * 不讓它看到 token 之類的環境變數。
 */
function runnerIn(dir: string): Run {
  const env = {
    PATH: process.env.PATH,
    HOME: dir,
    GOFLAGS: '-modcacherw',
    COMPOSER_ALLOW_SUPERUSER: '1',
  };
  return (command, ...args) =>
    new Promise((resolve, reject) => {
      execFile(command, args, { cwd: dir, env, timeout: 120_000 }, (error, stdout, stderr) => {
        if (!error) return resolve();
        if (error.code === 'ENOENT') return reject(new ToolMissingError(`找不到 ${command}`));
        const output = `${stderr}\n${stdout}`.split('\n').filter((line) => line.trim());
        reject(new Error(output.slice(0, 5).join('\n').slice(0, 400) || error.message));
      });
    });
}

/** 各平台的「裝得起來、匯入得了」。一律不執行套件的安裝腳本。 */
const CHECKERS: Record<RegistryId, Checker> = {
  async npm(run, pkg, dir) {
    await writeFile(join(dir, 'package.json'), '{"private":true,"type":"module"}');
    await run('npm', 'install', '--ignore-scripts', '--no-audit', '--no-fund', pkg.name);
    const code = 'await import(process.argv[1]); process.exit(0)';
    await run('node', '--input-type=module', '-e', code, pkg.import ?? pkg.name);
  },
  async packagist(run, pkg, dir) {
    await writeFile(join(dir, 'composer.json'), '{}');
    await run(
      'composer', 'require', '--no-interaction', '--no-scripts', '--no-plugins',
      '--ignore-platform-req=ext-*', pkg.name,
    );
    const code = 'require "vendor/autoload.php"; exit(class_exists($argv[1]) ? 0 : 1);';
    await run('php', '-r', code, '--', pkg.import!);
  },
  async rubygems(run, pkg, dir) {
    await run('gem', 'install', pkg.name, '--no-document', '--install-dir', dir);
    const code = 'Gem.use_paths(ARGV[0], [ARGV[0]]); require ARGV[1]';
    await run('ruby', '-e', code, dir, pkg.import ?? pkg.name);
  },
  async pypi(run, pkg, dir) {
    await run('python3', '-m', 'venv', 'venv');
    const python = join(dir, 'venv/bin/python');
    // 只收 wheel：從原始碼安裝會執行套件的 setup.py。
    await run(python, '-m', 'pip', 'install', '--quiet', '--only-binary', ':all:', pkg.name);
    await run(python, '-c', 'import importlib, sys; importlib.import_module(sys.argv[1])', pkg.import!);
  },
  async go(run, pkg, dir) {
    await run('go', 'mod', 'init', 'check');
    await run('go', 'get', pkg.name);
    await writeFile(join(dir, 'main.go'), `package main\n\nimport _ "${pkg.import ?? pkg.name}"\n\nfunc main() {}\n`);
    await run('go', 'build', '-o', 'check', '.');
  },
};

export async function checkPackage(pkg: PackageRef): Promise<void> {
  const dir = await mkdtemp(join(tmpdir(), 'awesome-check-'));
  try {
    await CHECKERS[pkg.registry](runnerIn(dir), pkg, dir);
  } finally {
    await rm(dir, { recursive: true, force: true });
  }
}
