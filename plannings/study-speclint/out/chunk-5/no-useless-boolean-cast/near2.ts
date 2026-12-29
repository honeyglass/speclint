declare const input: string;
declare const names: string[];
const enabled = Boolean(input);
const a: boolean = names.some(() => enabled);
let done = !!input; done = false;
const b: string[] = names.filter(Boolean);
export {};
