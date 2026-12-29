import {fileURLToPath} from 'node:url';
const here = import.meta.url;
const file: string = fileURLToPath(here);
const other: string = fileURLToPath(new URL('../data.txt', import.meta.url));
export { file, other };
