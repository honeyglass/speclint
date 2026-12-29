declare const array: string[];
declare const index: number;
declare const deleteCount: number;
export {};
{ const foo: string | undefined = process.argv.slice(2)[0]; }
{ const foo: string | undefined = array.slice(index).at(0); }
{ const removed: string[] = array.splice(index); }
{ const first: string | undefined = array.splice(index, deleteCount)[0]; }
