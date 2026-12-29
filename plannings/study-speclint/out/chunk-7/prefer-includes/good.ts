declare const array: string[], string: string, foo: string[], n: number, y: any, booleans: boolean[];
declare function isValid(): boolean;
declare function getBar(): string;
array.includes('foo');
string.includes('foo');
!foo.includes('foo');
foo.includes('foo');
booleans.includes(true);
const sizes = ['small', 'large'] as const;
function isSize(input: string) {
	return sizes.some(size => size === input);
}
foo.indexOf('foo') !== -n;
foo.indexOf('foo') !== 1;
foo.indexOf('foo') === 1;
foo.some(x => x == undefined);
foo.some(x => x !== 'foo');
foo.some((x, index) => (x as unknown) === index);
foo.some(x => (x === 'foo') && isValid());
foo.some(x => y === 'foo');
foo.some(x => y.x === 'foo');
foo.some(x => {
	const bar = getBar();
	return x === bar;
});
array.indexOf(Number.NaN as any) !== -1;
array.some(x => (x as unknown) === Number.NaN);
export { isSize };
