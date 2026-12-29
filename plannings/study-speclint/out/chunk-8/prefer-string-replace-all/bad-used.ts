declare const string: string;
{ const result: string = string.replace(/RegExp with global flag/igu, ''); }
{ const result: string = string.replace(/RegExp without special symbols/g, ''); }
{ const result: string = string.replace(/\(It also checks for escaped regex symbols\)/g, ''); }
{ const result: string = string.replace(/Works for u flag too/gu, ''); }
{ const result: string = string.replaceAll(/foo/g, 'bar'); }
{ const result: string = string.split('foo').join('bar'); }
export {};
