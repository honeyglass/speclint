import {DatabaseSync} from 'node:sqlite';
declare const id: number;
const database = new DatabaseSync(':memory:');
import type {StatementSync} from 'node:sqlite';
const s: StatementSync = database.prepare(`SELECT * FROM users WHERE id = ${id}`);
