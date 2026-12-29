interface Array<T> {
  splice(start: number, deleteCount: 0): Refused<'unicorn/no-unnecessary-splice: remove the call, it changes nothing.'>;
  splice(start: 0, deleteCount: 1): Refused<'unicorn/no-unnecessary-splice: use array.shift().'>;
  splice(start: 0, deleteCount: 0, ...items: [T, ...T[]]): Refused<'unicorn/no-unnecessary-splice: use array.unshift(item).'>;
  splice(start: 0): Refused<'unicorn/no-unnecessary-splice: use array.length = 0.'>;
}
