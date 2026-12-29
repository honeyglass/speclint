import * as fs from 'node:fs/promises';
declare const file: string;
declare const buffer: Buffer;
async function main() {
// #1
await fs.readFile(file, 'UTF-8');
// #2
await fs.readFile(file, 'ASCII');
// #3
const string = buffer.toString('utf-8');
}
