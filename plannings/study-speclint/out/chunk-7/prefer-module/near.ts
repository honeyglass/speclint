import { createRequire } from 'node:module';
const load = createRequire(import.meta.url);
const settings: { name: string } = load('./settings.json');
const location: string = load.resolve('lodash');
const cached: boolean = load.cache[location] !== undefined;
{ const require = createRequire(import.meta.url); const data: { id: number } = require('./data.json'); }
const main: { id: string } = process.mainModule!.require('./main.js');
const size: number = load('./size.json');
