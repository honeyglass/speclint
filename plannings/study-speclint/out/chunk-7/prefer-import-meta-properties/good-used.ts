import {fileURLToPath} from 'node:url';
{ const filename: string = import.meta.filename; }
{ const dirname: string = import.meta.dirname; }
const trailing: string = fileURLToPath(new URL('.', import.meta.url));
const trailingSlash: string = fileURLToPath(new URL('./', import.meta.url));
export { trailing, trailingSlash };
