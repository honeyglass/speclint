declare const left: unknown;
declare const right: unknown;
declare const iterable: number[];
declare const values: [number[]];
declare const context: CanvasRenderingContext2D;
declare const image: HTMLImageElement;
declare const dx: number;
declare const dy: number;
{
const callback: (value: number) => number = () => 1;
callback(2);
}
{
function sum(first: number, second: number) {
	return first + second;
}
sum(1, 2);
}
{
function sum(first: number, second = 0) {
	return first + second;
}
sum(1);
}
{
function join(first: unknown, ...rest: unknown[]) {
	return [first, ...rest].join('');
}
join(1, 2, 3);
}
Object.is(left, right);
Math.random();
new Set(iterable);
context.drawImage(image, dx, dy);
new Set(...values);
export {};
