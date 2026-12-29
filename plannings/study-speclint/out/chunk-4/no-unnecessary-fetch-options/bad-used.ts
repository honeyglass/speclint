declare const url: string;
export async function a() { const r: Response = await fetch('/', {}); }
export async function b() { const r: Response = await fetch('/', {method: 'GET'}); }
export async function c() { const r: Response = await fetch('/', {credentials: 'same-origin'}); }
export async function d() { const r: Response = await fetch(url, {signal: undefined}); }
export function e() { const r: Request = new Request(url, {body: null}); }
