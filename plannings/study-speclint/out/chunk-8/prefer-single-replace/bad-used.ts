declare const string: string;
{ const result: string = string.replaceAll('a', '-').replaceAll('b', '-').replaceAll('c', '-'); }
{ const result: string = string.replace(/a/g, '_').replaceAll('b', '_'); }
export {};
