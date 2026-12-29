type IsAny<T> = 0 extends 1 & T ? true : false;

interface Array<T> {
  slice<Start extends number>(start: Start): IsAny<Start> extends true ? T[]
    : [Start] extends [-1] ? T[] & { readonly 0?: Refused<'unicorn/prefer-at: use .at(-1) instead of .slice(-1)[0].'> }
    : T[];
}
