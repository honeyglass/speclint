import path from 'node:path';
import {fileURLToPath} from 'node:url';

const filename: string = fileURLToPath(import.meta.url);
const dirname: string = path.dirname(fileURLToPath(import.meta.url));
export { filename, dirname };
