declare const stream: string[];
declare const item: string;
const size: number = stream.unshift(item);
const head: string | undefined = stream.shift?.();
const next: string | undefined = stream['shift']();
export {};
