declare const string: string;
{ const slug = string.replaceAll('a', '-').replaceAll('b', '-').replaceAll('c', '-'); }
{ const cleaned = string.replace(/a/g, '_').replaceAll('b', '_'); }
export {};
