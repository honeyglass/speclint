/// <reference types="node" />
type Interpolated<S extends string> = string extends S ? never : {} extends Record<S, 1> ? S : never;
type SqlRefused = Refused<'unicorn/no-unsafe-sqlite-interpolation: use ? placeholders and bind the values.'>;
declare module 'node:sqlite' {
  interface DatabaseSync {
    exec<const S extends string>(sql: Interpolated<S>): SqlRefused;
    prepare<const S extends string>(sql: Interpolated<S>): SqlRefused;
  }
}
