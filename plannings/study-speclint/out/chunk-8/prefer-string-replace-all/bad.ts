declare const string: string;
string.replace(/RegExp with global flag/igu, '');
string.replace(/RegExp without special symbols/g, '');
string.replace(/\(It also checks for escaped regex symbols\)/g, '');
string.replace(/Works for u flag too/gu, '');
string.replaceAll(/foo/g, 'bar');
string.split('foo').join('bar');
export {};
