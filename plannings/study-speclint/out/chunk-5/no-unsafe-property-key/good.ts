declare const object: Record<string, number>;
declare const array: number[];
declare const value: number;
{ const key = {}; object[String(key)] = value; }
{ const key: string[] = []; const o = { [key.join('')]: value }; }
{ array[Number(4n)] = value; }
{ const o = { '9007199254740992': value }; }
{ const map = new Map([ [{}, value], ]); }
export {};
