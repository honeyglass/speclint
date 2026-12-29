declare const object: Record<string, number>;
declare const array: number[];
declare const value: number;
{ const key = {}; object[key] = value; }
{ const key = []; const o = { [key]: value }; }
{ array[4n] = value; }
{ const o = { 9007199254740992: value }; }
{ const o = { [{}]: value }; }
export {};
