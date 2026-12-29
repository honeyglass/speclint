declare const price: number;
const boxed: string = new Number(5).toFixed(2);
const maybe: string | undefined = price.toFixed?.();
const called: string = Number.prototype.toFixed.call(price);
const explicit: string = price.toFixed(undefined);
const bound: () => string = price.toFixed.bind(price);
const fixed: { toFixed(): string } = price;
export {};
