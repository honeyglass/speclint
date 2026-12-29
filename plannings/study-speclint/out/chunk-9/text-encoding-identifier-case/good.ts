import * as fs from 'node:fs/promises';
declare const file: string;
declare const buffer: Buffer;
async function main() {
// #1
await fs.readFile(file, 'utf8');
// #2
await fs.readFile(file, 'ascii');
// #3
const string: string = buffer.toString('utf8');
}
