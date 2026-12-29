import {DatabaseSync} from 'node:sqlite';
declare const id: number;
const database = new DatabaseSync(':memory:');
database.exec('CREATE TABLE users (id INTEGER)');
