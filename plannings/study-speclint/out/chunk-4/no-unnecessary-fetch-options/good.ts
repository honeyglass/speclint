declare const url: string;
declare const request: Request;
export async function a() { await fetch('/'); }
export async function b() { await fetch('/'); }
export async function c() { await fetch('/'); }
export async function d() { await fetch(url); }
export function e() { new Request(url); }
export async function f() { await fetch(request, {method: 'GET'}); }
