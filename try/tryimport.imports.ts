import { anyError, trySync$ } from '@honeyglass/utils/ts';
import type { Rule } from '#core';
import { partsOf, ts } from '#core';
import { JSON_FRAME, JSON_VALUE, PLAIN_PATH, REFUSED_STEPS } from './limits.ts';

type Imports = Record<string, unknown>;
type Manifest = { folder: string; imports: Imports };

/**
 * The file a `#…` source leads to by the nearest package.json, resolved as Node does. Only a target
 * that is one string gives a file: conditions and a list depend on who loads the module.
 */
export const importedFile = (context: Rule.RuleContext, source: string) => {
  if (PLAIN_PATH.test(source.slice(1)) === false) return undefined;
  const { folder, imports } = manifestOf(
    realPartsOf(partsOf(context.filename)).slice(0, -1),
    manifestsOf(context),
  );
  const target = resolvedTarget(source, imports);
  return target === undefined ? undefined : `${folder}/${target}`;
};

/** The path without links. Of a file that is not saved yet, the folders that exist are resolved. */
const realPartsOf = (parts: string[]): string[] => {
  // Windows takes a drive alone, `C:`, for the folder the program runs in.
  if (parts.length < 2) return parts;
  const path = parts.join('/');
  const real = ts.sys.realpath?.(path) ?? path;
  // `realpath` answers a path that does not exist as it is, also behind a link.
  if (real !== path || ts.sys.fileExists(path)) return partsOf(real);
  return [...realPartsOf(parts.slice(0, -1)), ...parts.slice(-1)];
};

// An ESLint instance keeps one `languageOptions` per configuration, also when it lints again.
const manifestsByConfig = new WeakMap<object, Map<string, Manifest>>();

const manifestsOf = ({ languageOptions }: Rule.RuleContext) => {
  const manifests = manifestsByConfig.get(languageOptions) ?? new Map<string, Manifest>();
  manifestsByConfig.set(languageOptions, manifests);
  return manifests;
};

const manifestOf = (parts: string[], manifests: Map<string, Manifest>): Manifest => {
  const folder = parts.join('/');
  if (parts.length === 0 || parts.at(-1) === 'node_modules') return { folder, imports: {} };
  const manifest =
    manifests.get(folder) ?? manifestIn(folder) ?? manifestOf(parts.slice(0, -1), manifests);
  manifests.set(folder, manifest);
  return manifest;
};

const manifestIn = (folder: string) => {
  const path = `${folder}/package.json`;
  if (ts.sys.fileExists(path) === false) return undefined;
  const { data, error } = trySync$(() => importsIn(ts.sys.readFile(path) ?? ''));
  if (error === null) return { folder, imports: data };
  // A file that is too long or nested too deep: the import is reported, and the run goes on.
  if (anyError(error)) return { folder, imports: {} };
  throw error;
};

const importsIn = (text: string): Imports => {
  // TypeScript also takes comments and other text that is no JSON, and Node then loads nothing.
  if (JSON_FRAME.test(text.replace(JSON_VALUE, '0')) === false) return {};
  // `parseJson` answers a promise, and a rule has to answer at once.
  const answer: { config?: unknown; error?: unknown } = ts.parseConfigFileTextToJson('', text);
  if (answer.error !== undefined || isObject(answer.config) === false) return {};
  // TypeScript makes the value of a key `__proto__` the prototype.
  if (Object.hasOwn(answer.config, 'imports') === false) return {};
  const { imports } = answer.config;
  return isObject(imports) ? imports : {};
};

const isObject = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && Array.isArray(value) === false;

/** The path behind `./` that the entry of a source names. */
const resolvedTarget = (source: string, imports: Imports) => {
  const key = matchingKey(source, Object.keys(imports));
  const target = key === undefined ? undefined : imports[key];
  if (key === undefined || typeof target !== 'string') return undefined;
  const [start = '', end] = key.split('*');
  if (end === undefined) return pathOf(target);
  const match = source.slice(start.length, source.length - end.length);
  return isPath(match) ? pathOf(target.replaceAll('*', () => match)) : undefined;
};

/** Node takes the exact key, else the one with the longest text before its `*`, else the longest. */
const matchingKey = (source: string, keys: string[]) => {
  if (keys.includes(source)) return source;
  const [key] = keys
    .filter(candidate => isMatch(source, candidate))
    .sort((one, other) => other.indexOf('*') - one.indexOf('*') || other.length - one.length);
  return key;
};

const isMatch = (source: string, key: string) => {
  const [start = '', end = '', ...rest] = key.split('*');
  if (key.includes('*') === false || rest.length > 0) return false;
  const isLongEnough = source.length >= key.length;
  return isLongEnough && source.startsWith(start) && source.endsWith(end);
};

const pathOf = (target: string) => {
  const path = target.slice(2);
  return target.startsWith('./') && isPath(path) ? path : undefined;
};

const isPath = (path: string) =>
  PLAIN_PATH.test(path) &&
  path.split('/').every(step => REFUSED_STEPS.has(step.toLowerCase()) === false);
