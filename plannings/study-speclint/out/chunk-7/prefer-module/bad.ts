'use strict';
import fs from 'node:fs';
import path from 'node:path';
declare const foo: boolean;

if (foo) {
	return;
}
const file = path.join(__dirname, 'foo.js');
const content = fs.readFileSync(__filename, 'utf8');
const {fromPairs} = require('lodash');
module.exports = foo;
exports.foo = foo;
export {};
