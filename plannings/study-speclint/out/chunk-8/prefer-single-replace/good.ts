declare const string: string;
{ const slug: string = string.replaceAll(/[abc]/g, '-'); }
{ const cleaned: string = string.replaceAll(/[ab]/g, '_'); }
export {};
