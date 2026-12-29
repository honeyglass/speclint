declare const callback: () => void;
setTimeout(() => console.log('Hello'), 0);
setInterval(callback, 0);
window.setTimeout(() => console.log('Hello'), 0);
globalThis.setInterval(callback, 0);
setTimeout(() => console.log('Hello'), 1000);
setInterval(callback, 100);
export {};
