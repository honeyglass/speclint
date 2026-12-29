declare const source: { kind: 'file' };
declare const target: { kind: 'file' };
const kinds: Set<string> = new Set([source.kind, target.kind]);
const merge = (first: 'a', second: 'a'): Set<string> => new Set([first, second]);
const sizes: number = new Set([source.kind, target.kind]).size;
declare const anything: any;
const loose: Set<string> = new Set(anything);
declare const home: `/${string}`;
declare const work: `/${string}`;
const paths: Set<string> = new Set([home, work]);
declare const alice: string & { readonly brand: 'user' };
declare const bob: string & { readonly brand: 'user' };
const users: Set<string> = new Set([alice, bob]);
class Bag extends Set<string> {}
export {};
