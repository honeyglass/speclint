declare const value: number;

globalThis.foo = value;
window.foo += 1;
self.foo ||= value;
export {};
