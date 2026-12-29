declare const seed: number;
declare const value: unknown;
declare const iterable: number[];
declare const extra: number;
declare const values: number[];
declare const context: CanvasRenderingContext2D;
declare const image: HTMLImageElement;
declare const dx: number;
{
const sum = (first: number, second: number) => first + second;
sum(1, 2, 3);
}
{
const callback: (value: number) => number = () => 1;
callback(2, 3);
}
Promise.allSettled();
Object.is(value);
Math.random(seed);
new Set(iterable, extra);
context.drawImage(image, dx);
new Set(value, extra, ...values);
export {};
