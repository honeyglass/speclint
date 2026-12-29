/// <reference types="node" />
export {};
declare global {
  namespace NodeJS {
    interface Require {
      (id: string): Refused<'unicorn/prefer-module: use import or import() instead of require().'>;
    }
  }
}
