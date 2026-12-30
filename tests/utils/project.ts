import { cp, mkdir, mkdtemp, realpath, rm, symlink, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { dirname, join, relative, resolve } from 'node:path';
import { ESLint } from 'eslint';
import speclint from '../../index.ts';
import { ROOT } from './packagecopy.ts';

const UTILS = 'node_modules/@honeyglass/utils';
const NAMESPACE = `${speclint.meta.namespace}/`;

const TSCONFIG = {
  compilerOptions: {
    target: 'es2024',
    lib: ['es2024'],
    module: 'nodenext',
    strict: true,
    noEmit: true,
    allowImportingTsExtensions: true,
    skipLibCheck: true,
    jsx: 'preserve',
    types: ['node'],
  },
  include: ['**/*.ts', '**/*.tsx', '**/*.mts', '**/*.cts'],
};

/** A value that is no text stands in its file as JSON. */
type Files = Record<string, unknown>;

/**
 * `utils` says how `@honeyglass/utils` gets into the project: linked to the installed one as pnpm
 * links it, as a folder of its own, linked to a checkout beside the project, or not at all.
 * `home` is the folder whose `node_modules` holds it, the project's own without it.
 */
export type Project = {
  files: Files;
  manifest?: object;
  options?: object;
  utils?: 'installed' | 'folder' | 'linked' | 'missing';
  home?: string;
};

export type Finding = { rule: string; message: string; messageId: string | undefined };

/** What the own rules of `names` report in each file of a project on disk, under `recommended`. */
export async function lintProject(names: string[], project: Project) {
  const folder = await realpath(await mkdtemp(join(tmpdir(), 'speclint-project-')));
  try {
    const cwd = join(folder, 'project');
    await writeProject(cwd, project);
    const { recommended } = speclint.configs;
    const eslint = new ESLint({ cwd, overrideConfigFile: true, overrideConfig: recommended });
    const results = await eslint.lintFiles(['.']);
    return new Map(
      results.map(({ filePath, messages }): [string, Finding[]] => [
        relative(cwd, filePath),
        messages
          // A file ESLint cannot parse has a message with no rule.
          .map(({ ruleId, message, messageId }) => ({
            rule: ruleId?.replace(NAMESPACE, '') ?? '',
            message,
            messageId,
          }))
          .filter(({ rule }) => rule === '' || names.includes(rule)),
      ]),
    );
  } finally {
    await rm(folder, { recursive: true, force: true });
  }
}

async function writeProject(
  cwd: string,
  { files, manifest = {}, options = {}, utils = 'installed', home = '.' }: Project,
) {
  const compilerOptions = { ...TSCONFIG.compilerOptions, ...options };
  await writeFiles(cwd, {
    'package.json': { name: 'consumer', private: true, type: 'module', ...manifest },
    'tsconfig.json': { ...TSCONFIG, compilerOptions },
    ...files,
  });
  await linkPackages(['@types/node'], join(cwd, 'node_modules'));
  if (utils === 'installed')
    await linkPackages(['@honeyglass/utils'], join(cwd, home, 'node_modules'));
  const installed = await realpath(join(ROOT, UTILS));
  const target = join(cwd, home, UTILS);
  if (utils === 'folder') await cp(installed, target, { recursive: true });
  if (utils !== 'linked') return;
  const checkout = resolve(cwd, '../checkout');
  await cp(installed, checkout, { recursive: true });
  await mkdir(dirname(target), { recursive: true });
  await symlink(checkout, target);
}

async function writeFiles(folder: string, files: Files) {
  for (const [name, content] of Object.entries(files)) {
    const path = join(folder, name);
    await mkdir(dirname(path), { recursive: true });
    await writeFile(path, typeof content === 'string' ? content : JSON.stringify(content));
  }
}

/** Links installed packages of this repository into a `node_modules` folder. */
export async function linkPackages(names: string[], modules: string) {
  for (const name of names) {
    const link = join(modules, name);
    await mkdir(dirname(link), { recursive: true });
    await symlink(await realpath(join(ROOT, 'node_modules', name)), link);
  }
}
