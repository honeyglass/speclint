import {DatabaseSync} from 'node:sqlite';
const database = new DatabaseSync(':memory:');
const a: void = database.exec('CREATE TABLE users (id INTEGER)');
