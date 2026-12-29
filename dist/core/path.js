/** The path itself says its separator: ESLint hands out `C:\repo\json.ts` under Windows. */
export const partsOf = (path) => path.split(path.includes('/') ? '/' : '\\');
/** `suffix` is written with `/`, on every platform. */
export const endsWithPath = (path, suffix) => `/${partsOf(path).join('/')}`.endsWith(`/${suffix}`);
