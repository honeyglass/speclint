/// <reference types="node" />
export {};
type IsAny<T> = 0 extends 1 & T ? true : false;
type Builtin =
  | 'assert' | 'assert/strict' | 'async_hooks' | 'buffer' | 'child_process' | 'cluster' | 'console' | 'constants'
  | 'crypto' | 'dgram' | 'diagnostics_channel' | 'dns' | 'dns/promises' | 'domain' | 'events' | 'fs'
  | 'fs/promises' | 'http' | 'http2' | 'https' | 'inspector' | 'inspector/promises' | 'module' | 'net' | 'os'
  | 'path' | 'path/posix' | 'path/win32' | 'perf_hooks' | 'process' | 'punycode' | 'querystring' | 'readline'
  | 'readline/promises' | 'repl' | 'stream' | 'stream/consumers' | 'stream/promises' | 'stream/web'
  | 'string_decoder' | 'sys' | 'timers' | 'timers/promises' | 'tls' | 'trace_events' | 'tty' | 'url' | 'util'
  | 'util/types' | 'v8' | 'vm' | 'wasi' | 'worker_threads' | 'zlib';
declare global {
  namespace NodeJS {
    interface Require {
      <S extends Builtin>(id: S): IsAny<S> extends true ? any : Refused<'unicorn/prefer-node-protocol: add the node: prefix.'>;
    }
    interface Process {
      getBuiltinModule<S extends Builtin>(id: S): IsAny<S> extends true ? any : Refused<'unicorn/prefer-node-protocol: add the node: prefix.'>;
    }
  }
}
