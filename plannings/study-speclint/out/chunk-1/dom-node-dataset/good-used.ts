declare const element: HTMLElement;
const { unicorn }: DOMStringMap = element.dataset;
element.dataset.unicorn = '🦄';
const hasUnicorn: boolean = Object.hasOwn(element.dataset, 'unicorn');
const foo: string | null = element.getAttribute('foo');
const hasFoo: boolean = element.hasAttribute('foo');
export {};
