declare const element: HTMLElement;
declare const iframe: HTMLIFrameElement;
declare const range: Range;
declare const html: string;
declare const text: string;
const a: Document = Document.parseHTMLUnsafe(html);
const b: DocumentFragment = range.createContextualFragment(html);
export {};
