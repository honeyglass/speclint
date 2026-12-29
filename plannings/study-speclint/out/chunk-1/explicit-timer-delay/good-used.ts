declare const callback: () => void;
const first: number = setTimeout(() => console.log('Hello'), 0);
const second: number = setInterval(callback, 0);
const third: number = window.setTimeout(() => console.log('Hello'), 0);
const fourth: number = globalThis.setInterval(callback, 0);
const fifth: number = setTimeout(() => console.log('Hello'), 1000);
const sixth: number = setInterval(callback, 100);
export {};
