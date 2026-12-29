import {DatabaseSync} from 'node:sqlite';
declare const id: number;
const database = new DatabaseSync(':memory:');
database.exec(`SELECT * FROM users WHERE id = ${id}`);
database.prepare(`SELECT * FROM users WHERE id = ${id}`);
