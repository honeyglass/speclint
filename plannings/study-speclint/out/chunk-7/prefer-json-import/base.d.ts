/// <reference types="node" />
export {};
declare const jsonFile: unique symbol;
type JsonFileText = string & { readonly [jsonFile]?: true };
declare module 'fs' {
  function readFileSync(path: `${string}.json`, options: 'utf8' | 'utf-8'): JsonFileText;
}
declare global {
  interface JSON {
    parse<Text extends string>(text: Text): typeof jsonFile extends keyof Text
      ? Refused<'unicorn/prefer-json-import: import the file with { type: "json" }.'> : any;
  }
  namespace NodeJS {
    interface Require {
      (id: `./${string}.json` | `../${string}.json`): Refused<'unicorn/prefer-json-import: import the file with { type: "json" }.'>;
    }
  }
}
