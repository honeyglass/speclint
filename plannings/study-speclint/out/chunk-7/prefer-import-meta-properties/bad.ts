import path from 'node:path';
import {fileURLToPath} from 'node:url';

{ const filename = fileURLToPath(import.meta.url); }
{ const dirname = path.dirname(fileURLToPath(import.meta.url)); }
