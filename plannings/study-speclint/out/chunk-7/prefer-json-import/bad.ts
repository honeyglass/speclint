import fs from 'node:fs';
import {createRequire} from 'node:module';

const require = createRequire(import.meta.url);

{ const data = JSON.parse(fs.readFileSync('./data.json', 'utf8')); }
{ const settings = JSON.parse(await fs.promises.readFile(new URL('./settings.json', import.meta.url), 'utf8')); }
{ const data = require('./data.json'); }
export {};
