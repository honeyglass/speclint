declare const pairs: [string, number][];
{ const object: { [key: string]: number } = Object.fromEntries(pairs); }
{ const object: object = pairs.reduce((object, [key, value]) => ({...object, [key]: value}), Object.create(null)); }
export {};
