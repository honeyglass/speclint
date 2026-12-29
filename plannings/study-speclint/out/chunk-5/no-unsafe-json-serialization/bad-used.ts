const a: string = JSON.stringify({permissions: new Set(['read'])});
const b: string = JSON.stringify(new Map([['name', 'unicorn']]));
const c: string = JSON.stringify({count: 1n});
const d: string = JSON.stringify(/unicorn/gi);
const e: Response = Response.json({permissions: new Set(['read'])});
export {};
