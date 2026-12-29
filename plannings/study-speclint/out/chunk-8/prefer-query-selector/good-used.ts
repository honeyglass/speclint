const singleClassName = 'foo';
const a: Element | null = document.querySelector('#foo');
const b: NodeListOf<Element> = document.querySelectorAll('.foo');
const c: NodeListOf<Element> = document.querySelectorAll('.foo.bar');
const d: NodeListOf<HTMLElement> = document.querySelectorAll('main');
const e: NodeListOf<Element> = document.querySelectorAll(`.${CSS.escape(singleClassName)}`);
const f: HTMLFormElement | null = document.querySelector('form');
export {};
