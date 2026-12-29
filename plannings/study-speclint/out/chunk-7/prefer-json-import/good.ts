import fs from 'node:fs';
import data from './data.json' with {type: 'json'};
import settings from './settings.json' with {type: 'json'};
declare const filename: string;

const dynamicData = JSON.parse(fs.readFileSync(filename, 'utf8'));

function loadFreshData() {
	return JSON.parse(fs.readFileSync('./data.json', 'utf8'));
}
export { data, settings, dynamicData, loadFreshData };
