declare const string: string;
{ const result: string = string.replaceAll(/RegExp with global flag/igu, ''); }
{ const result: string = string.replaceAll('RegExp without special symbols', ''); }
{ const result: string = string.replaceAll('(It also checks for escaped regex symbols)', ''); }
{ const result: string = string.replaceAll('foo', 'bar'); }
{ const result: string = string.replace(/Non-global regexp/iu, ''); }
{ const result: string = string.replace('Not a regex expression', ''); }
{ const result: string = string.replaceAll(/\s/g, ''); }
{ const result: string = string.split('').join('replacement'); }
{ const result: string = string.split(/(capture)/).join('replacement'); }
export {};
