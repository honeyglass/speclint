declare const array: string[], string: string, foo: string[], booleans: boolean[];
const r1: boolean = array.indexOf('foo') !== -1;
const r2: boolean = array.indexOf('foo') != -1;
const r3: boolean = array.indexOf('foo') >= 0;
const r4: boolean = array.indexOf('foo') > -1;
const r5: boolean = array.lastIndexOf('foo') !== -1;
const r6: boolean = array.some(x => x === 'foo');
const r7: boolean = array.some(x => 'foo' === x);
const r8: boolean = array.some(x => {
	return x === 'foo';
});
const r9: boolean = string.indexOf('foo') !== -1;
const r10: boolean = string.lastIndexOf('foo') !== -1;
const r11: boolean = foo.indexOf('foo') === -1;
const r12: boolean = foo.some(x => {
	return x === 'foo';
});
const r13: boolean = booleans.some(value => value);
const r14: boolean = booleans.some(value => Boolean(value));
export { r1, r2, r3, r4, r5, r6, r7, r8, r9, r10, r11, r12, r13, r14 };
