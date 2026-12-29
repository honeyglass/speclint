declare const index: number, id: number, value: number;
declare const _: { isInteger(value: unknown): boolean };
if (!Number.isInteger(index)) {
	throw new Error('Expected an integer.');
}
const largeNumber = 9007199254740992;
Number.isInteger(largeNumber);
if (!Number.isInteger(id)) {
	throw new Error('Invalid ID');
}
if (value % 1 === 0) {
	console.log('Integer');
}
if (_.isInteger(value)) {
	console.log('Integer');
}
export {};
