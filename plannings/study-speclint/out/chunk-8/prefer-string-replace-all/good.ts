declare const string: string;
string.replaceAll(/RegExp with global flag/igu, '');
string.replaceAll('RegExp without special symbols', '');
string.replaceAll('(It also checks for escaped regex symbols)', '');
string.replaceAll('Works for u flag too', '');
string.replaceAll('foo', 'bar');
string.replaceAll('foo', 'bar');
{ const result: string = string.replace(/Non-global regexp/iu, ''); }
{ const result: string = string.replace('Not a regex expression', ''); }
{ const result: string = string.replaceAll(/\s/g, ''); }
{ const result: string = string.split('').join('replacement'); }
{ const result: string = string.split(/(capture)/).join('replacement'); }
export {};
