declare const maybe: HTMLElement | null, node: HTMLElement;
const a: HTMLElement | undefined = maybe?.insertBefore(node, null);
const b: HTMLElement | undefined = maybe?.replaceChild(node, node);
const c: Element | null | undefined = maybe?.insertAdjacentElement('beforeend', node);
export {};
