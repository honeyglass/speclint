declare global { interface Element { setHTML(html: string): void } }
declare const Document: { parseHTML(html: string): unknown };
declare const element: HTMLElement;
declare const html: string;
declare const text: string;
const a: unknown = Document.parseHTML(html);
const b: string = (element.textContent = text);
export {};
