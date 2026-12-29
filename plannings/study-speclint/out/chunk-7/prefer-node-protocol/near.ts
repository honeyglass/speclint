import { createRequire } from 'node:module';
const load = createRequire(import.meta.url);
const a: typeof import('node:fs') = load('fs');
const name = 'fs';
const b: typeof import('node:fs') = require(name);
const c: typeof import('node:fs') = process.getBuiltinModule(name);
const d: string = require.resolve('fs');
const e: typeof import('node:fs') = module.require('fs');
const f: typeof import('node:fs') = require('node:fs');
