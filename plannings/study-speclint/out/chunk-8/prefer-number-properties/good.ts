{ const foo = Number.parseInt('10', 2); }
{ const foo = Number.parseFloat('10.5'); }
{ const foo = Number.isNaN(10); }
{ const foo = Number.isFinite(10); }
{ const foo = Number.parseInt('10', 2); }
{ const foo = parseInt('10', 10); }
{
	const {parseInt} = Number;
	const foo = parseInt('10', 2);
}
{ const isPositiveZero = (value: number) => value === 0 && 1 / value === Infinity; }
{ const isNegativeZero = (value: number) => value === 0 && 1 / value === -Infinity; }
{ const foo = Number.POSITIVE_INFINITY; }
{ const foo = Number.NEGATIVE_INFINITY; }
{ const foo = Number.NaN; }
export {};
