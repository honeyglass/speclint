declare const none: [];
declare const nothing: never[];
declare const blank: '';
declare const anything: any;
declare const some: string[] | [];
const a: Set<never> = new Set(none);
const b: Set<never> = new Set(nothing);
const c: Set<string> = new Set(blank);
const d: Set<string> = new Set(anything);
const e: Set<string> = new Set(some);
class Bag extends Set<string> { constructor() { super([]); } }
class Loose extends Set {}
class Index extends Map<string, number> {}
const f = <T extends string>(value: T): Set<string> => new Set(value);
const g: InstanceType<typeof Set> = new Set();
const h: Map<string, number> = new Map(Object.entries({a: 1}));
export {};
