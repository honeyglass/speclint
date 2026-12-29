declare const value: string;
{ const number: number = Number(value); }
{ const integer: number = Math.trunc(Number(value)); }
{ const integer: number = parseInt(value); }
{ const integer: number = Number.parseInt(value, 16); }
export {};
