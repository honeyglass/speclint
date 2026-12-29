/// <reference lib="esnext.iterator" />
declare function check(value: number): any;
declare function fail(value: number): never;
const some: boolean = new Set([1]).values().some(value => check(value));
const found: number | undefined = [1, 2].values().find(value => fail(value));
const kept: number[] = [1, 2].values().filter(value => check(value)).toArray();
const every: boolean = [1, 2].values().every(value => value > 0);
const waits: Promise<number>[] = [1, 2].values().map(async value => value).toArray();
const onArray: boolean = [1, 2].some(async value => value > 0);
export {};
