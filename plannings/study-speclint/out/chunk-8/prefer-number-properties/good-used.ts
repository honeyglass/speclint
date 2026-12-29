{ const foo: number = Number.parseInt('10', 2); }
{ const foo: number = Number.parseFloat('10.5'); }
{ const foo: boolean = Number.isNaN(10); }
{ const foo: boolean = Number.isFinite(10); }
{ const foo: number = parseInt('10', 10); }
{ const { parseInt } = Number; const foo: number = parseInt('10', 2); }
{ const isPositiveZero: (value: number) => boolean = value => value === 0 && 1 / value === Infinity; }
{ const isNegativeZero: (value: number) => boolean = value => value === 0 && 1 / value === -Infinity; }
{ const foo: number = Number.POSITIVE_INFINITY; }
{ const foo: number = Number.NEGATIVE_INFINITY; }
{ const foo: number = Number.NaN; }
export {};
