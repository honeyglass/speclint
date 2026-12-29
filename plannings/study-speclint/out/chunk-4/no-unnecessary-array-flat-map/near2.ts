declare const ids: number[];
declare function wrap(id: number): [string];
const a: string[] = ids.flatMap(wrap);
const b: string[] = ids.flatMap(id => wrap(id));
const c: number[] = ids.flatMap(id => [id, id]);
interface Tree { leaf: boolean; children: Tree[] }
declare const trees: Tree[];
declare const mixed: (string | string[])[];
declare const anyIds: any[];
const d: Tree[] = trees.flatMap(tree => tree.children);
const e: string[] = mixed.flatMap(item => item);
const f: number[] = ids.flatMap(id => id > 0 ? [id, -id] : []);
const g: any[] = anyIds.flatMap(id => [id, id]);
export {};
