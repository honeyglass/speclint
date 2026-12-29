declare const callback: () => void;
const first: number = setTimeout(() => console.log('Hello'));
const second: number = setInterval(callback);
const third: number = window.setTimeout(() => console.log('Hello'));
const fourth: number = globalThis.setInterval(callback);
export { first, second, third, fourth };
