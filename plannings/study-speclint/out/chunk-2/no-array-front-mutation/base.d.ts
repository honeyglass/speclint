interface Array<T> {
  shift(): Refused<'unicorn/no-array-front-mutation: iterate, keep an index cursor or use a queue instead of Array#shift().'>;
  unshift(...items: T[]): Refused<'unicorn/no-array-front-mutation: use push() or a queue instead of Array#unshift().'>;
}
