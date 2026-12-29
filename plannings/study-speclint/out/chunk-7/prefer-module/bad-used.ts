'use strict';
import fs from 'node:fs';
import path from 'node:path';
declare const foo: boolean;

if (foo) {
	return;
}
const file: string = path.join(__dirname, 'foo.js');
const content: string = fs.readFileSync(__filename, 'utf8');
const {fromPairs}: { fromPairs: Function } = require('lodash');
module.exports = foo;
exports.foo = foo;
export { file, content, fromPairs };
