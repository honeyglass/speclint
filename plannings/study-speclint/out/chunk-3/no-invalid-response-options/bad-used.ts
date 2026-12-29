declare const data: unknown;
declare const url: string;

const a: Response = new Response('', {status: 204});
const b: Response = new Response(new Uint8Array(), {status: 205});
const c: Response = Response.json(data, {status: 304});
const d: Response = Response.json(null, {status: 204});
const e: Response = new Response(undefined, {status: 101});
const f: Response = Response.json(data, {status: 600});
const g: Response = Response.redirect(url, 200);
export {};
