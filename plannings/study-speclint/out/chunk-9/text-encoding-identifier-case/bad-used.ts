import * as fs from 'node:fs/promises';
declare const file: string;
declare const buffer: Buffer;
async function main() {
// #1
const a: string = await fs.readFile(file, 'UTF-8');
// #2
const b: string = await fs.readFile(file, 'ASCII');
// #3
const c: string = buffer.toString('utf-8');
}
