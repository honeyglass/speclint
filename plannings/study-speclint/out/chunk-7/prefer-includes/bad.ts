declare const array: string[], string: string, foo: string[], booleans: boolean[];
array.indexOf('foo') !== -1;
array.indexOf('foo') != -1;
array.indexOf('foo') >= 0;
array.indexOf('foo') > -1;
array.lastIndexOf('foo') !== -1;
array.some(x => x === 'foo');
array.some(x => 'foo' === x);
array.some(x => {
	return x === 'foo';
});
string.indexOf('foo') !== -1;
string.lastIndexOf('foo') !== -1;
foo.indexOf('foo') === -1
foo.some(x => {
	return x === 'foo';
});
booleans.some(value => value);
booleans.some(value => Boolean(value));
export {};
