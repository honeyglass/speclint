import fs from 'node:fs/promises';
declare const signal: AbortSignal;
export async function first() {
  const packageJson = JSON.parse(await fs.readFile('./package.json', 'utf8'));
}
export async function second() {
  const promise = fs.readFile('./package.json', {encoding: 'utf8', signal});
  const packageJson = JSON.parse(await promise);
}
