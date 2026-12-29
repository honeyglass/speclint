declare const element: HTMLElement;
const a: ChildNode | undefined = element.childNodes[0];
const b: Element | undefined = element.children[0];
const c: Element | undefined = element.children[2];
const d: HTMLElement | null = element.parentElement.parentElement;
const e: Element | null = element.querySelector('a').querySelector('b');
export { a, b, c, d, e };
