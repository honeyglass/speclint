declare const state: {ids: Set<string>};
declare const cached: Map<string, number> | string;
declare const payload: unknown;
declare const base: {name: string};
class Registry { seen = new Set<string>(); name = 'registry'; }
const a: string = JSON.stringify(state);
const b: string = JSON.stringify(cached);
const c: string = JSON.stringify(payload);
const d: string = JSON.stringify({...base, ids: new Set(['a'])});
const e: string = JSON.stringify(new Registry());
const f: string = JSON.stringify({handler: () => 1, name: 'a'}, ['name']);
const g: string = JSON.stringify(base, null, 2);
export {};
