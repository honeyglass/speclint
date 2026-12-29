interface ArrayConstructor {
  new <T = any>(): T[];
  new <T>(first: T, second: T, ...rest: T[]): T[];
  new <T = any>(arrayLength: number): Refused<'unicorn/no-new-array: write Array.from({ length }) instead of new Array(length).'>;
  new <T>(...items: T[]): Refused<'unicorn/no-new-array: write [item] or [...items] instead of new Array(…).'>;
}
