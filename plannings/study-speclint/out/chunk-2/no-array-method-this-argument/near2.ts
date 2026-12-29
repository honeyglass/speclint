declare const names: string[];
declare const pair: [(value: string) => string, object];
const spread: string[] = names.map(...pair);
const optional: string[] = names.map?.(...pair);
const wrapped = (...args: [(value: string) => boolean, object]): boolean => names.some(...args);
export {};
