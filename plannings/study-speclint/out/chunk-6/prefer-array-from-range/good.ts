declare const length: number;
declare const count: number;
export {};
{ const indexes = Array.from({length}, (_, index) => index); }
{ const indexes = Array.from({length: count + 1}, (_, index) => index); }
for (const index of Array(length).keys()) {
	console.log(index);
}
