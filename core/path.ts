/** The path itself says its separator: ESLint hands out `C:\repo\json.ts` under Windows. */
export const partsOf = (path: string) => path.split(path.includes('/') ? '/' : '\\');

/** `suffix` is written with `/`, on every platform. */
export const endsWithPath = (path: string, suffix: string) =>
  `/${partsOf(path).join('/')}`.endsWith(`/${suffix}`);
