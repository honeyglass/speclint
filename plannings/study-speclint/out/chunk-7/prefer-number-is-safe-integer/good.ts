declare const index: number, id: number, value: number, largeNumber: number;
if (!Number.isSafeInteger(index)) {
	throw new Error('Expected a safe integer.');
}
Number.isSafeInteger(largeNumber);
if (!Number.isSafeInteger(id)) {
	throw new Error('Invalid ID');
}
if (Number.isSafeInteger(value)) {
	console.log('Safe integer');
}
export {};
