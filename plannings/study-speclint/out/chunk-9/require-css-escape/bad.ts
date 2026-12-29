export {};
declare const id: string;
declare const hash: string;
declare const element: Element;
// #1
document.querySelector(`[data-id="${id}"]`);
// #2
element.querySelectorAll(`a[href^="#${hash}"]`);
