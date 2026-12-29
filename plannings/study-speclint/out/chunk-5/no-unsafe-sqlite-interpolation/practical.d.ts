/// <reference types="node" />
type Interpolated<S extends string> = string extends S ? never : [S] extends [object] ? never : {} extends Record<S, 1> ? S : never;
declare module 'node:sqlite' {
  interface DatabaseSync {
    exec<const S extends string>(sql: Interpolated<S>): Refused<'unicorn/no-unsafe-sqlite-interpolation: use ? placeholders and bind the values.'>;
    prepare<const S extends string>(sql: Interpolated<S>): Refused<'unicorn/no-unsafe-sqlite-interpolation: use ? placeholders and bind the values.'>;
  }
}
