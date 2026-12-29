declare const array: string[];
declare const index: number;
declare const deleteCount: number;
export {};
{ const foo = process.argv.slice(2)[0]; }
{ const foo = array.slice(index).at(0); }
array.splice(index);
array.splice(index, deleteCount)[0];
