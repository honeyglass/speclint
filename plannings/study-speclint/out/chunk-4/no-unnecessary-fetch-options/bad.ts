declare const url: string;
export async function a() { await fetch('/', {}); }
export async function b() { await fetch('/', {method: 'GET'}); }
export async function c() { await fetch('/', {credentials: 'same-origin'}); }
export async function d() { await fetch(url, {signal: undefined}); }
export function e() { new Request(url, {body: null}); }
