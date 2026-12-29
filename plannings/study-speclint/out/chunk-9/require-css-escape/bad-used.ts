export {};
declare const id: string;
declare const hash: string;
declare const element: Element;
// #1
const a: Element | null = document.querySelector(`[data-id="${id}"]`);
// #2
const b: NodeListOf<Element> = element.querySelectorAll(`a[href^="#${hash}"]`);
