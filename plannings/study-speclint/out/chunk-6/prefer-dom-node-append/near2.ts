declare const maybe: HTMLElement | null;
declare const child: HTMLElement;
export {};
class List extends HTMLElement { override appendChild<T extends Node>(node: T): T { return node; } }
const added: HTMLElement | undefined = maybe?.appendChild?.(child);
const called: Node | undefined = maybe?.appendChild.call(maybe, child);
const method: Node['appendChild'] | undefined = maybe?.appendChild;
