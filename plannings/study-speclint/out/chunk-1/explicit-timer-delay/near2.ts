declare const callback: () => void;
declare const pair: [() => void];
const spread: number = setTimeout(...pair);
const repeated: number = setInterval(...pair);
const run = (...args: [() => void]): number => setTimeout(...args);
let pending: ReturnType<typeof setTimeout> = setTimeout(callback, 5);
pending = window.setInterval(callback, 5);
const text: number = setTimeout('run()', 10);
export {};
