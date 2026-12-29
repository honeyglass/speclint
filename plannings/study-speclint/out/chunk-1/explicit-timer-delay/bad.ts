declare const callback: () => void;
setTimeout(() => console.log('Hello'));
setInterval(callback);
window.setTimeout(() => console.log('Hello'));
globalThis.setInterval(callback);
export {};
