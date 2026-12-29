declare const array: string[];
declare const frozen: readonly string[];
export {};
const removed: string[] = array.splice(0);
const copy: string | undefined = removed[0];
const sliced: string | undefined = frozen.slice(1)[0];
