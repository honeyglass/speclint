declare const query: string;
const parts = query.split('&');
const entries: string[][] = parts.map(part => part.split('='));
const fields: string[] = query.split(';');
export {};
