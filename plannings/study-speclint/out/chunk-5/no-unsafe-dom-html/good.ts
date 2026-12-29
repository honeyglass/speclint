declare global { interface Element { setHTML(html: string): void } }
declare const Document: { parseHTML(html: string): unknown };
declare const element: HTMLElement;
declare const html: string;
declare const text: string;
element.setHTML(html);
Document.parseHTML(html);
element.textContent = text;
element.insertAdjacentText('beforeend', text);
export {};
