import fs from 'node:fs/promises';
export async function first() {
  const packageJson = JSON.parse(await fs.readFile('./package.json'));
}
export async function second() {
  const promise = fs.readFile('./package.json');
  const packageJson = JSON.parse(await promise);
}
