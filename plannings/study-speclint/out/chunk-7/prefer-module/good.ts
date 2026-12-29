import fs from 'node:fs';
import path from 'node:path';
import url from 'node:url';
import {fromPairs} from 'lodash-es';
declare const foo: boolean;

function run() {
	if (foo) {
		return;
	}
}
run();
{ const file: string = path.join(import.meta.dirname, 'foo.js'); }
{ const file: string = path.join(path.dirname(url.fileURLToPath(import.meta.url)), 'foo.js'); }
const content: string = fs.readFileSync(import.meta.filename, 'utf8');
export default foo;
export {foo, content, fromPairs};
