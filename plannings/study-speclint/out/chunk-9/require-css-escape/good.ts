export {};
declare const id: string;
declare const hash: string;
declare const element: Element;
declare function cssEscape(strings: TemplateStringsArray, ...values: string[]): string;
// #1
const a: Element | null = document.querySelector(`[data-id="${CSS.escape(id)}"]`);
// #2
const b: NodeListOf<Element> = element.querySelectorAll(`a[href^="#${CSS.escape(hash)}"]`);
// #3
const c: Element | null = document.querySelector(cssEscape`#${id}`);
