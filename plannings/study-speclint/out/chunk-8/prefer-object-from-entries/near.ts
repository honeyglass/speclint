declare const pairs: [string, number][], frozen: readonly (readonly [string, number])[], map: Map<string, number>;
const totals: Record<string, number> = pairs.reduce((sums: Record<string, number>, [key, value]) => { sums[key] = (sums[key] ?? 0) + value; return sums; }, {});
const sum: number = frozen.reduce((total, [, value]) => total + value, 0);
const same: object = pairs.reduce((all, [key]) => all, {});
const text: string = pairs.reduce((out, [key]) => out + key, '');
const seen: Set<string> = pairs.reduce((keys, [key]) => keys.add(key), new Set<string>());
const made: Record<string, number> = Object.fromEntries(pairs);
const copied: Record<string, number> = [...map].reduce(function (all: Record<string, number>, [key, value]) { all[key] = value; return all; }, {});
export {};
