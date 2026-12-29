import { createRequire } from 'node:module';
const load = createRequire(import.meta.url);
const a: string = load('./name.json');
const b: string = load.resolve('typescript');
const c: string = import.meta.dirname;
