import fs from 'node:fs';
import {createRequire} from 'node:module';

const require = createRequire(import.meta.url);
interface Data { name: string }

const data: Data = JSON.parse(fs.readFileSync('./data.json', 'utf8'));
const settings: Data = JSON.parse(await fs.promises.readFile(new URL('./settings.json', import.meta.url), 'utf8'));
const required: Data = require('./data.json');
export { data, settings, required };
