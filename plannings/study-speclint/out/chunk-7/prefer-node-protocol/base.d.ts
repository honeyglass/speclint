/// <reference types="node" />
export {};
declare global {
  namespace NodeJS {
    interface Require {
      (id: 'fs' | 'fs/promises' | 'assert' | 'dgram'): Refused<'unicorn/prefer-node-protocol: add the node: prefix.'>;
    }
    interface Process {
      getBuiltinModule(id: 'fs' | 'fs/promises' | 'assert' | 'dgram'): Refused<'unicorn/prefer-node-protocol: add the node: prefix.'>;
    }
  }
}
