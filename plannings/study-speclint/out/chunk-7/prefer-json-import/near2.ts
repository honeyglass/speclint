import fs from 'node:fs';
const read = (): unknown => JSON.parse(fs.readFileSync('./data.json', 'utf8'));
const text = fs.readFileSync('./data.json', 'utf8');
const data: unknown = JSON.parse(text);
export { read, data };
