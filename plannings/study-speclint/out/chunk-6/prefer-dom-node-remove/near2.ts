declare const maybe: HTMLElement | null;
declare const child: HTMLElement;
export {};
class List extends HTMLElement { override removeChild<T extends Node>(node: T): T { return node; } }
const removed: HTMLElement | undefined = maybe?.removeChild?.(child);
const called: Node | undefined = maybe?.removeChild.call(maybe, child);
const method: Node['removeChild'] | undefined = maybe?.removeChild;
