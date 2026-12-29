declare let array: string[];
declare const string: string;
declare const index: number;
declare const element: HTMLElement;
declare const elements: NodeListOf<HTMLDivElement>;
export {};
{ const foo: string | undefined = array.at(-1); }
{ const foo: string | undefined = array.at(-5); }
{ const foo: string | undefined = string.at(-5); }
{ const foo: string | undefined = string.at(index); }
{ const foo: string = array[100]; }
{ const foo: string | undefined = array.at(array.length - 1); }
{ const foo = 'x'; const written: string = (array[array.length - 1] = foo); }
{ const foo: Element = element.children[element.children.length - 1]; }
{ const found = document.querySelectorAll('div'); const lastElement: HTMLDivElement = found[found.length - 1]; }
{ const lastElement: HTMLDivElement | undefined = Array.from(elements).at(-1); }
