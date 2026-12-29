import fs from 'node:fs';
import data from './data.json' with {type: 'json'};
import settings from './settings.json' with {type: 'json'};
declare const filename: string;
const dynamicData: any = JSON.parse(fs.readFileSync(filename, 'utf8'));
const loadFreshData = (): any => JSON.parse(fs.readFileSync('./data.json', 'utf8'));
export { data, settings, dynamicData, loadFreshData };
