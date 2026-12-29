import * as fs from 'node:fs/promises';
declare const file: string;
declare const buffer: Buffer;
async function main() {
// #1
const a: string = await fs.readFile(file, 'utf8');
// #2
const b: string = await fs.readFile(file, 'ascii');
// #3
const c: string = buffer.toString('utf8');
}
