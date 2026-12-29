declare const range: Range;
declare const html: string;
declare const parts: string[];
const bound: (value: string) => DocumentFragment = range.createContextualFragment.bind(range);
const called: DocumentFragment = range.createContextualFragment.call(range, html);
const mapped: DocumentFragment[] = parts.map(range.createContextualFragment, range);
let result: ReturnType<Range['createContextualFragment']> = document.createDocumentFragment(); result = new DocumentFragment();
class OwnRange extends Range {}
export {};
